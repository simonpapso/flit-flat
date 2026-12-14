import React,{useEffect,useRef,useState} from 'react';
import {Camera,Trash2} from 'lucide-react';
import {createAttachment,putFile,removeFile} from './attachments.js';
export const vehiclePhoto=(files,id)=>files.filter(f=>f.propertyId===id&&f.kind==='photo').sort((a,b)=>(a.createdAt||'').localeCompare(b.createdAt||'')).at(-1);
export function VehicleImage({file,name,...props}) {
 const [url,setUrl]=useState('');
 useEffect(()=>{if(!file?.blob){setUrl('');return;}const next=URL.createObjectURL(file.blob);setUrl(next);return()=>URL.revokeObjectURL(next);},[file?.blob]);
 return url?<img {...props} src={url} alt={`Fotografia auta ${name}`}/>:null;
}
export default function VehiclePhoto({asset,files,busy,setBusy,onRefresh}) {
 const input=useRef(),[error,setError]=useState('');const photo=vehiclePhoto(files,asset.id);
 const upload=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;setBusy(true);setError('');try{const next=await createAttachment(file,asset.id,'photo');await putFile(next);for(const old of files.filter(f=>f.propertyId===asset.id&&f.kind==='photo'))await removeFile(old.id);await onRefresh();}catch(e){setError(e.message);await onRefresh().catch(()=>{});}finally{setBusy(false);}};
 const erase=async()=>{if(!window.confirm('Odstrániť fotografiu auta?'))return;setBusy(true);setError('');try{for(const old of files.filter(f=>f.propertyId===asset.id&&f.kind==='photo'))await removeFile(old.id);await onRefresh();}catch(e){setError(e.message);await onRefresh().catch(()=>{});}finally{setBusy(false);}};
 return <section className="vehicle-photo"><VehicleImage file={photo} name={asset.name}/><div className="vehicle-photo-actions"><button className="secondary" disabled={busy} onClick={()=>input.current.click()}><Camera size={16}/>{photo?'Zmeniť fotku':'Nahrať fotku auta'}</button>{photo&&<button className="icon-btn danger" disabled={busy} aria-label="Odstrániť fotku auta" onClick={erase}><Trash2 size={17}/></button>}<input type="file" ref={input} hidden accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={upload}/><small>JPG, PNG alebo WebP · najviac 20 MB</small></div>{error&&<p className="warning" role="alert">{error}</p>}</section>;
}
