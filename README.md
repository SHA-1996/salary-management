# Staff Salary Management System

Next.js App Router, TypeScript, Tailwind CSS, MySQL, bcrypt and signed cookie sessions. Employee and HR Admin roles only.

## Update your existing Windows project (recommended)
1. Back up your existing project and MySQL data privately. Stop the dev server.
2. Extract this archive to a separate folder. Copy its app, components, lib, types, database, tests and documentation into your existing project, allowing replacement. Copy README.md and .gitignore too. Keep your existing .git, .env.local, package.json and package-lock.json. No new dependencies were introduced.
3. Do NOT import the schema into your existing working database. The supplied live schema already has every required column. The corrected database/schema.sql is for fresh installations only.
4. In the original project terminal run `npm ci` if dependencies are missing, then `npx tsc --noEmit`, `npx eslint app components lib types`, `npm run dev`. Open http://localhost:3000/login and use your existing accounts.
5. Follow TESTING.md. Stop dev before `npm run build` and `npm run start`. Use localhost for local demonstration. If production cookies fail, use approved local dev demonstration or HTTPS; do not weaken production cookie security.
6. Review git diff and stage only source files, schema, tests and docs. Never commit .env.local or database backups. Commit after verifying actual results.

## Fresh installation (optional)
Use Node compatible with the existing Next.js version and MySQL 8. Run `npm ci`. As MySQL root, run `source C:/path/to/database/schema.sql` inside mysql on a NEW database installation. Create a restricted application account with SELECT, INSERT, UPDATE, DELETE on staff_salary_db.*. Copy .env.example to .env.local and fill credentials and a strong random session secret. Run `node database/create-admin.cjs` with environment loaded as described below. Then create employees via HR UI. Never run the schema against a conflicting database.

PowerShell: `$env:ADMIN_EMAIL='admin@example.com'`; set `$env:ADMIN_PASSWORD` privately (strong password), then `node --env-file=.env.local database/create-admin.cjs`; remove the password variable afterwards. The script inserts a new account only, never resets an existing password.

## New modules
- Employee leave submission, own records, HR search/month filter. Submitted only, inclusive calendar days, overlapping submissions rejected. No approval or rejection.
- HR salary create/update per employee and month, employee read-only history. Basic salary snapshot + allowances + overtime - deductions. HR inputs monetary amounts; no statutory payroll or automatic attendance deductions.
- Monthly HR reports: completed attendance, breaks, submitted leave calendar days clipped to month, net salary. Public holiday lookup uses Nager.Date via an HR-only server endpoint; no personal data sent. Provider availability and Sri Lanka coverage must be verified locally; failures do not block reports.
- Existing attendance limitations: forgotten logout, simultaneous sessions, minute rounding, historical offline gaps. Not suitable for real payroll without further controls.

## Architecture
Browser -> Next.js pages/client forms -> authenticated route handlers and server-side library functions -> MySQL. Holiday route -> external HTTPS API. Database relationships: users 1:0..1 employees; employees 1:many attendance/leaves/salaries; attendance 1:many breaks. Unique employee/date attendance and employee/month salary.

## Verification status
Pure payroll/date rule assertions passed and TypeScript syntax parsing passed in the preparation environment. Full dependency installation was blocked by unavailable offline npm packages; full type checking, lint, build, MySQL integration, external API and browser tests remain pending. See TESTING.md. The assignment requires original work and actual evidence; review and acknowledge assistance according to institutional rules.
