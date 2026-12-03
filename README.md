# ODS Home

The public website and portal for the XVIII Airborne Corps Operational Data Section (ODS). The site explains who we are and what our agile teams build. The portal is where people submit problems for us to consider and apply to a cohort. The back ends under `/manage`, where the team triages problems, reviews applications, runs application windows, and keeps the product portfolio up to date, are **not in this repo**.

> **Student build.** This is the teaching copy of ODS Home. Signing in, the portal, applying to a cohort, and submitting a problem all work. The `/manage` back ends (pages, their APIs under `api/protected/manage/`, and `components/manage/`) were removed so students can rebuild them from the user stories in the issue tracker. The database schema, seeded roles, the sample cohort and product, and the role and permission helpers in `src/access/` are kept for the students to build on. Sections below that describe `/manage` describe the target, not the current code.

The app is built on **Primus**, the XVIII ABC starter app (Next.js, NextAuth, PostgreSQL, Docker, STIG-aligned). Everything Primus documents in [`documentation/`](documentation) still applies unless this README says otherwise.

The design plan for the database, roles, and back ends lives in the [plan doc](https://claude.ai/artifact/9itfrfpDyDn8ie74CNyfAe).

## Table of contents

1. [What's in the app](#whats-in-the-app)
2. [Getting started](#getting-started)
3. [Local development on Windows](#local-development-on-windows)
4. [Roles and permissions](#roles-and-permissions)
5. [Database](#database)
6. [Problem submissions](#problem-submissions)
7. [Cohorts and applications](#cohorts-and-applications)
8. [Product portfolio](#product-portfolio)
9. [Site header](#site-header)
10. [Content and design](#content-and-design)
11. [Testing](#testing)
12. [Decisions](#decisions)
13. [STIG compliance](#stig-compliance)
14. [More documentation](#more-documentation)

## What's in the app

| Area | Routes | Who can see it |
| --- | --- | --- |
| Public site | `/`, `/about`, `/tracks`, `/problems`, `/portfolio` | Everyone |
| Portal | `/portal`, `/portal/apply`, `/portal/problems/new`, `/portal/problems/[reference]` | Anyone signed in |
| Problem back end (to build) | `/manage/problems`, `/manage/problems/[reference]` | `problems:read` (triage needs `problems:triage`) |
| Application back end (to build) | `/manage/applications`, `/manage/applications/[reference]` | `applications:read` (status changes need `applications:review`) |
| Cohort back end (to build) | `/manage/cohorts` | `cohorts:manage` |
| Portfolio back end (to build) | `/manage/portfolio` | `portfolio:manage` |
| People back end (to build) | `/manage/people` | `roles:grant` |

The portal shows each person their own problem submissions and cohort applications with their current status. Once built, it also links to any back ends their roles allow. The `/manage` layout sends signed-out visitors to the sign-in screen and returns a 404 to signed-in users who hold no manage permission. Each page and API route also checks its own permission on the server.

APIs live under `src/app/api/protected/`. The submitter and reviewer routes are `applications`, `problems`, and `problems/[reference]/withdraw`. The back-end routes will live under `manage/` (`problems`, `applications`, `cohorts`, `products`, `people`).

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/en/download/) (current LTS or newer)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) for Postgres and Keycloak
- An editor with ESLint and Prettier support (recommended extensions are in [`.vscode`](.vscode))

### Install and run

1. Install dependencies with `npm install`.
2. Add `127.0.0.1 keycloak` to your hosts file (`/etc/hosts` on macOS and Linux, `C:\Windows\System32\drivers\etc\hosts` on Windows as an administrator).
3. Copy [`.env.example`](.env.example) to `.env` and fill it in. [`documentation/environment-variables.md`](documentation/environment-variables.md) explains each value.
4. Start the app:
   - `npm run dev-local` starts Postgres and Keycloak in Docker, runs migrations and the seed, then starts `next dev`. This is the usual way to work.
   - `docker-compose --profile next up` runs everything in containers.
   - `docker-compose --profile next-prod up` runs a production build.
5. Sign in once at `/portal`, then give yourself the admin role:

   ```bash
   npm run roles:grant -- you@example.com admin
   ```

   Roles take effect on your next page load, so you don't need to sign in again.

## Local development on Windows

These notes come from running the app on a Windows ARM64 machine. They are safe to keep on any machine.

- **Prisma engine on ARM64.** Prisma 6 ships no Windows ARM64 library engine, so the default engine fails with "not a valid Win32 application". Set `PRISMA_CLIENT_ENGINE_TYPE="binary"` in `.env`. Prisma then uses the x64 query engine, which runs under emulation.
- **Use `127.0.0.1` in `DATABASE_URL`, not `localhost`.** Node on Windows resolves `localhost` to IPv6 (`::1`) first, Docker's published Postgres port doesn't answer there, and Prisma doesn't fall back to IPv4. The symptom is `P1001: Can't reach database server at localhost:5432`.
- **The npm script shell is Git Bash.** `dev-local` runs `bash scripts/run_local_dev.sh`, and `next.config.mjs` builds its jiti path with `fileURLToPath`, so Windows paths resolve correctly.
- **`prisma migrate dev` needs an interactive terminal.** In a non-interactive shell, generate the SQL with `npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --script`, save it as a new migration folder, then run `npx prisma migrate deploy`.
- **Restart `next dev` after a migration.** The running server keeps the old Prisma client in memory, so new tables or columns error until it restarts.
- **The first `next dev` run may stop once** to show a security notice. Run it again and it continues.
- `scripts/run_local_dev.sh` still starts `next dev` even if the migration step fails, so check its output.

## Roles and permissions

Sign-in proves who someone is. What they can do comes from roles stored in our own database, never from the identity provider. Keycloak is used for local development only, and sign-in will move to CAC/PIV later. Because no role or permission comes from the identity provider, that move changes nothing here.

- **Tables.** `Role` holds the role names. `UserRole` links a user to a role and records who granted it.
- **Permissions, not role names.** Code checks permissions such as `can(viewer.roles, 'problems:triage')`. The role-to-permission map is the single file [`src/access/permissions.ts`](src/access/permissions.ts), which is safe to import in client components for showing or hiding links. Hiding a link is never the control.
- **Server helpers** in [`src/access/server.ts`](src/access/server.ts):
  - `getViewer()` reads the session and the person's roles fresh on every request, so a role change applies on the next page load.
  - `requirePagePermission()` returns a 404 to anyone without the permission.
  - `requireApiPermission()` returns 401 when signed out and 403 when the person lacks the permission.
- **Granting roles.** Use `npm run roles:grant -- <email> <role>` (the `/manage/people` page is a student exercise). The person has to have signed in once. An admin can't remove their own admin role.

| Role | Permissions |
| --- | --- |
| `admin` | Everything |
| `problem-manager` | `problems:read`, `problems:triage` |
| `application-reviewer` | `applications:read`, `applications:review`, `applications:note`, `cohorts:manage` |
| `interviewer` | `applications:read`, `applications:note` |
| `portfolio-manager` | `portfolio:manage` |
| `leadership` | `problems:read`, `applications:read` (read only) |

To add a role, insert a row in `roles` with a migration and add one entry to `rolePermissions`.

Interviewers can currently read every application in full. Limiting them to the applicants they are assigned needs an assignment table, which comes with the interview workflow.

## Database

PostgreSQL through Prisma 6. The schema is [`prisma/schema.prisma`](prisma/schema.prisma), and the migrations are in [`prisma/migrations`](prisma/migrations).

| Migration | What it adds |
| --- | --- |
| `20240816150349_auth`, `20240816150416_sample_data`, `20241001171355_table_markings` | The Primus starter tables: users, accounts, sessions, sample data, and their table markings |
| `20261202160000_problems_portal_portfolio` | `User.edipi`; the `roles` and `user_roles` tables with the six roles seeded; `applications` and `application_events`; `problems` and `problem_events`; `products`, seeded with Primus as the sample product |
| `20261202170000_cohorts` | The `cohorts` table, seeded with a sample "Next Cohort" window. Applications now point at a cohort by id instead of storing its name, and existing applications were linked without losing any. |

Design choices that apply across the tables:

- **History is append-only.** `ApplicationEvent` and `ProblemEvent` record every submission, status change, note, and withdrawal with who did it and when. The app never updates or deletes those rows.
- **Two kinds of notes.** A problem event has an internal `note` that only managers see, and a `submitterNote` that the submitter sees on their portal. Applications have internal notes only.
- **Restrict, don't cascade.** Applications, problems, and their events use `onDelete: Restrict`. A user who owns them can't delete their account until retention rules are decided, and the delete-account route returns 409 in that case.
- **References.** Records get a human-facing reference (`ODS-XXXXXXXX` for applications, `PRB-XXXXXXXX` for problems), generated in [`src/utils/references.ts`](src/utils/references.ts).
- **`User.edipi`** is nullable and unique, ready for CAC/PIV sign-in, when users will be keyed by EDIPI.
- **Table markings.** Every new table gets a `COMMENT ON TABLE` marking of Unclassified. Application and problem data includes PII, so confirm the correct marking (for example CUI//PRVCY) before production.
- **No PII in logs.** Audit lines record ids and references only, never names, emails, or answers. Opening a PII detail page in `/manage` writes an audit line.

The Primus schema notes in [`documentation/schema`](documentation/schema) cover the starter tables.

## Problem submissions

The public `/problems` page explains how problems reach ODS and what we want to learn about them. Anyone with a valid login can submit one from `/portal/problems/new`.

The form asks for the submitter's directorate and duty position, and whether they are the primary point of contact. If they aren't, it asks for the POC's name and email. It then asks five required long questions and three optional ones, each capped at 5,000 characters with a live remaining-characters counter. The question text lives in [`src/content/problems.ts`](src/content/problems.ts).

**Lifecycle**

1. **Submitted.** The problem is received.
2. **In review.** Does it align with the CG's priorities, and is it within the scope of what ODS does?
3. **Scoping.** Is it really a problem worth investing in, and is there enough to work with?
4. **Selected for discovery.** ODS begins discovery and framing: research, interviews, and solution design.

There are two other ways a problem can leave the flow. A manager can mark it **Declined**, and the submitter can **withdraw** it while it is still Submitted or In review. Each change is a `ProblemEvent` row.

## Cohorts and applications

A cohort is an application window. Until `/manage/cohorts` is rebuilt, the only cohort is the sample "Next Cohort" from the migrations, open through 1 Feb 2027. Each cohort has a name, a slug, open and close dates, an optional training start date, and the tracks it offers.

- **State comes from the dates.** A cohort is upcoming before it opens, open during its window, and closed after it. Dates are whole days in UTC: a window opens at the start of its first day and closes at the end of its last.
- **One window at a time.** Windows can't overlap, so at most one cohort takes applications at once. The API refuses an overlapping window with a 409.
- **The server picks the cohort.** `POST /api/protected/applications` attaches the open cohort itself and checks that the chosen track is one that cohort offers. When no cohort is open, it returns 409, and the apply page says applications are closed or when the next window opens.
- **One application per person per cohort,** enforced by a unique index on `(user_id, cohort_id)`.
- **Closing and deleting.** "Close now" moves the close date to today. A cohort with applications can only be closed, never deleted.

The four tracks (Product Management, Product Design, Software Engineering, Platform Engineering) are defined in [`src/content/site.ts`](src/content/site.ts), and each cohort picks a subset. The site's in-house data scientists are FA49 ORSA officers, so they have no cohort track.

## Product portfolio

The `/portfolio` page reads published products from the `products` table. Portfolio managers will add, edit, hide, and delete products at `/manage/portfolio` once students rebuild it. Hiding (`published: false`) is the undoable option. A product with no tags shows a "More coming soon" tag, and an empty category or an odd number of cards shows a "More coming soon" card. Primus is seeded as the sample product.

## Site header

The header is built on the server by [`SiteHeader`](src/components/site/SiteHeader.tsx), which reads the viewer and the featured cohort, and rendered by the client [`SiteNav`](src/components/site/SiteNav.tsx).

- **Applications banner.** A slim banner says whether applications are open, with the dates from the cohort table, plus an Apply link when a window is open. It folds away once the page scrolls or the mobile menu opens. The copy comes from `cohortBanner()` in [`src/content/cohorts.ts`](src/content/cohorts.ts).
- **Account control.** Signed-out visitors see a Sign in button with an ID card icon, which leads to the portal's DoD consent banner and sign-in. Signed-in users see a user icon that opens a menu with My portal, the back ends their roles allow, and Sign out. The menu closes on Escape or a click outside, and the arrow keys move between items.
- **Cursor.** Everything clickable shows a pointer cursor, set by a base rule in `globals.css`, because Tailwind v4 leaves buttons on the default cursor.

Because the header reads the session, site pages render per request. The nav renders immediately inside a `Suspense` fallback and fills in the banner and account once they are known.

## Content and design

- **Copy.** Public copy lives in [`src/content/site.ts`](src/content/site.ts) (with `problems.ts`, `products.ts`, and `cohorts.ts` beside it), so text changes don't touch layout code. The rules: present ODS as agile teams of product managers, designers, software engineers, and platform engineers, working alongside in-house data scientists. Say "Warfighters". Write natural, flowing sentences rather than clipped fragments.
- **Look.** Tailwind only, with no component libraries, and no new dependencies without a discussion. The accent is XVIII Blue `#0038A8` (`ods-accent`). Design tokens are in [`src/app/globals.css`](src/app/globals.css), shared primitives in [`src/components/ui`](src/components/ui) (see its README), page patterns in [`src/components/site`](src/components/site), and shared form parts in [`src/components/forms/FormParts.tsx`](src/components/forms/FormParts.tsx).
- **DoD notice and consent banner.** The wording in [`DodConsentBanner.tsx`](src/components/common/DodConsentBanner.tsx) is mandated text and must not change. Only its styling may.

## Testing

- `npm test` runs Vitest. `npx vitest run` runs it once.
- `npm run lint` runs ESLint, and `npx tsc --noEmit` type-checks the project.
- Tests live in [`src/test`](src/test), mirroring `src`. They cover permissions, validation schemas, cohort window logic and banner copy, the account menu, the portfolio grid, and the Primus starter suites.

See [`documentation/testing.md`](documentation/testing.md) for Cypress and the testing approach.

## Decisions

These are the decisions made while building the problem portal, back ends, and cohorts, with the reasons behind each. The Primus team's earlier decisions are in [`documentation/decisions.md`](documentation/decisions.md).

| Decision | Why |
| --- | --- |
| Roles live in our database, granted by an admin, not taken from Keycloak | Sign-in moves to CAC/PIV later. Keeping roles independent of the identity provider means that switch touches nothing else. |
| Code checks permissions, not role names | A person can hold several roles, and adding a role is one table row plus one map entry. |
| Unauthorized pages return 404 | The back ends don't reveal that they exist. |
| Roles are read fresh on every request | Granting or removing a role takes effect immediately, with no re-login and no stale session. |
| Append-only event tables for applications and problems | Every status change has a who and a when. Status history is easy to show and hard to tamper with. |
| Separate internal and submitter-visible notes on problems | Managers can keep candid notes while still telling the submitter what happened. |
| `onDelete: Restrict` on PII records | Nothing is lost by accident before retention rules are decided. |
| Cohorts in the database, with no overlapping windows | The team can run application windows without a code change, and "the open cohort" is never ambiguous. |
| The server picks the cohort for an application | A client can't apply to a closed or future window. |
| Products in the database, seeded with Primus | Portfolio managers keep the page current without a deploy. |
| No PII in logs; detail views are audit-logged | STIG V-222444, and a record of who looked at personal data. |
| Tailwind only, no new dependencies | Keeps the accreditation surface and the upkeep small. |

**Open questions** (also tracked in the [plan doc](https://claude.ai/artifact/9itfrfpDyDn8ie74CNyfAe)):

- The correct marking for application and problem data (Unclassified, or CUI//PRVCY), and whether a Privacy Act Statement or SORN is needed.
- Retention and deletion rules for applications and problems.
- Interviewer access limited to assigned applicants.
- Sessions time out after 10 minutes of inactivity, which can cut someone off partway through the long problem form.

## STIG compliance

The app follows the Application Security and Development STIG. The working checklist and its guide are in [`documentation/stigs`](documentation/stigs). Start with its README, which explains who answers each rule. Several of its answers were written for the Primus starter app, so recheck the rules the new features touch (table markings, account management auditing, and sensitive data in logs) before an assessment.

## More documentation

- [Environment variables](documentation/environment-variables.md)
- [Identity providers](documentation/providers.md)
- [Schema](documentation/schema)
- [Testing](documentation/testing.md)
- [Developer guidelines](documentation/developer-guidelines.md)
- [Primus decisions](documentation/decisions.md)
- [Change log](documentation/change-log.md)
- [Forking Primus](documentation/forking-primus.md)
- [Code of conduct](documentation/code-of-conduct.md)
- `scripts/cleanup_docker.sh` removes all local containers when you need a clean slate.

Licensed under the Apache License 2.0. See [`LICENSE.md`](LICENSE.md).
