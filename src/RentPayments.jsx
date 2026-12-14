import React from 'react';
import { Check } from 'lucide-react';
import { money } from './data.js';

export default function RentPayments({ properties, month, onToggle, saving, selectedId, onSelect, selectionOnly=false }) {
  const label = new Date(`${month}-01T12:00:00`).toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' });
  return <section className="rent-payments">{selectionOnly&&<div className="section-heading"><h2>Vyberte nehnuteľnosť</h2></div>}<div className="energy-grid">{properties.map(p => {
    const received = (p.rentReceivedMonths || []).includes(month);
    return <article className={`energy-card ${onSelect&&selectedId===p.id?'selected-property':''}`} key={p.id}>{onSelect?<button className="rent-property-select" aria-label={`Zobraziť energie: ${p.name}`} aria-pressed={selectedId===p.id} onClick={()=>onSelect(p.id)}><h3>{p.name}</h3><p>{p.tenant || 'Bez nájomníka'}{!selectionOnly&&` · ${label}`}</p><strong>{money(p.rent)}</strong><small>{selectedId===p.id?'Vybrané · zobrazujú sa energie tohto bytu':'Zobraziť energie tohto bytu'}</small></button>:<><h3>{p.name}</h3><p>{p.tenant || 'Bez nájomníka'}{!selectionOnly&&` · ${label}`}</p><strong>{money(p.rent)}</strong></>}{!selectionOnly&&<button className={`status ${received ? 'paid' : 'pending'}`} disabled={saving} aria-pressed={received} onClick={() => onToggle(p)}><Check size={15}/>{received ? 'Nájomné prijaté · zrušiť' : 'Označiť prijaté nájomné'}</button>}</article>;
  })}</div></section>;
}
