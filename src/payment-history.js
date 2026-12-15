const keys=['amount','day','frequency','anchorMonth','scheduledMonth'];
const monthPattern=/^(19|[2-9]\d)\d{2}-(0[1-9]|1[0-2])$/;
export function paymentForMonth(payment,month) {
 const version=(payment.history||[]).filter(v=>v.from<=month).sort((a,b)=>a.from.localeCompare(b.from)).at(-1);
 return version?{...payment,...Object.fromEntries(keys.map(k=>[k,version[k]]))}:payment;
}
function schedule(payment){return {amount:payment.amount,day:payment.day,frequency:payment.frequency||'monthly',anchorMonth:payment.anchorMonth||1,scheduledMonth:payment.scheduledMonth||''};}
export function withPaymentChange(original,changes,from) {
 if(!monthPattern.test(from))throw new Error('Zvoľte mesiac platnosti zmeny.');
 const before=schedule(paymentForMonth(original,from)),next=schedule(changes);
 const result={...original,propertyId:changes.propertyId,category:changes.category,supplier:changes.supplier,note:changes.note||''};
 if(JSON.stringify(before)===JSON.stringify(next))return result;
 return {...result,history:[...(original.history||[]).filter(v=>v.from!==from),{from,...next}].sort((a,b)=>a.from.localeCompare(b.from))};
}
export function validPaymentHistory(history) {
 return history===undefined || Array.isArray(history)&&history.length<=1000&&new Set(history.map(v=>v?.from)).size===history.length&&history.every(v=>v&&monthPattern.test(v.from)&&Number.isFinite(v.amount)&&v.amount>=0&&Number.isInteger(v.day)&&v.day>=1&&v.day<=31&&['monthly','quarterly','yearly','once'].includes(v.frequency)&&Number.isInteger(v.anchorMonth)&&v.anchorMonth>=1&&v.anchorMonth<=12&&(v.frequency!=='once'||monthPattern.test(v.scheduledMonth)));
}
