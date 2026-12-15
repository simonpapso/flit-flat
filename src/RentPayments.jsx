import {rentForMonth} from './rent-history.js';
import React from 'react';
import { money } from './data.js';

export default function RentPayments({ properties, month, selectedId, onSelect, selectionOnly=false }) {
  const label = new Date(`${month}-01T12:00:00`).toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' });
  return <section className="rent-payments">{onSelect&&<div className="section-heading"><h2>Vyberte nehnuteľnosť</h2></div>}<div className="energy-grid">{properties.map(p => {
    return <article className={`energy-card ${onSelect&&selectedId===p.id?'selected-property':''}`} key={p.id}>{onSelect?<button className="rent-property-select" aria-label={`Zobraziť energie: ${p.name}`} aria-pressed={selectedId===p.id} onClick={()=>onSelect(p.id)}><h3>{p.name}</h3><p>{p.tenant || 'Bez nájomníka'}{!selectionOnly&&` · ${label}`}</p><strong>{money(rentForMonth(p,month))}</strong><small>{selectedId===p.id?'Vybrané · zobrazujú sa energie tohto bytu':'Zobraziť energie tohto bytu'}</small></button>:<><h3>{p.name}</h3><p>{p.tenant || 'Bez nájomníka'}{!selectionOnly&&` · ${label}`}</p><strong>{money(rentForMonth(p,month))}</strong></>}</article>;
  })}</div></section>;
}
