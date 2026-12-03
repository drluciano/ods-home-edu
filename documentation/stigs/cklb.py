#!/usr/bin/env python3
"""Read and answer STIG Viewer 3 checklists (.cklb) without loading whole files.

Compact views for reading, answer stubs that cite shared facts from
facts.yaml, and a checker that prints only problems. See
CHECKLIST_GUIDE.md for how answers must read.

Checklists hold only the evidence text; fact IDs live in answer stubs and
facts.yaml, never in the .cklb. Every rule names who answers it on an
ANSWERED BY line: the Fulcrum 5 platform, the Primus starter app, or the
team that forked Primus.

Usage:  python3 documentation/stigs/cklb.py list|show|apply|check|carry|refresh|platform <name> ...
        <name> is a checklist name (asd_stig_checklist_template) or a path to a .cklb file.
"""

import argparse
import json
import os
import re
import subprocess
import sys
from collections import Counter
from pathlib import Path

try:
    import yaml
except ImportError:
    sys.exit("PyYAML is required: python3 -m pip install pyyaml")

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
CHECKLISTS = HERE / "current_checklists"
# CKLB_FACTS lets a scratch copy of facts.yaml stand in (parallel batch work).
FACTS = Path(os.environ["CKLB_FACTS"]).resolve() if os.environ.get("CKLB_FACTS") else HERE / "facts.yaml"

STATUSES = ("not_a_finding", "open", "not_applicable", "not_reviewed")
CAT = {"high": "CAT I", "medium": "CAT II", "low": "CAT III"}
LAYOUT = ("CHECKED:", "RESULT:", "ANSWERED BY:", "EVIDENCE:", "ENVIRONMENTS:", "CODE VERSION:")
DEFAULT_ENVS = "Same in every environment; one container image is promoted from test to prod."
OWNERS = {
    "platform": "Fulcrum 5 platform (inherited)",
    "primus": "This Application (starter code)",
    "fork": "This Application's team",
}
OWNER_OF = {v: k for k, v in OWNERS.items()}
# Paths whose uncommitted changes make CODE VERSION misleading.
CODE_PATHS = ["src", "prisma", "infra", "Dockerfile", "package.json", "next.config.mjs"]

# Same patterns as assert_clean in docs/boundary-diagram/generate.py, plus IPv4.
CUI_PATTERNS = {
    "GUID": r"\b[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}\b",
    "ARM resource ID": r"/subscriptions/",
    "Key Vault URI": r"vault\.usgovcloudapi\.net",
    "hex key version": r"\b[0-9a-f]{32}\b",
    "email address": r"\b[\w.+-]+@[\w-]+(\.[\w-]+)+\b",
    "IPv4 address": r"\b(?:\d{1,3}\.){3}\d{1,3}\b",
}
CODE_LINE = re.compile(r"^\[code\] (\S+?):(\d+) (.+)$")
NOTE = re.compile(r"\s+\([^()]*\)$")
URL = re.compile(r"https?://")


# --------------------------------------------------------------------------
# Files
# --------------------------------------------------------------------------

def resolve(name):
    p = Path(name)
    if p.suffix == ".cklb":
        return p if p.exists() else HERE / p
    return CHECKLISTS / f"{name}.cklb"


def load(path):
    if not path.exists():
        sys.exit(f"No checklist at {path}")
    d = json.loads(path.read_text(encoding="utf-8"))
    return d, [r for s in d["stigs"] for r in s["rules"]]


def save(path, d):
    # Compact form STIG Viewer 3 writes; keeps diffs to the changed fields.
    path.write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def load_facts():
    if not FACTS.exists():
        return {}
    return yaml.safe_load(FACTS.read_text(encoding="utf-8")) or {}


def load_facts_at(rev):
    """facts.yaml as committed at a git revision (what the checklists were written from)."""
    rel = (HERE / "facts.yaml").relative_to(REPO).as_posix()
    out = subprocess.run(["git", "show", f"{rev}:{rel}"], cwd=REPO, capture_output=True, text=True)
    if out.returncode:
        sys.exit(f"Cannot read facts.yaml at {rev}: {out.stderr.strip()}")
    return yaml.safe_load(out.stdout) or {}


