import test from 'node:test';import assert from 'node:assert/strict';
import {paymentForMonth,withPaymentChange} from './payment-history.js';
import {demoData,validData,annualOverview,isDueInMonth,status,monthlyAmount} from './data.js';
const base=()=>({...demoData().payments[0],amount:39.46,paidMonths:['2026-11'],note:'Pôvodná poznámka'});
test('price increases preserve earlier months, receipt flags and future explicit changes',()=>{
 const p=base();const changed=withPaymentChange(p,{...p,amount:45,note:'Navýšenie'},'2026-12');
 assert.equal(paymentForMonth(changed,'2026-11').amount,39.46);assert.equal(paymentForMonth(changed,'2026-12').amount,45);assert.equal(paymentForMonth(changed,'2027-01').amount,45);assert.deepEqual(changed.paidMonths,p.paidMonths);assert.equal(changed.note,'Navýšenie');
 const future=withPaymentChange(changed,{...paymentForMonth(changed,'2027-02'),amount:50},'2027-02');
 const correction=withPaymentChange(future,{...paymentForMonth(future,'2026-12'),amount:44},'2026-12');
 assert.equal(paymentForMonth(correction,'2026-12').amount,44);assert.equal(paymentForMonth(correction,'2027-02').amount,50);assert.equal(paymentForMonth(correction,'2026-11').amount,39.46);
});
test('schedule changes, paid status and chart totals use each month’s version',()=>{
 const p=base();const changed=withPaymentChange(p,{...p,amount:120,frequency:'yearly',anchorMonth:12,day:25},'2026-12');
 assert.equal(isDueInMonth(changed,'2026-11'),true);assert.equal(isDueInMonth(changed,'2027-01'),false);assert.equal(isDueInMonth(changed,'2027-12'),true);
 assert.equal(status(changed,'2026-11'),'paid');assert.equal(status(changed,'2026-12',new Date('2026-12-20')),'pending');
 const data=demoData();data.payments=[changed];data.properties[0].trackingStart='2026-01';assert.equal(annualOverview([data.properties[0]],data.payments,2026)[10].costs,39.46);assert.equal(annualOverview([data.properties[0]],data.payments,2026)[11].costs,120);
 assert.equal(monthlyAmount(changed,'2026-11'),39.46);assert.equal(monthlyAmount(changed,'2026-12'),10);assert.ok(validData(data));
 data.payments[0].history[0].amount=-1;assert.equal(validData(data),false);
});
test('note-only edits do not create price history and legacy data stays compatible',()=>{
 const p=base(),changed=withPaymentChange(p,{...p,note:'Poznámka\nDruhý riadok'},'2026-12');assert.equal(changed.history,undefined);assert.equal(changed.amount,p.amount);assert.equal(changed.note,'Poznámka\nDruhý riadok');assert.ok(validData(demoData()));
 assert.throws(()=>withPaymentChange(p,p,'bad'));
});
