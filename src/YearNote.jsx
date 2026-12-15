import React, {useRef} from 'react';
import {MessageSquareText,X} from 'lucide-react';

export default function YearNote({label,note,onEdit}) {
  const ref = useRef();
  if (!note) return null;
  return <>
    <button className="year-note-open" type="button" aria-label={'Poznámka · '+label}
      title="Zobraziť poznámku" onClick={()=>ref.current.showModal()}><MessageSquareText size={16}/></button>
    <dialog className="year-note-dialog" ref={ref} aria-label={label}>
      <div className="modal-head"><h2>{label}</h2>
        <button className="icon-btn" aria-label="Zavrieť" onClick={()=>ref.current.close()}><X size={20}/></button>
      </div>
      <p>{note}</p>
      {onEdit && <button className="secondary" onClick={()=>{ref.current.close();onEdit();}}>Otvoriť mesiac</button>}
    </dialog>
  </>;
}
