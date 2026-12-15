import React,{useEffect,useRef,useState} from 'react';
import {X} from 'lucide-react';
import {money} from './data.js';
import {annualSettlements,settlementTypes,settlementForMonth} from './settlements.js';
const entityLabel=e=>e.name||`${e.category} · ${e.supplier||''}`;
export function AnnualSettlementRows({entities,year,onEdit,readOnly,saving}) {
 const Cell=readOnly?'span':'button';
 return <tbody className="year-settlement-body">{annualSettlements(entities,year).map(({entity,type,label,cells,total})=><tr key={entity.id+type} className={type}><th scope="row"><strong>{label}</strong>{entities.length>1&&<small>{entityLabel(entity)}</small>}</th>{cells.map(c=><td key={c.month}><Cell className="settlement-cell" {...(!readOnly?{disabled:saving,onClick:()=>onEdit(entity,c.month)}:{})} aria-label={`${label} · ${entityLabel(entity)} · ${c.month} · ${money(c[type])}`}><strong>{c[type]?money(c[type]):'—'}</strong>{c.note&&<small>{c.note}</small>}</Cell></td>)}<td className="year-row-total">{money(total)}</td></tr>)}</tbody>;
}
export function MonthlySettlementRows({entities,month,onEdit,saving}) {
 return entities.flatMap(entity=>settlementTypes.map(([type,label])=>{const entry=settlementForMonth(entity,month);return <tr key={entity.id+type} className={`month-settlement-row ${type}`}><td><strong>{label}</strong><small>{entityLabel(entity)}</small></td><td className="payment-announcement">{entry.note||'Vyúčtovanie energií'}</td><td>{month}</td><td className="amount">{entry[type]?money(entry[type]):'—'}</td><td><button className="secondary" disabled={saving} onClick={()=>onEdit(entity,month)}>Upraviť vyúčtovanie</button></td><td/></tr>;}));
}
export function SettlementDialog({entity,month,onClose,onSave,saving,error}) {
 const dialog=useRef();const existing=settlementForMonth(entity,month);const [localError,setLocalError]=useState('');
 useEffect(()=>{dialog.current.showModal();const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old;};},[]);
 const save=async e=>{e.preventDefault();setLocalError('');try{await onSave(Object.fromEntries(new FormData(e.currentTarget)));}catch(e){setLocalError(e.message);}};
 return <dialog ref={dialog} onCancel={e=>{e.preventDefault();if(!saving)onClose();}}><div className="modal-head"><h2>Preplatok / nedoplatok</h2><button className="icon-btn" disabled={saving} aria-label="Zavrieť" onClick={onClose}><X size={20}/></button></div><p className="form-hint">{entityLabel(entity)} · {new Date(month+'-01T12:00:00').toLocaleDateString('sk-SK',{month:'long',year:'numeric'})}</p><form onSubmit={save}><fieldset disabled={saving} className="settlement-fields"><div className="form-row">{settlementTypes.map(([key,label])=><label key={key}>{label} (€)<input type="number" min="0" step="0.01" name={key} required defaultValue={existing[key]}/></label>)}</div><label>Poznámka k vyúčtovaniu<textarea aria-label="Poznámka k vyúčtovaniu" name="note" maxLength={2000} defaultValue={existing.note}/></label><p className="form-hint">Zadajte výsledok vyúčtovania. Suma platí iba pre tento mesiac a nemení pravidelné predpisy ani označenia úhrad. Nulové sumy a prázdna poznámka záznam odstránia.</p>{(localError||error)&&<p className="warning" role="alert">{localError||error}</p>}<div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Zrušiť</button><button type="submit" className="primary">{saving?'Ukladám…':'Uložiť vyúčtovanie'}</button></div></fieldset></form></dialog>;
}
