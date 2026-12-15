import {isDueInMonth,status,paymentVisibleInMonth} from './data.js';
import {paymentForMonth} from './payment-history.js';
export function yearPaymentRows(properties,payments,year) {
 const homes=new Map(properties.map(p=>[p.id,p]));
 return payments.filter(p=>homes.has(p.propertyId)).map(payment=>{
  const cells=Array.from({length:12},(_,i)=>{
   const month=`${year}-${String(i+1).padStart(2,'0')}`;
   const effective=paymentForMonth(payment,month);
   const due=paymentVisibleInMonth(homes.get(payment.propertyId),payment,month)&&isDueInMonth(effective,month);
   return {month,due,amount:due?effective.amount:0,status:due?status(effective,month):null,note:payment.monthNotes?.[month]||''};
  });
  return {payment,cells,total:cells.reduce((s,c)=>s+c.amount,0)};
 });
}
