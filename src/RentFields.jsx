import React, {useState} from 'react';
import {monthKey, money} from './data.js';
import {rentForMonth} from './rent-history.js';

export default function RentFields({property}) {
  const [from, setFrom] = useState(() => monthKey(new Date()));
  const [draft, setDraft] = useState(null);
  const existing = property ? rentForMonth(property, from) : 0;
  const next = property?.rentHistory?.find(change => change.from > from);
  return <>
    <div className="form-row">
      {property && <label>Platí od mesiaca
        <input name="rentFrom" type="month" min="1900-01" max="9999-12" required
          value={from} onChange={event => setFrom(event.target.value)}/>
      </label>}
      <label>Mesačné nájomné (€)
        <input name="rent" type="number" min="0" step="0.01" required
          value={draft ?? existing} onChange={event=>setDraft(event.target.value)}/>
      </label>
    </div>
    {property && <p className="form-hint">Pôvodná suma vo zvolenom mesiaci je {money(existing)}. Skoršie mesiace zostanú zachované.
      {next && ' Ďalšia zmena od ' + next.from + ' na ' + money(next.amount) + ' ostane v platnosti.'}</p>}
    {!!property?.rentHistory?.length && <details className="asset-details">
      <summary>História nájomného</summary>
      <p>Pôvodné nájomné · {money(property.rent)}</p>
      {property.rentHistory.map(change => <p key={change.from}>Od {change.from} · {money(change.amount)}</p>)}
    </details>}
  </>;
}