def citers(rules, fact):
    """Rules whose evidence uses any line of this fact."""
    lines = set(fact.get("evidence") or [])
    return [r for r in rules if lines & set(evidence_lines(r["finding_details"]))]


def code_version():
    sha = subprocess.run(["git", "rev-parse", "--short", "HEAD"], cwd=REPO,
                         capture_output=True, text=True, check=True).stdout.strip()
    dirty = subprocess.run(["git", "status", "--porcelain", "--", *CODE_PATHS], cwd=REPO,
                           capture_output=True, text=True, check=True).stdout.strip()
    if dirty:
        print(f"warning: app code has uncommitted changes; CODE VERSION {sha} will not match them",
              file=sys.stderr)
    return sha


def owner_of(r):
    """Owner key (platform, primus, fork) from a rule's ANSWERED BY line, or None."""
    for line in r["finding_details"].splitlines():
        if line.startswith("ANSWERED BY:"):
            return OWNER_OF.get(line[len("ANSWERED BY:"):].strip())
    return None


# --------------------------------------------------------------------------
# Checks shared by apply, check and refresh
# --------------------------------------------------------------------------

def cui_hits(text):
    return [name for name, pat in CUI_PATTERNS.items() if re.search(pat, text)]


def code_line_problem(line):
    """Return a problem with one '[code] path:line text' evidence line, or None."""
    m = CODE_LINE.match(line)
    if not m:
        return f"[code] line not in 'path:line setting' form: {line[:80]}"
    rel, num, quoted = m.group(1), int(m.group(2)), m.group(3)
    f = REPO / rel
    if not f.is_file():
        return f"{rel} does not exist"
    lines = f.read_text(encoding="utf-8").splitlines()
    if num > len(lines):
        return f"{rel} has no line {num}"
    actual = " ".join(lines[num - 1].split())
    # A short note in parentheses may follow the quoted setting.
    candidates = {" ".join(quoted.split()), " ".join(NOTE.sub("", quoted).split())}
    if not any(c and c in actual for c in candidates):
        return f"{rel}:{num} does not contain '{quoted}'"
    return None


def fact_problems(facts):
    out, owner = [], {}
    for fid, fact in facts.items():
        fact = fact or {}
        ev = fact.get("evidence") or []
        if not fact.get("plain"):
            out.append(f"fact {fid}: no plain sentence")
        if not ev:
            out.append(f"fact {fid}: no evidence")
        # A web page claim says where on the page it is: "Source: ..., <section>" or section:.
        if any(URL.search(line) and "Source:" not in line for line in ev) and not fact.get("section"):
            out.append(f"fact {fid}: cites a URL with no 'Source:' and no section")
        for line in ev:
            if line in owner:
                out.append(f"fact {fid}: evidence line also in fact {owner[line]}")
            owner.setdefault(line, fid)
            if line.startswith("[code]"):
                p = code_line_problem(line)
                if p:
                    out.append(f"fact {fid}: {p}")
        hits = cui_hits(yaml.safe_dump(fact))
        if hits:
            out.append(f"fact {fid}: contains {', '.join(hits)}")
    return out


def evidence_lines(text):
    lines = text.splitlines()
    if "EVIDENCE:" not in lines:
        return []
    out = []
    for line in lines[lines.index("EVIDENCE:") + 1:]:
        if not line.startswith("- "):
            break
        out.append(line[2:])
    return out


def rule_problems(r):
    st, cm, fd = r["status"], r["comments"].strip(), r["finding_details"]
    if st not in STATUSES:
        return [f"unknown status {st}"]
    out = []
    # A blank rule is not started yet; check counts those separately.
    if owner_of(r) is None and (cm or fd.strip()):
        out.append("no ANSWERED BY line naming " + ", ".join(OWNERS.values()))
    if st != "not_reviewed":
        if not cm:
            out.append("comments (plain language) empty")
        if not fd.startswith("CHECKED:") or any(k not in fd for k in LAYOUT):
            out.append("finding_details not in the CHECKED/RESULT/EVIDENCE/ENVIRONMENTS/CODE VERSION layout")
        ev = evidence_lines(fd)
        if not ev:
            out.append("no EVIDENCE lines")
        for line in ev:
            if line.startswith("[code]"):
                p = code_line_problem(line)
                if p:
                    out.append(p)
    hits = cui_hits(cm + "\n" + fd)
    if hits:
        out.append(f"contains {', '.join(hits)}")
    return out


