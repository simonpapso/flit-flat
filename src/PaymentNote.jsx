import React,{useEffect,useState} from 'react';
export default function PaymentNote({payment,month,onSave,saving}) {
 const saved=payment.monthNotes?.[month]||'';
 const [note,setNote]=useState(saved),[message,setMessage]=useState('');
 const label=new Date(`${month}-01T12:00:00`).toLocaleDateString('sk-SK',{month:'long',year:'numeric'});
 useEffect(()=>{setNote(saved);},[saved,month]);
 return <div>{payment.note&&<p className="general-payment-note">Všeobecná poznámka: {payment.note}</p>}<details className="payment-note"><summary>{saved?`Oznámenie · ${label}: ${saved}`:`Pridať poznámku / oznámenie · ${label}`}</summary><form onSubmit={async e=>{e.preventDefault();setMessage('');if(await onSave(note))setMessage('Mesačná poznámka uložená.');}}><label>Poznámka k platbe {payment.category} · {label}<textarea value={note} maxLength={2000} onChange={e=>{setNote(e.target.value);setMessage('');}} placeholder="Napr. od tohto mesiaca zvýšená záloha za elektrinu"/></label><p className="form-hint">Zobrazí sa iba za {label}. Vymazaním textu a uložením oznámenie odstránite.</p><button className="secondary" disabled={saving} type="submit">Uložiť mesačnú poznámku</button>{message&&<small role="status">{message}</small>}</form></details></div>;
}
