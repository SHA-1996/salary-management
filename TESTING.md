# Test plan — record actual results locally

Automated pure rule tests: `npx tsc lib/payroll-rules.ts --outDir .test-build --target es2020 --module commonjs --skipLibCheck` then `node tests/rules.test.cjs`. Passed in preparation environment. All following tests are PENDING, not claimed as passed.

| Test | Action | Expected | Actual |
|---|---|---|---|
| T01 | npm run build | Successful build | Pending |
| T02 | Login employee; open history | Own attendance and chart | Pending |
| T03 | Start/end break; logout/relogin | Existing attendance calculations retained | Pending |
| T04 | Submit leave Dec 10–12 | Submitted, 3 calendar days | Pending |
| T05 | Submit overlapping/reversed dates | Rejected, no new record | Pending |
| T06 | HR leave search/month | Matching records | Pending |
| T07 | Employee opens another employee ID URL | Only own data | Pending |
| T08 | HR salary basic 65000, allowance 5000, OT 3000, deductions 2000 | 71000 net | Pending |
| T09 | Save same employee/month again | One record, updated amounts | Pending |
| T10 | Negative or excessive deduction | Rejected | Pending |
| T11 | Employee salary history | Own records only | Pending |
| T12 | Employee POST salary / guest POST leave | 403 / 401 | Pending |
| T13 | HR monthly report | Completed attendance and stored salary match SQL | Pending |
| T14 | Load public holidays | Provider results or clear unavailable message | Pending |
| T15 | Disconnect internet, load holidays | Error shown; reports still usable | Pending |
| T16 | Guest/admin/employee route access | Correct redirects and access restrictions | Pending |
| T17 | Mobile width | Forms and tables usable | Pending |
| T18 | HR employee CRUD | Existing create/read/update/deactivate preserved | Pending |

SQL evidence: SELECT * FROM leaves; SELECT * FROM salaries; SELECT * FROM attendance; (use test data, redact personal information). Capture screenshots of actual results and errors. Verify holiday API response in browser Network panel; provider support is not guaranteed. Do not claim deployment unless approved local demonstration or actual hosting verified.
