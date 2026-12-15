const monthPattern=/^(19|[2-9]\d)\d{2}-(0[1-9]|1[0-2])$/;
export const settlementTypes=[['overpayment','Preplatok'],['underpayment','Nedoplatok']];
export function validSettlements(records) {
 return records===undefined||records!==null&&typeof records==='object'&&!Array.isArray(records)&&Object.keys(records).length<=2400&&Object.entries(records).every(([month,r])=>monthPattern.test(month)&&r&&['overpayment','underpayment'].every(k=>Number.isFinite(r[k])&&r[k]>=0)&&typeof r.note==='string'&&r.note.length<=2000);
}
export function settlementForMonth(entity,month){return entity.settlements?.[month]||{overpayment:0,underpayment:0,note:''};}
export function withSettlement(entity,month,values) {
 const entry={overpayment:Number(values.overpayment||0),underpayment:Number(values.underpayment||0),note:(values.note||'').trim()};
 if(!monthPattern.test(month)||!validSettlements({[month]:entry}))throw new Error('Zadajte platné nezáporné sumy a mesiac.');
 const settlements={...entity.settlements};
 if(entry.overpayment===0&&entry.underpayment===0&&!entry.note)delete settlements[month];else settlements[month]=entry;
 return {...entity,settlements};
}
export function annualSettlements(entities,year) {
 return entities.flatMap(entity=>settlementTypes.map(([type,label])=>{
  const cells=Array.from({length:12},(_,i)=>{const month=`${year}-${String(i+1).padStart(2,'0')}`;return {month,...settlementForMonth(entity,month)};});
  return {entity,type,label,cells,total:cells.reduce((s,c)=>s+c[type],0)};
 }));
}
