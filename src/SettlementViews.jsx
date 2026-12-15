import React, {useEffect, useRef, useState} from 'react';
import {X} from 'lucide-react';
import {money} from './data.js';
import {parties, settlementTypes, settlementForMonth, settlementStatus, settlementNote} from './settlements.js';
import YearNote from './YearNote.jsx';

const monthLabel=month=>new Date(month+'-01T12:00:00').toLocaleDateString('sk-SK',{month:'long',year:'numeric'});

function Status({entry,type}) {
  if (!entry[type]) return null;
  return <small className={entry[type+'Done'] ? 'resolved' : ''}>
    {parties[entry[type+'Party']] && <span>{parties[entry[type+'Party']]} · </span>}
    {settlementStatus(entry,type)}
  </small>;
}

export function AnnualSettlementRows({rows,showName,onEdit,readOnly,saving,current}) {
  const Cell=readOnly?'div':'button';
  return <tbody className="year-settlement-body">{rows.map(({entity,type,label,cells,total})=>
    <tr key={entity.id+type} className={type}>
      <th scope="row"><strong>{label}</strong>{showName&&<small>{entity.name}</small>}</th>
      {cells.map(c=><td key={c.month} className={current===c.month?'current-month':''}>
        <Cell className="settlement-cell" {...(!readOnly ? {disabled:saving,onClick:()=>onEdit(entity,c.month)} : {})}
          aria-label={[label,entity.name,c.month,money(c[type]),parties[c[type+'Party']],settlementStatus(c,type)].filter(Boolean).join(' · ')}>
          <strong>{c[type]?money(c[type]):'—'}</strong>
          <Status entry={c} type={type}/>
        </Cell>
        <YearNote note={settlementNote(c,type)} label={'Vyúčtovanie · '+monthLabel(c.month)}/>
      </td>)}
      <td className="year-row-total">{money(total)}</td>
    </tr>)}</tbody>;
}

export function MonthlySettlementRows({rows,month,onEdit,saving}) {
  return rows.map(({entity,entry,type,label})=>
    <tr key={entity.id+type} className={'month-settlement-row '+type}>
      <td><strong>{label}</strong><small>{entity.name}</small></td>
      <td className="payment-announcement">{settlementNote(entry,type)}</td>
      <td>{monthLabel(month)}</td>
      <td className="amount">{entry[type]?money(entry[type]):'—'}</td>
      <td><Status entry={entry} type={type}/>
        <button className="secondary" disabled={saving} onClick={()=>onEdit(entity,month)}>Upraviť vyúčtovanie</button>
      </td><td/>
    </tr>);
}

function SettlementFields({type,label,entry}) {
  const [amount,setAmount]=useState(entry[type]);
  const over=type==='overpayment';
  const done=entry[type+'Done'];
  return <div className="settlement-item">
    <label>{label} (€)<input type="number" min="0" step="0.01" name={type}
      value={amount} onChange={event=>setAmount(event.target.value)}/></label>
    {Number(amount)>0 && <div className="form-row">
      <label>Vyúčtovanie {over?"preplatku":"nedoplatku"}
        <select name={type+'Party'} defaultValue={entry[type+'Party']||''}>
          <option value="">Neurčené</option>
          {Object.entries(parties).map(([key,text])=><option key={key} value={key}>{text}</option>)}
        </select>
      </label>
      <label>Stav {over?'preplatku':'nedoplatku'}
        <select name={type+'Done'} defaultValue={done==null?'':done?'yes':'no'}>
          <option value="">Stav neurčený</option>
          <option value="no">{over?'Čaká na vrátenie':'Čaká na úhradu'}</option>
          <option value="yes">{over?'Vrátený':'Uhradený'}</option>
        </select>
      </label>
    </div>}
  </div>;
}

export function SettlementDialog({entity,month,onClose,onSave,saving,error}) {
  const dialog=useRef();
  const existing=settlementForMonth(entity,month);
  const [localError,setLocalError]=useState('');
  useEffect(()=>{
    dialog.current.showModal();
    const old=document.body.style.overflow;
    document.body.style.overflow='hidden';
    return()=>{document.body.style.overflow=old;};
  },[]);
  const save=async event=>{
    event.preventDefault();
    setLocalError('');
    try {await onSave(Object.fromEntries(new FormData(event.currentTarget)));}
    catch(err){setLocalError(err.message);}
  };
  return <dialog ref={dialog} onCancel={e=>{e.preventDefault();if(!saving)onClose();}}>
    <div className="modal-head"><h2>Preplatok / nedoplatok</h2>
      <button className="icon-btn" disabled={saving} aria-label="Zavrieť" onClick={onClose}><X size={20}/></button>
    </div>
    <p className="form-hint">{entity.name} · {monthLabel(month)}</p>
    <form onSubmit={save}><fieldset disabled={saving} className="settlement-fields">
      {settlementTypes.map(([type,label])=><SettlementFields key={type} type={type} label={label} entry={existing}/>)}
      <label>Poznámka k vyúčtovaniu<textarea aria-label="Poznámka k vyúčtovaniu" name="note" maxLength={2000} defaultValue={existing.note}/></label>
      <p className="form-hint">Vyúčtovanie platí len pre tento mesiac. Nulové sumy a prázdna poznámka záznam odstránia.</p>
      {(localError||error)&&<p className="warning" role="alert">{localError||error}</p>}
      <div className="modal-actions"><button type="button" className="secondary" onClick={onClose}>Zrušiť</button>
        <button type="submit" className="primary">{saving?'Ukladám…':'Uložiť vyúčtovanie'}</button>
      </div>
    </fieldset></form>
  </dialog>;
}
