import test from 'node:test';import assert from 'node:assert/strict';
import {demoData,annualOverview} from './data.js';import {withPaymentChange} from './payment-history.js';import {yearPaymentRows} from './year-payments.js';
test('year grid uses each month’s price, receipt and announcement without including another apartment',()=>{
 const data=demoData();const home={...data.properties[0],trackingStart:'2026-03'};
 const base={...data.payments[0],amount:40,paidMonths:['2026-03'],monthNotes:{'2026-12':'Vyššia platba'}};
 const changed=withPaymentChange(base,{...base,amount:50},'2026-12');const rows=yearPaymentRows([home],[changed,data.payments[4]],2026);
 assert.equal(rows.length,1);const row=rows[0];assert.equal(row.cells.length,12);assert.equal(row.cells[0].due,false);assert.equal(row.cells[2].amount,40);assert.equal(row.cells[2].status,'paid');assert.equal(row.cells[10].amount,40);assert.equal(row.cells[11].amount,50);assert.equal(row.cells[11].note,'Vyššia platba');assert.equal(row.total,410);
});
test('annual grid shows quarterly, yearly and one-off charges only when due',()=>{
 const home={...demoData().properties[0],trackingStart:'2025-01'};const base=demoData().payments[0];
 const payments=[{...base,id:'q',amount:30,frequency:'quarterly',anchorMonth:2},{...base,id:'y',amount:120,frequency:'yearly',anchorMonth:8},{...base,id:'o',amount:200,frequency:'once',scheduledMonth:'2026-05'}];const rows=yearPaymentRows([home],payments,2026);
 assert.deepEqual(rows.map(r=>r.total),[120,120,200]);assert.deepEqual(rows[0].cells.filter(c=>c.due).map(c=>c.month),['2026-02','2026-05','2026-08','2026-11']);assert.equal(yearPaymentRows([home],payments,2027)[2].total,0);
});

test('backdated September price is visible even when the apartment starts tracking in December',()=>{
 const home={...demoData().properties[0],trackingStart:'2026-12'};
 const base={...demoData().payments[0],amount:45,paidMonths:[]};
 const changed=withPaymentChange(base,{...base,amount:39.46},'2026-09');
 const rows=yearPaymentRows([home],[changed],2026),cells=rows[0].cells;
 assert.equal(cells[7].due,false);assert.equal(cells[8].due,true);assert.equal(cells[8].amount,39.46);assert.equal(cells[9].amount,39.46);assert.equal(cells[10].amount,39.46);assert.equal(cells[11].amount,39.46);
 assert.equal(annualOverview([home],[changed],2026)[8].costs,39.46);assert.equal(annualOverview([home],[changed],2026)[7].costs,0);
 assert.equal(home.trackingStart,'2026-12');assert.equal(changed.amount,45);
});
