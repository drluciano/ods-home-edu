# Answering the ASD checklist (guide for people and AI)

Follow this guide when you answer any rule in `current_checklists/asd_stig_checklist_template.cklb`.
Every answer must pass the **shoulder-surf test**: someone who is not technical
reads it over your shoulder and understands it, then a reviewer opens each
reference and sees the proof within a minute.

Read [`README.md`](README.md) first for who owns which rules and upkeep.

## Ground rules

1. **Every rule names who answers it** on an `ANSWERED BY:` line:

   | Owner key | `ANSWERED BY:` text | Use when |
   |---|---|---|
   | `platform` | Fulcrum 5 platform (inherited) | A Fulcrum 5 setting or a service it inherits (Microsoft, Army cloud, the C5ISR cyber defense team, the Army sign-in service) meets the rule, whatever the app does. |
   | `primus` | This Application (starter code) | Code or config that came with the starter template meets the rule, and stays met unless your team removes that feature. |
   | `fork` | This Application's team | It depends on your team's own features, data, people or process: configuration management plan, code reviews, release and test process, admin accounts, data types, threat model, SDD. |

   If the starter code does part of the job and the team must finish it, the
   owner is `fork`: leave it `not_reviewed` and say in the question what the
   starter code already provides.

   Write "This Application" in every answer, never the starter template's
   name. Code quotes in `[code]` lines stay exactly as the file reads.
2. **No proof, no answer.** If you cannot point at something that proves the
   answer, leave the rule `not_reviewed` with a `QUESTION:`. Never guess
   `not_a_finding`.
3. **Inherited means `not_a_finding`, not `not_applicable`.** Use
   `not_applicable` only when the thing does not exist here (for example no
   SOAP web services, no mobile code) or the check text says "not applicable
   if ...".
4. **No CUI.** No IP addresses, CIDRs, subscription or tenant IDs, resource
   IDs, Key Vault URIs, secret values or email addresses. `check` catches most.
5. **Good enough, not perfect.** Our own docs count as evidence. `open` is for
   a real, concrete gap only.
6. **AI drafts, a person signs off** in STIG Viewer 3 before eMASS.

## What each answered rule contains

Only three fields are written: `status`, `comments`, `finding_details`.

- `comments`: 1 to 3 short plain sentences. What the rule protects against and
  what we do (or why it does not apply). No setting names, no unexplained
  acronyms. For `open`: what is missing and the plan.
- `finding_details`, built by `cklb.py apply`:

```
CHECKED: <the check as a plain question>
RESULT: <Yes / No / Not applicable, then who does it, in one or two lines>
ANSWERED BY: <owner text>
EVIDENCE:
- [code] <path>:<line> <text copied exactly from that line> (optional short plain note)
- [doc] <repo doc path, section>
- [inherited] <provider>: <plain claim>. Source: <document, section> <URL>
- [verify] <command or click path> -> <expected result, no CUI>
ENVIRONMENTS: <default: same in every environment>
CODE VERSION: <short commit SHA>
```

`[code]` lines are checked: the file must exist and the quoted text must be on
that line. Three to six strong evidence lines beat ten. Never date evidence.

## Workflow

Run from the repo root.

```sh
python3 documentation/stigs/cklb.py list asd_stig_checklist_template --owner fork --status not_reviewed   # what is left for you
python3 documentation/stigs/cklb.py list asd_stig_checklist_template --grep session                       # one topic
python3 documentation/stigs/cklb.py show asd_stig_checklist_template V-222387 V-222389                    # check and fix text
```

Never open the `.cklb` in an editor or read it whole; it is mostly background
text. Use `list` and `show`.

1. **Find proof.** The starter code marks many rules with `@stig V-xxxxxx` comments:
   `grep -rn "@stig V-222389" src infra prisma`. Platform proof is in
   `facts.yaml` under the Fulcrum 5 section.
2. **Facts first.** Reuse a fact from `facts.yaml` when one fits. Add new ones
   with a `plain` sentence and `evidence` lines. An evidence line belongs to
   one fact only.
3. **Write a stub** outside the repo (for example `/tmp/answers.yaml`):

```yaml
V-222389:
  status: not_a_finding
  owner: primus
  comments: >-
    This rule stops someone using a computer left signed in. {fact:app-session-timeout}
  checked: Does the app sign users out after 15 minutes without activity?
  result: Yes, This Application signs users out after 10 minutes without activity.
  facts: [app-session-timeout]
  evidence: []          # extra lines for this rule only
V-222630:
  status: not_reviewed
  owner: fork
  question: Does your team have a written configuration management plan, and where is it kept?
```

   `{fact:<id>}` in `comments` is replaced by that fact's plain sentence.

4. **Apply and check:**

```sh
python3 documentation/stigs/cklb.py apply asd_stig_checklist_template /tmp/answers.yaml
python3 documentation/stigs/cklb.py check asd_stig_checklist_template
```

   `apply` writes nothing if any stub has a problem. `check` prints only
   problems, then counts by owner and status, open rules, and questions grouped
   by owner. It exits 1 if anything is wrong.

5. **Hand to a person** to review in STIG Viewer 3 and upload to eMASS.
