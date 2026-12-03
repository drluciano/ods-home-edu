# Data protection requirements

What this application stores, how sensitive it is, who can see it, and how it is protected.
Cited by the ASD STIG checklist for V-222423 (data protection requirements identified and
documented) and the access and audit rules that depend on it. `Data_Protection_Matrix.docx` is the
Primus starter's copy; this file is the current answer for this application.

## Data sets

| Data | Fields | Sensitivity | Who can read it | Who can change it |
|---|---|---|---|---|
| User accounts (`users`) | name, email, future EDIPI | PII (low) | the person; admins see email and name of people holding roles | the identity service at sign-in; the person can delete their own account |
| Cohort applications (`applications`) | full name, rank, MOS, unit, email, phone, track, experience, links, statement | PII, CUI//PRVCY | the applicant (own only); application-reviewer, interviewer, leadership, admin | the applicant at submission; application-reviewer and admin change status |
| Application history (`application_events`) | status changes, internal notes | CUI (internal assessment of a person) | application-reviewer, interviewer, leadership, admin; never shown to the applicant | application-reviewer, interviewer, admin add notes |
| Problems (`problems`) | title, directorate, duty position, POC name and email, problem description and impact | PII (POC), may contain CUI about operations | the submitter (own only); problem-manager, leadership, admin | the submitter (submit, withdraw); problem-manager and admin triage |
| Problem history (`problem_events`) | status changes, internal notes, notes to the submitter | internal notes CUI; submitter notes shown to the submitter | problem-manager, leadership, admin; submitter sees only submitter notes | problem-manager, admin |
| Roles (`roles`, `user_roles`) | who holds which role, who granted it | security object | admin | admin |
| Cohorts and products (`cohorts`, `products`) | public program and portfolio content | public | everyone | application-reviewer and admin (cohorts); portfolio-manager and admin (products) |
| Sessions (`sessions`) | session token, expiry | credential | nobody through the app | the app at sign-in and sign-out |

## Classification marking

Applications and problems hold PII, so deployments that hold real data should set
`CLASSIFICATION="CUI"` so every response carries the CUI marking (`src/proxy.ts`
`classificationProxy`). The whole database carries that one marking; there are no per-record
labels.

## Controls

- **Access:** every page and API under /manage checks a permission on the server
  (`src/access/server.ts`). Submitters' own-record APIs filter by the signed-in user id. Pages a
  person may not see return 404 so they don't reveal that the page exists.
- **Least privilege:** roles are separate so a person gets only the data their job needs
  (`src/access/permissions.ts`). Roles lapse after 35 days without a sign-in
  (`src/access/accounts.ts`).
- **Audit:** every submission, status change, note, role grant or removal, role lapse and refused
  attempt writes an audit line with the user id. Audit lines carry user ids and record references,
  never names, emails or free-text answers. Session tokens and cookies are never logged
  (`src/utils/session-ref.ts`, `src/proxy.ts`).
- **In transit and at rest:** inherited from Fulcrum 5 (TLS 1.3 only; database encrypted with a
  customer-managed key). See `facts.yaml` entries `plat-tls` and `plat-db-encryption`.
- **Exports:** the application has no export feature. Database exports are a platform action and
  must have credentials and PII removed before release (V-222666).
- **Retention:** applications and problems keep their submitter; a person with submissions on
  record cannot self-delete until retention rules are set by the data owner.
