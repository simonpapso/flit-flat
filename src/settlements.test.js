import test from 'node:test';import assert from 'node:assert/strict';
import {demoData,validData} from './data.js';import {withSettlement,settlementForMonth,annualSettlements,validSettlements} from './settlements.js';
test('settlements are isolated by apartment, month and year and do not alter payment records',()=>{
 const data=demoData(),original=structuredClone(data);data.properties[0]=withSettlement(data.properties[0],'2026-09',{overpayment:'125.50',underpayment:'0',note:'Vyúčtovanie elektriny'});data.properties[0]=withSettlement(data.properties[0],'2026-10',{underpayment:'45',note:'Doplatok'});
 assert.ok(validData(data));assert.deepEqual(data.payments,original.payments);assert.equal(settlementForMonth(data.properties[1],'2026-09').overpayment,0);assert.equal(settlementForMonth(data.properties[0],'2026-08').underpayment,0);
 const rows=annualSettlements([data.properties[0]],2026);assert.deepEqual(rows.map(r=>r.total),[125.5,45]);assert.equal(rows[0].cells[8].overpayment,125.5);assert.deepEqual(annualSettlements([data.properties[0]],2027).map(r=>r.total),[0,0]);
 const cleared=withSettlement(data.properties[0],'2026-09',{overpayment:0,underpayment:0,note:''});assert.equal(cleared.settlements['2026-09'],undefined);assert.equal(cleared.settlements['2026-10'].underpayment,45);assert.equal(original.properties[0].settlements,undefined);
});
test('legacy records and imported settlement data are validated',()=>{
 assert.ok(validData(demoData()));for(const records of [null,[],{'bad':{overpayment:1,underpayment:0,note:''}},{'2026-09':{overpayment:-1,underpayment:0,note:''}},{'2026-09':{overpayment:1,underpayment:0,note:8}}])assert.equal(validSettlements(records),false);
 assert.throws(()=>withSettlement({},'2026-13',{overpayment:10}));assert.throws(()=>withSettlement({},'2026-09',{underpayment:-2}));
});

test('settlement states are independent and older entries keep an unknown status',async()=>{
 const {settlementStatus}=await import('./settlements.js');
 const original={settlements:{'2026-09':{overpayment:30,underpayment:0,note:'Plyn'}}};
 assert.equal(settlementStatus(original.settlements['2026-09'],'overpayment'),'Stav neurčený');
 const home=withSettlement(original,'2026-09',{overpayment:30,underpayment:40,overpaymentParty:'supplier',overpaymentDone:'yes',underpaymentParty:'tenant',underpaymentDone:'no',note:'Plyn'});
 const entry=home.settlements['2026-09'];
 assert.equal(settlementStatus(entry,'overpayment'),'Vrátený');
 assert.equal(settlementStatus(entry,'underpayment'),'Čaká na úhradu');
 assert.equal(entry.underpaymentParty,'tenant');
 assert.ok(validSettlements(home.settlements));
 assert.equal(validSettlements({'2026-09':{...entry,underpaymentDone:'yes'}}),false);
 assert.equal(validSettlements({'2026-09':{...entry,overpaymentParty:'unknown'}}),false);
});
