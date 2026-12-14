import test from 'node:test';import assert from 'node:assert/strict';
import {withMonthNote,validMonthNotes} from './payment-month-notes.js';
import {withPaymentChange,paymentForMonth} from './payment-history.js';
import {demoData,validData} from './data.js';
test('announcements belong only to their month and can be edited or removed independently',()=>{
 const p={...demoData().payments[0],note:'Všeobecná poznámka'};
 const dec=withMonthNote(p,'2026-12','Zvýšená platba');const jan=withMonthNote(dec,'2027-01','Skontrolovať úhradu');
 assert.equal(jan.monthNotes['2026-11'],undefined);assert.equal(jan.monthNotes['2026-12'],'Zvýšená platba');assert.equal(jan.monthNotes['2027-01'],'Skontrolovať úhradu');assert.equal(jan.note,p.note);assert.equal(p.monthNotes,undefined);
 const removed=withMonthNote(jan,'2026-12','');assert.equal(removed.monthNotes['2026-12'],undefined);assert.equal(removed.monthNotes['2027-01'],'Skontrolovať úhradu');assert.equal(removed.amount,p.amount);assert.deepEqual(removed.paidMonths,p.paidMonths);
 const changed=withPaymentChange(jan,{...jan,amount:80},'2027-01');assert.equal(paymentForMonth(changed,'2026-12').monthNotes['2026-12'],'Zvýšená platba');
});
test('monthly notes are optional for old data and validated for cloud and backup input',()=>{
 const data=demoData();assert.ok(validData(data));data.payments[0]=withMonthNote(data.payments[0],'2026-12','Zvýšenie\nOd decembra');assert.ok(validData(JSON.parse(JSON.stringify(data))));
 for(const notes of [null,[],{'bad':'text'},{'2026-13':'text'},{'2026-12':7},{'2026-12':'x'.repeat(2001)}])assert.equal(validMonthNotes(notes),false);
 assert.throws(()=>withMonthNote(data.payments[0],'bad','text'));
});
