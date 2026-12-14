const monthPattern=/^(19|[2-9]\d)\d{2}-(0[1-9]|1[0-2])$/;
export function validMonthNotes(notes) {
 return notes===undefined||notes!==null&&typeof notes==='object'&&!Array.isArray(notes)&&Object.keys(notes).length<=2400&&Object.entries(notes).every(([month,note])=>monthPattern.test(month)&&typeof note==='string'&&note.length<=2000);
}
export function withMonthNote(payment,month,note) {
 if(!monthPattern.test(month)||typeof note!=='string'||note.length>2000)throw new Error('Neplatná mesačná poznámka.');
 const monthNotes={...payment.monthNotes};
 if(note.trim())monthNotes[month]=note;else delete monthNotes[month];
 return {...payment,monthNotes};
}