# --------------------------------------------------------------------------
# Commands
# --------------------------------------------------------------------------

def cmd_list(a):
    _, rules = load(resolve(a.name))
    word = (a.grep or "").lower()
    if a.fact:
        facts = load_facts()
        if a.fact not in facts:
            sys.exit(f"No fact {a.fact} in facts.yaml")
        rules = citers(rules, facts[a.fact])
    for r in rules:
        if a.status and r["status"] != a.status:
            continue
        if a.owner and owner_of(r) != a.owner:
            continue
        # Answers are searched too, so evidence text finds the rules that use it.
        if word and word not in " ".join((r["rule_title"], r["check_content"], r["comments"],
                                          r["finding_details"])).lower():
            continue
        print(r["group_id"], CAT.get(r["severity"], r["severity"]), r["rule_version"],
              r["status"], owner_of(r) or "-", r["rule_title"][:100], sep="  ")


def cmd_show(a):
    _, rules = load(resolve(a.name))
    by_id = {r["group_id"]: r for r in rules}
    for gid in a.group_ids:
        r = by_id.get(gid)
        if not r:
            print(f"== {gid}: not in checklist")
            continue
        print(f"== {gid} {CAT.get(r['severity'], r['severity'])} {r['rule_version']} [{r['status']}]")
        print("TITLE:", r["rule_title"])
        print("CHECK:", r["check_content"].strip())
        print("FIX:", r["fix_text"].strip())
        if a.full:
            print("DISCUSSION:", r["discussion"].strip())
        if r["comments"] or r["finding_details"]:
            print("COMMENTS:", r["comments"])
            print("FINDING DETAILS:", r["finding_details"])
        print()


def render(gid, stub, facts, sha):
    """Return (comments, finding_details, problems) for one answer stub."""
    st = stub.get("status")
    if st not in STATUSES:
        return None, None, [f"{gid}: status must be one of {', '.join(STATUSES)}"]
    if stub.get("owner") not in OWNERS:
        return None, None, [f"{gid}: owner must be one of {', '.join(OWNERS)}"]
    by = f"ANSWERED BY: {OWNERS[stub['owner']]}"
    if st == "not_reviewed":
        q = (stub.get("question") or "").strip()
        return (f"QUESTION: {q}" if q else ""), by, []

    problems = [f"{gid}: missing {k}" for k in ("comments", "checked", "result") if not stub.get(k)]
    unknown = [f for f in stub.get("facts") or [] if f not in facts]
    problems += [f"{gid}: unknown fact {f}" for f in unknown]
    if problems:
        return None, None, problems

    def plain(m):
        fid = m.group(1)
        if fid not in facts:
            problems.append(f"{gid}: unknown fact {fid} in comments")
            return m.group(0)
        return facts[fid]["plain"]

    comments = re.sub(r"\{fact:([\w-]+)\}", plain, stub["comments"].strip())
    ev = [line for fid in stub.get("facts") or [] for line in facts[fid]["evidence"]]
    ev = list(dict.fromkeys(ev + list(stub.get("evidence") or [])))
    if not ev:
        problems.append(f"{gid}: no facts or evidence")
    fd = "\n".join([f"CHECKED: {stub['checked'].strip()}", f"RESULT: {stub['result'].strip()}", by, "EVIDENCE:"]
                   + [f"- {line}" for line in ev]
                   + [f"ENVIRONMENTS: {(stub.get('envs') or DEFAULT_ENVS).strip()}", f"CODE VERSION: {sha}"])
    return comments, fd, problems


def cmd_apply(a):
    path = resolve(a.name)
    d, rules = load(path)
    by_id = {r["group_id"]: r for r in rules}
    stubs = yaml.safe_load(Path(a.answers).read_text(encoding="utf-8")) or {}
    facts, sha = load_facts(), code_version()
    problems, staged = fact_problems(facts), {}
    for gid, stub in stubs.items():
        if gid not in by_id:
            problems.append(f"{gid}: not in checklist")
            continue
        cm, fd, p = render(gid, stub or {}, facts, sha)
        problems += p
        if not p:
            trial = dict(by_id[gid], status=stub["status"], comments=cm, finding_details=fd)
            problems += [f"{gid}: {x}" for x in rule_problems(trial)]
            staged[gid] = (stub["status"], cm, fd)
    if problems:
        sys.exit("Nothing written:\n" + "\n".join(problems))
    for gid, (st, cm, fd) in staged.items():
        by_id[gid].update(status=st, comments=cm, finding_details=fd)
    save(path, d)
    print(f"applied {len(staged)} answers to {path.name}")


