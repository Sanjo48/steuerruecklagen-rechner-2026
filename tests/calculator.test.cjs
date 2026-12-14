const test = require('node:test');
const assert = require('node:assert/strict');
const {parseEuro, tariff, plan, tax} = require('../calculator.js');
const input = {zve:40000, estimate:false, splitting:false, churchRate:0, buffer:5, saved:1000, months:6, swing:30};
test('2026 tariff against independently calculated whole-euro reference cases', () => {
  for (const [zve, expected] of [[0,0],[12348,0],[12349,0],[17799,1034],[17800,1035],[40000,7209],[69878,18213],[69879,18213],[277825,105550],[277826,105551],[300000,115529]]) assert.equal(tariff(zve), expected, String(zve));
});
test('splitting with odd combined euro amount', () => assert.equal(tax(80001, true, 0).incomeTax, 14418));
test('solidarity at freigrenze, reduced and full rate, and joint freigrenze', () => {
  for (const [zve, split, est, soli] of [[74967,false,20350,0],[74968,false,20350,0],[74969,false,20351,11],[100000,false,30864,125116],[200000,false,72864,400752],[149934,true,40700,0],[149938,true,40702,23]]) {
    const result = tax(zve, split, 0);
    assert.equal(result.incomeTax, est, String(zve)); assert.equal(result.solidarity, soli, String(zve));
  }
});
test('church is zero by default or 8/9% only when selected', () => {
  assert.equal(tax(40000,false,0).church, 0);
  assert.equal(tax(40000,false,8).church, 57672);
  assert.equal(tax(40000,false,9).church, 64881);
});
test('reserve after payments and conservative cent rounding', () => {
  const p = plan(input);
  assert.equal(p.target,756945); assert.equal(p.remaining,656945); assert.equal(p.monthly,109491);
  assert.deepEqual(p.scenarios.map(x=>x.zve),[28000,40000,52000]);
  assert.equal(plan({...input,saved:10000}).monthly,0);
});
test('estimate floors loss at zero and never applies splitting', () => {
  assert.equal(plan({...input,estimate:true,income:100,costs:200}).base,0);
  assert.equal(plan({...input,estimate:true,income:55000,costs:15000,splitting:true}).incomeTax,7209);
});
test('whole euro inputs are not silently transformed', () => {
  for (const bad of ['', '-1','+1','10.50','10,50','1.200','1 200','1e5','12abc','10000001','10\n00']) assert.throws(()=>parseEuro(bad),RangeError,bad);
  assert.equal(parseEuro(' 40000 '),40000); assert.equal(parseEuro('0'),0); assert.equal(parseEuro('',true),0);
  assert.equal(parseEuro('10000000'),10000000);
  for (const invalid of [{months:0},{months:13},{buffer:51},{swing:4},{churchRate:7}]) assert.throws(()=>plan({...input,...invalid}),RangeError);
});
test('scenario above supported ceiling is not misrepresented', () => assert.equal(plan({...input,zve:10000000}).scenarios[2].tax,null));
