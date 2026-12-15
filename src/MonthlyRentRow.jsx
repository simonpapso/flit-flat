import {rentForMonth} from './rent-history.js';
import React from 'react';
import {House,Check} from 'lucide-react';
import {money} from './data.js';
export default function MonthlyRentRow({property,month,saving,onToggle}) {
 const received=(property.rentReceivedMonths||[]).includes(month);
 const label=new Date(`${month}-01T12:00:00`).toLocaleDateString('sk-SK',{month:'long',year:'numeric'});
 return <tr className="month-rent-row"><td><div className="payment-name"><span className="category-icon"><House size={18}/></span><div><strong>Nájomné</strong><small>{property.tenant||property.name}</small></div></div></td><td className="payment-announcement">Príjem z nájmu · {property.name}</td><td>{label}</td><td className="amount">{money(rentForMonth(property,month))}</td><td><button className={`status ${received?'paid':'pending'}`} disabled={saving} aria-pressed={received} aria-label={`Nájomné · ${property.name} · ${month} · ${received?'Prijaté, zrušiť označenie':'Označiť prijaté nájomné'}`} onClick={()=>onToggle(property,month)}>{received?<Check size={13}/>:<span/>}{received?'Prijaté':'Označiť prijatie'}</button></td><td/></tr>;
}
