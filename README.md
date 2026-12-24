# Student registration

A university department needs to register students each year and organize them by
academic year, program, level and study group. This application centralizes student
records, tracks the status of each registration and produces confirmations and group
lists, with separate access for students, registration officers and administrators.

Built with Next.js (App Router, JavaScript), Tailwind CSS, MySQL (InnoDB) and Auth.js.

## Requirements

- Node.js 20.9 or later
- MySQL 8.0.16 or later

## Setup

1. Database (new installations only): run `database/schema.sql` in MySQL Workbench or the `mysql` client.
2. `npm install`
3. Copy `.env.example` to `.env.local`. Set `DB_PASSWORD` and `AUTH_SECRET`.
   Generate a secret with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
4. Test accounts: `node --env-file=.env.local scripts/seed.mjs` (passwords are shown once).
5. `npm run dev`, then open http://localhost:3000.

## Demo

1. As **administrator**, add a program, a study level, an academic year and a study group.
2. Add a student with an account password.
3. Sign in as that **student** and submit a registration.
4. As **officer**, validate it and assign the group.
5. As the student, open and print the confirmation.
6. As officer, filter by group and open the printable list.

## Design documentation

The MERISE analysis (MCD, MLD, MPD and MCT), with its assumptions, is in the document
"Student Registration: MCD, MLD and MPD", submitted with this project.

## Roles

| Role | Can do |
|---|---|
| Student | See own information and registrations, submit a request, print a confirmation |
| Registration officer | Record, search, validate, reject, cancel, assign groups, print lists |
| Administrator | Everything an officer does, plus students, programs, levels, years and groups |

## Where things are

- `src/lib/db.js`: connection pool (server only)
- `src/auth.js`, `src/proxy.js`, `src/lib/session.js`: login and role checks
- `src/app/registrations/actions.js`, `src/app/admin/actions.js`: all changes to data

## How rules are enforced

- Database: one active registration per student, year and program; group matches the
  registration; group capacity; verifier role; allowed status changes; year dates.
- Server: every page and action checks the role stored in the database; input is validated;
  queries are parameterized.

## Limitations

- No limit on repeated failed logins.
- A password reset does not end sessions already open (they expire after 8 hours).
- No registration opening or closing dates, no CSV export, no document checklist.
- No screen for creating officer or administrator accounts.
