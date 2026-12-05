const assert=require('node:assert/strict');
const {moneyCents,netCents,validMonth,validDate}=require('../.test-build/payroll-rules.js');
assert.equal(netCents(moneyCents('65000'),moneyCents('5000'),moneyCents('3000'),moneyCents('2000')),7100000);
assert.equal(moneyCents('0.29'),29);
for(const x of ['-1','1.001','NaN','1e3','10000000000'])assert.throws(()=>moneyCents(x));
assert.throws(()=>netCents(100,0,0,101));
assert.equal(validMonth('2026-12'),true);assert.equal(validMonth('2026-13'),false);
assert.equal(validDate('2024-02-29'),true);assert.equal(validDate('2026-02-29'),false);
console.log('Payroll and date rule assertions passed');