def cmd_check(a):
    _, rules = load(resolve(a.name))
    facts = load_facts()
    problems = fact_problems(facts)
    for r in rules:
        problems += [f"{r['group_id']}: {p}" for p in rule_problems(r)]
    for p in problems:
        print(p)
    counts = Counter(r["status"] for r in rules)
    print("\nstatus:", ", ".join(f"{s} {counts[s]}" for s in STATUSES))
    opened = sorted((r for r in rules if r["status"] == "open"),
                    key=lambda r: ("high", "medium", "low").index(r["severity"]))
    if opened:
        print("open:")
        for r in opened:
            print(f"  {r['group_id']} {CAT.get(r['severity'], r['severity'])} {r['rule_title'][:90]}")
    by_owner = Counter((owner_of(r) or "not started", r["status"]) for r in rules)
    for o in (*OWNERS, "not started"):
        row = [f"{s} {by_owner[(o, s)]}" for s in STATUSES if by_owner[(o, s)]]
        if row:
            print(f"  {o}: " + ", ".join(row))
    questions = [r for r in rules if r["status"] == "not_reviewed" and r["comments"].startswith("QUESTION:")]
    for o in (*OWNERS, None):
        qs = [r for r in questions if owner_of(r) == o]
        if qs:
            print(f"questions for {OWNERS.get(o, 'nobody named')}:")
            for r in qs:
                print(f"  {r['group_id']} {r['comments'][len('QUESTION: '):]}")
    sys.exit(1 if problems else 0)


def cmd_carry(a):
    path = resolve(a.name)
    d, rules = load(path)
    src = Path(a.source)
    src = src if src.exists() else HERE / src
    _, old_rules = load(src)
    old = {r["rule_version"]: r for r in old_rules}
    owners = set((a.owners or "").split(",")) - {""}
    unknown = owners - set(OWNERS)
    if unknown:
        sys.exit(f"unknown owner {', '.join(sorted(unknown))}; use {', '.join(OWNERS)}")
    carried, changed, new, hints = [], [], [], []
    for r in rules:
        o = old.get(r["rule_version"])
        if not o:
            new.append(r["group_id"])
        elif o["check_content"].strip() != r["check_content"].strip():
            changed.append(r["group_id"])
        elif owners:
            # Take upstream answers for these owners; never touch rules the fork answers.
            if owner_of(o) in owners and owner_of(r) in owners | {None} and (
                    o["status"], o["comments"], o["finding_details"]) != (
                    r["status"], r["comments"], r["finding_details"]):
                r.update(status=o["status"], comments=o["comments"], finding_details=o["finding_details"])
                carried.append(r["group_id"])
        elif r["status"] != "not_reviewed":
            continue
        elif o["finding_details"].startswith(("CHECKED:", "ANSWERED BY:")):
            r.update(status=o["status"], comments=o["comments"], finding_details=o["finding_details"])
            carried.append(r["group_id"])
        elif o["status"] != "not_reviewed":
            hints.append(f"  {r['group_id']} [{o['status']}] {o['comments'].strip()[:100]}")
    if carried:
        save(path, d)
    print(f"carried {len(carried)}; new rules {len(new)}; changed check text {len(changed)}")
    if new:
        print("new:", " ".join(new))
    if changed:
        print("changed:", " ".join(changed))
    if hints:
        print(f"{len(hints)} older answers without proof (hints only, not copied)")
        if a.hints:
            print("\n".join(hints))


