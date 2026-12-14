import React,{useEffect,useState} from 'react';
export default function PaymentNote({payment,onSave,saving}) {
 const [note,setNote]=useState(payment.note||''),[message,setMessage]=useState('');
 useEffect(()=>{setNote(payment.note||'');},[payment.note]);
 return <details className="payment-note"><summary>{payment.note?'Poznámka: '+payment.note:'Pridať poznámku'}</summary><form onSubmit={async e=>{e.preventDefault();setMessage('');if(await onSave(note))setMessage('Poznámka uložená.');}}><label>Poznámka k platbe {payment.category}<textarea value={note} maxLength={2000} onChange={e=>{setNote(e.target.value);setMessage('');}} placeholder="Vaša poznámka…"/></label><button className="secondary" disabled={saving} type="submit">Uložiť poznámku</button>{message&&<small role="status">{message}</small>}</form></details>;
}
