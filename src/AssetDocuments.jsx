import React,{useEffect,useRef,useState} from 'react';
import {Upload,Trash2,FileText,Download} from 'lucide-react';
import {allFiles,putFile,removeFile,createAttachment} from './attachments.js';
function DocumentLink({file}) {
 const [url,setUrl]=useState('');
 useEffect(()=>{const next=URL.createObjectURL(file.blob);setUrl(next);return()=>URL.revokeObjectURL(next);},[file.blob]);
 return <a className="file-name" href={url||undefined} download={file.name}><strong>{file.name}</strong><small>{Math.ceil(file.size/1024)} kB · Stiahnuť</small></a>;
}
export default function AssetDocuments({assetId,busy,setBusy}) {
 const [files,setFiles]=useState([]),[error,setError]=useState(''),[loading,setLoading]=useState(true);const input=useRef();
 const refresh=async()=>setFiles((await allFiles()).filter(f=>f.propertyId===assetId&&f.kind==='document'));
 useEffect(()=>{let live=true;allFiles().then(all=>{if(live)setFiles(all.filter(f=>f.propertyId===assetId&&f.kind==='document'));}).catch(e=>{if(live)setError(e.message);}).finally(()=>{if(live)setLoading(false);});return()=>{live=false;};},[assetId]);
 const upload=async e=>{const selected=Array.from(e.target.files);e.target.value='';if(!selected.length)return;setBusy(true);setError('');try{for(const file of selected)await putFile(await createAttachment(file,assetId,'document'));await refresh();}catch(e){setError(e.message);await refresh().catch(()=>{});}finally{setBusy(false);}};
 const erase=async file=>{if(!window.confirm(`Odstrániť dokument „${file.name}“?`))return;setBusy(true);setError('');try{await removeFile(file.id);await refresh();}catch(e){setError(e.message);}finally{setBusy(false);}};
 return <section><div className="section-heading"><h2>Dokumenty</h2><button className="secondary" disabled={busy||loading} onClick={()=>input.current.click()}><Upload size={16}/>Pridať dokument</button><input ref={input} type="file" hidden multiple accept=".pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp" onChange={upload}/></div><p className="form-hint">Poistenie, technický preukaz alebo faktúry. Najviac 20 MB na súbor.</p>{error&&<p className="warning" role="alert">{error}</p>}{files.map(file=><div className="document-item" key={file.id}><FileText size={22}/><DocumentLink file={file}/><Download size={16}/><button className="icon-btn danger" disabled={busy} aria-label={`Odstrániť ${file.name}`} onClick={()=>erase(file)}><Trash2 size={17}/></button></div>)}{!files.length&&<p className="empty compact">{loading?'Načítavam dokumenty…':'Zatiaľ bez dokumentov.'}</p>}</section>;
}