def cmd_refresh(a):
    """Rewrite evidence lines from facts that changed since --since, and bump their CODE VERSION.

    A line is matched to a fact by its text in facts.yaml at --since (default HEAD,
    the version the checklists were last written from), so commit facts.yaml and
    the refreshed checklists together.
    """
    path = resolve(a.name)
    d, rules = load(path)
    facts = load_facts()
    problems = fact_problems(facts)
    if problems:
        sys.exit("Fix facts.yaml first:\n" + "\n".join(problems))
    old = load_facts_at(a.since)
    owner = {line: fid for fid, f in old.items() for line in (f or {}).get("evidence") or []}
    sha, touched, warn = code_version(), 0, set()
    for r in rules:
        fd = r["finding_details"]
        ev = evidence_lines(fd)
        new_ev, seen = [], set()
        for line in ev:
            fid = owner.get(line)
            if fid is None or fid not in facts:
                if fid is not None:
                    warn.add(f"{r['group_id']}: fact {fid} was removed; its line was kept as is")
                new_ev.append(line)
            elif fid not in seen:
                seen.add(fid)
                new_ev += facts[fid]["evidence"]
        new_ev = list(dict.fromkeys(new_ev))
        if new_ev == ev:
            continue
        lines = fd.splitlines()
        start = lines.index("EVIDENCE:") + 1
        lines[start:start + len(ev)] = [f"- {line}" for line in new_ev]
        lines = [f"CODE VERSION: {sha}" if l.startswith("CODE VERSION:") else l for l in lines]
        r["finding_details"] = "\n".join(lines)
        touched += 1
    if touched:
        save(path, d)
    print("\n".join(sorted(warn)) + ("\n" if warn else "") + f"refreshed {touched} rules in {path.name}")


def cmd_platform(a):
    """Compare each platform fact with the Fulcrum 5 fact it was copied from."""
    facts = load_facts()
    src = yaml.safe_load(Path(a.fulcrum_facts).read_text(encoding="utf-8")) or {}
    missing = 0
    for fid, f in facts.items():
        f = f or {}
        if not fid.startswith("plat-"):
            continue
        froms = f.get("from") or []
        froms = [froms] if isinstance(froms, str) else froms
        if not froms:
            print(f"{fid}: no 'from' naming the Fulcrum 5 fact it copies")
            missing += 1
            continue
        print(f"== {fid}\n  ours:  {f.get('plain', '')}")
        for s in froms:
            if s not in src:
                print(f"  {s}: GONE from Fulcrum 5 facts.yaml")
                missing += 1
            else:
                print(f"  {s}: {(src[s] or {}).get('plain', '')}")
    sys.exit(1 if missing else 0)


def main():
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    sub = ap.add_subparsers(dest="cmd", required=True)

    p = sub.add_parser("list", help="one line per rule")
    p.add_argument("name")
    p.add_argument("--status", choices=STATUSES)
    p.add_argument("--grep", help="word in title, check text or answer")
    p.add_argument("--fact", help="only rules whose evidence uses this fact")
    p.add_argument("--owner", choices=list(OWNERS), help="only rules this owner answers")
    p.set_defaults(fn=cmd_list)

    p = sub.add_parser("show", help="title, check and fix text for rules")
    p.add_argument("name")
    p.add_argument("group_ids", nargs="+")
    p.add_argument("--full", action="store_true", help="include the discussion")
    p.set_defaults(fn=cmd_show)

    p = sub.add_parser("apply", help="write answers from a stub YAML file")
    p.add_argument("name")
    p.add_argument("answers")
    p.set_defaults(fn=cmd_apply)

    p = sub.add_parser("check", help="print problems, counts, open rules and questions")
    p.add_argument("name")
    p.set_defaults(fn=cmd_check)

    p = sub.add_parser("carry", help="copy unchanged answers forward from an older checklist")
    p.add_argument("name")
    p.add_argument("--from", dest="source", required=True)
    p.add_argument("--hints", action="store_true", help="list older answers that lack proof")
    p.add_argument("--owners", help="comma list (platform,primus): overwrite those owners' answers "
                   "from --from, leaving rules your team answers alone")
    p.set_defaults(fn=cmd_carry)

    p = sub.add_parser("platform", help="compare plat- facts with the Fulcrum 5 facts they copy")
    p.add_argument("fulcrum_facts", help="path to fulcrum-5-terraform docs/stigs/facts.yaml")
    p.set_defaults(fn=cmd_platform)

    p = sub.add_parser("refresh", help="rewrite evidence lines after facts.yaml changes")
    p.add_argument("name")
    p.add_argument("--since", default="HEAD", help="git revision the checklists were written from")
    p.set_defaults(fn=cmd_refresh)

    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
