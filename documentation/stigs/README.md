# STIG checklist

This Application's Application Security and Development (ASD) STIG checklist.
It comes from a starter template, already answered for everything the
Fulcrum 5 platform and the starter code cover. The rest are questions only
your team can answer.

New to STIGs? Read [`stigs_explained.md`](stigs_explained.md) first.

## Layout

```
documentation/stigs/
  README.md                                            this file: ownership, status, upkeep
  CHECKLIST_GUIDE.md                                   how to answer a rule (plain language + proof)
  cklb.py                                              read, answer and check the checklist
  facts.yaml                                           shared evidence the answers cite
  current_checklists/asd_stig_checklist_template.cklb  the working checklist; open it in STIG Viewer 3
  templates/asd_<date>/                                current DISA release (zip contents)
  historic/asd_<date>.cklb                             older checklists, kept read-only for reference
```

`<date>` is the DISA benchmark date of the release.

## Who answers what

Every rule has an `ANSWERED BY:` line in its finding details.

| Owner | Means | Rules | Status in the template |
|---|---|---|---|
| Fulcrum 5 platform (inherited) | The hosting platform, or a service it inherits (Microsoft, Army cloud, the C5ISR cyber defense team, the Army sign-in service), meets the rule. | 53 | Answered. 2 open items belong to the platform team. |
| This Application (starter code) | Code or config that came with the starter template meets the rule. | 129 | Answered. 2 open items to fix in the code. |
| This Application's team | Depends on your features, data, people or process. | 104 | 53 answered for roles, the /manage area and PII (see below); 51 process questions left. |

**Hosting:** platform answers hold only while This Application runs on
Fulcrum 5. If it runs anywhere else, re-answer every rule from
`cklb.py list asd_stig_checklist_template --owner platform`.

**Starter code answers** hold only while you keep the feature behind them.
If you change sign-in, sessions, logging, the container image or the
pipeline, re-check the rules that cite those files:
`cklb.py list asd_stig_checklist_template --grep src/auth.ts`.

## Status

ASD STIG V6R5 (benchmark 30 Sep 2026), 286 rules.

| Not a finding | Open | Not applicable | Not reviewed |
|---|---|---|---|
| 151 | 4 | 80 | 51 |

Open:

| Rule | Owner | Gap |
|---|---|---|
| V-222445 | starter code | No log line when a session times out. |
| V-222470 | starter code | Outbound connections (database, sign-in) do not log the destination. |
| V-222584 | platform | Hosting settings turn off certificate checks on outgoing connections. |
| V-222668 | platform | No alert for low website memory or processing power. |

## Roles and PII (this application)

This application added privileged roles (`src/access/`), the /manage area and PII
(cohort applications, problems). The rules that the starter answered on the basis of
"one Standard User, no admin functions" were re-answered by this team; their `ANSWERED BY`
now reads This Application's team, so `cklb.py carry --owners platform,primus` will not
overwrite them. What the app does for them:

- Every /manage page and API checks a permission on the server; refusals are audit-logged.
- Every role grant, removal and refused attempt is audit-logged; account creation is too.
- Changing someone's roles ends their sessions, so they sign in again (V-222520).
- Privileged roles lapse after 35 days without a sign-in (V-222411). Users are never locked
  out; EAMS-A handles inactive accounts.
- Session tokens and credential headers never reach the logs (V-222444, now closed).
- Data sets, sensitivity and who sees what: [`data-protection.md`](data-protection.md).

If your ISSO requires a separate Alt. Token for app-level privileged roles, V-222523 becomes Open.

## After you fork

```sh
python3 -m pip install pyyaml
python3 documentation/stigs/cklb.py check asd_stig_checklist_template
```

`check` ends with the questions grouped by owner. Answer the ones for
This Application's team by following [`CHECKLIST_GUIDE.md`](CHECKLIST_GUIDE.md),
then review the whole checklist in STIG Viewer 3 and upload it to eMASS.

When you rename the starter template's references (see
`documentation/forking-primus.md`), `check` flags any `[code]` line whose
quoted text changed. Fix the fact in `facts.yaml`, then run
`cklb.py refresh asd_stig_checklist_template`.

### Taking later template answers

When the starter template updates its answers, take them without touching
yours:

```sh
python3 documentation/stigs/cklb.py carry asd_stig_checklist_template --from <path to the template's asd_stig_checklist_template.cklb> --owners platform,primus
```

It overwrites only rules owned by the platform or the starter code whose
check text is unchanged. Rules your team answers are left alone.

## Upkeep

DISA publishes STIG updates quarterly (January, April, July, October).

1. **Each quarter,** check https://www.cyber.mil/stigs/downloads for a new ASD
   release.
2. **New release:** extract the zip to `templates/asd_<benchmark date>/` and
   delete the old template folder (`chmod -R u+w` first; DISA zips extract
   read-only).
3. **Retire the old checklist:** `git mv current_checklists/asd_stig_checklist_template.cklb
   historic/asd_<old benchmark date>.cklb`. Historic files are never edited.
4. **Start the new one** in STIG Viewer 3 from the new template, save it as
   `current_checklists/asd_stig_checklist_template.cklb`, then
   `cklb.py carry asd_stig_checklist_template --from historic/asd_<old date>.cklb` and answer the rules
   it lists as new or changed.
5. **Platform drift:** the `plat-` facts copy Fulcrum 5's own STIG evidence.
   With the fulcrum-5-terraform repo checked out next to this one, run
   `cklb.py platform ../fulcrum-5-terraform/docs/stigs/facts.yaml` and fix any
   fact that is gone or reads differently.
6. **eMASS:** upload the committed checklist after review.
