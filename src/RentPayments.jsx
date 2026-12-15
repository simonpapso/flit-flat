import React from 'react';
import {Check} from 'lucide-react';
import {money,monthKey} from './data.js';
import {rentForMonth} from './rent-history.js';

export default function RentPayments({properties,month,selectedId,onSelect,selectionOnly}) {
  const period = selectionOnly ? monthKey(new Date()) : month;
  return <section className="rent-payments">
    <h2>Vyberte nehnuteľnosť</h2>
    <div className="property-options">{properties.map(property=>{
      const selected=property.id===selectedId;
      return <button key={property.id} className="property-option"
        aria-label={'Zobraziť energie: '+property.name} aria-pressed={selected} onClick={()=>onSelect(property.id)}>
        <span className="option-mark">{selected && <Check size={14}/>}</span>
        <span className="option-label"><strong>{property.name}</strong>
          <small>{property.tenant || 'Bez nájomníka'}</small>
        </span>
        <span className="option-amount">{money(rentForMonth(property,period))}
          <small>{selectionOnly?'Aktuálny nájom':'Nájom za mesiac'}</small>
        </span>
      </button>;
    })}</div>
  </section>;
}
