# Student registration

A university department needs to register students each year and organize them by
academic year, program, level and study group. This application centralizes student
records, tracks the status of each registration and produces confirmations and group
lists, with separate access for students, registration officers and administrators.

Built with Next.js (App Router, JavaScript), Tailwind CSS, MySQL (InnoDB) and Auth.js.

## Requirements

- Node.js 20.9 or later
- MySQL 8.0.16 or later, or XAMPP (MariaDB)

## Setup

1. Create the database (first time only), using **one** of these:
   - **MySQL Workbench:** File > Open SQL Script > `database/schema.sql` > lightning-bolt button.
   - **XAMPP:** start MySQL, then in Command Prompt, from the project folder:
     `C:\xampp\mysql\bin\mysql.exe -u root -p < database\schema.sql`
     (press Enter if root has no password).

   Already have the database? Run `database/migrate_officer_verifier.sql` the same way instead.
2. Create a file named `.env.local` next to `package.json` (skip if you have one):
   ```
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=
   DB_NAME=student_registration
   AUTH_SECRET=
   ```
   Put your database password (empty on a default XAMPP) and a secret.
   Generate a secret with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
3. `npm install`
4. Test accounts (first time only): `node --env-file=.env.local scripts/seed.mjs` (passwords are shown once).
5. `npm run dev`, then open http://localhost:3000.

## Demo

1. As **administrator**, add a program, a study level, an academic year and a study group.
2. As **officer**, add a student with an account password.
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
| Registration officer | Manage student records and accounts; record, search, validate, reject, cancel, assign groups, print lists and confirmations |
| Department administrator | Manage programs, levels, academic years and groups |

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
