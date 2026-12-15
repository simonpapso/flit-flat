import {rentForMonth,rentVisibleInMonth} from './rent-history.js';
import {status,paymentDueForHome} from './data.js';
import {paymentForMonth} from './payment-history.js';
export function yearPaymentRows(properties,payments,year) {
 const homes=new Map(properties.map(p=>[p.id,p]));
 return payments.filter(p=>homes.has(p.propertyId)).map(payment=>{
  const cells=Array.from({length:12},(_,i)=>{
   const month=`${year}-${String(i+1).padStart(2,'0')}`;
   const effective=paymentForMonth(payment,month);
   const due=paymentDueForHome(homes.get(payment.propertyId),payment,month);
   return {month,due,amount:due?effective.amount:0,status:due?status(effective,month):null,note:payment.monthNotes?.[month]||''};
  });
  return {payment,cells,total:cells.reduce((s,c)=>s+c.amount,0)};
 });
}

export function yearRentRows(properties,year) {
 return properties.map(property=>{
  const received=new Set(property.rentReceivedMonths||[]);
  const cells=Array.from({length:12},(_,i)=>{
   const month=`${year}-${String(i+1).padStart(2,'0')}`;
   const due=rentVisibleInMonth(property,month);
   return {month,due,amount:due?rentForMonth(property,month):0,received:received.has(month)};
  });
  return {property,cells,total:cells.reduce((sum,c)=>sum+c.amount,0),receivedTotal:cells.filter(c=>c.received).reduce((sum,c)=>sum+c.amount,0)};
 });
}
