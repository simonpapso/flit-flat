import React, { useEffect, useRef, useState } from 'react';
import { Upload, FileText, Image, Trash2, Download, ArrowLeft, Pencil, Zap, Users, Building2 } from 'lucide-react';
import { allFiles, putFile, removeFile, createAttachment, fileKind } from './attachments.js';
import { getCloudBackend } from './cloud-runtime.js';
import { rentForMonth } from './rent-history.js';
import { money, monthKey } from './data.js';
import ManagementServices from './ManagementServices.jsx';
import {tenantsOf} from './tenants.js';
import TenantSummary from './TenantSummary.jsx';
const sizeLabel = n => n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} kB`;
function useBlobUrl(blob) {
  const [url,setUrl]=useState('');
  useEffect(()=>{if(!blob){setUrl('');return;} const u=URL.createObjectURL(blob);setUrl(u);return()=>URL.revokeObjectURL(u);},[blob]);
  return url;
}
function Picture({file,...props}) { const url=useBlobUrl(file?.blob);return url ? <img src={url} {...props}/> : null; }
function FilePreview({file,back}) {
  const url=useBlobUrl(file.blob);
  return <div className="file-preview"><button className="text-btn" onClick={back}><ArrowLeft size={16}/>Späť na súbory</button><h3>{file.name}</h3>{fileKind(file.name)==='image' ? <img src={url} alt={file.name}/> : fileKind(file.name)==='pdf' ? (url && <iframe title={file.name} src={url}/>) : <p>Náhľad tohto formátu nie je dostupný. Stiahnite súbor a otvorte ho v príslušnej aplikácii.</p>}<a className="secondary download-link" href={url} download={file.name}><Download size={16}/>Stiahnuť súbor</a>{fileKind(file.name)==='pdf' && <a href={url} target="_blank" rel="noreferrer" className="text-btn">Otvoriť PDF v novej karte</a>}</div>;
}
export default function PropertyDetail({property,onSave,onBack,onEdit,tab,onTabChange,guardRef,onDelete,energyContent}) {
  const input=useRef();
  const [files,setFiles]=useState([]);const [ready,setReady]=useState(false);const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [preview,setPreview]=useState(null);
  useEffect(()=>{
    let live = true;
    allFiles().then(f=>{if(live){setFiles(f.filter(x=>x.propertyId===property.id));setReady(true);}}).catch(()=>{if(live)setError('Súbory sa nepodarilo načítať. Skúste obnoviť stránku.');});
    return()=>{live=false;};
  },[property.id]);
  useEffect(()=>{setPreview(null);},[tab]);
  useEffect(()=>{
    guardRef.current = () => !busy;
    const beforeUnload = e => { if(busy){e.preventDefault();e.returnValue='';} };
    window.addEventListener('beforeunload',beforeUnload);
    return()=>{guardRef.current=()=>true;window.removeEventListener('beforeunload',beforeUnload);};
  },[busy,guardRef]);
  const refresh=async()=>setFiles((await allFiles()).filter(f=>f.propertyId===property.id));
  const upload=async e=>{
    const list=Array.from(e.target.files);e.target.value='';if(!list.length)return;
    setBusy(true);setError('');
    try { for(const file of list){const item=await createAttachment(file,property.id,tab==='photos'?'photo':'document');await putFile(item);} await refresh(); }
    catch(e){setError(e.message || 'Súbor sa nepodarilo uložiť. Skontrolujte voľné miesto.');await refresh().catch(()=>{});}
    finally{setBusy(false);}
  };
  const erase=async file=>{if(!window.confirm(`Odstrániť súbor „${file.name}“?`))return;setBusy(true);try{await removeFile(file.id);await refresh();}catch(e){setError(e.message || 'Odstránenie zlyhalo.');}finally{setBusy(false);}};
  const savePreview=async cardPreview=>{setBusy(true);setError('');try{if(!await onSave({...property,cardPreview}))setError('Náhľad sa nepodarilo uložiť.');}catch(e){setError(e.message || 'Náhľad sa nepodarilo uložiť.');}finally{setBusy(false);}};
  return <section className="property-detail detail-page" aria-label={`Detail bytu ${property.name}`}>
    <button className="text-btn detail-back" onClick={onBack} disabled={busy}><ArrowLeft size={16}/>Späť na nehnuteľnosti</button>
    <div className="detail-page-heading"><div><div className="eyebrow">VAŠA NEHNUTEĽNOSŤ</div><h1>{property.name}</h1><p className="detail-subtitle">{property.address || 'Adresa zatiaľ nie je vyplnená'}</p></div><button className="secondary" onClick={onEdit} disabled={busy}><Pencil size={16}/>Upraviť údaje bytu</button><button className="secondary danger" onClick={onDelete} disabled={busy}><Trash2 size={16}/>Odstrániť nehnuteľnosť</button></div>
    <div className="detail-summary"><div><small>NÁJOMCOVIA</small><strong>{property.tenant || 'Nepriradený'}</strong></div><div><small>NÁJOMNÉ / MESIAC</small><strong>{money(rentForMonth(property,monthKey(new Date())))}</strong></div><div><small>CENA NEHNUTEĽNOSTI</small><strong>{property.price != null ? money(property.price) : 'Nevyplnená'}</strong></div><div><small>DISPOZÍCIA</small><strong>{property.type || 'Byt'}{property.area && ` · ${property.area} m²`}</strong></div></div>
    <nav className="detail-tabs" aria-label="Sekcie bytu">{[['energy','Energie a platby',Zap,'energy'],['tenants','Nájomcovia',Users,'tenants'],['services','Správcovské služby',Building2,'services'],['documents','Dokumenty',FileText,'document'],['photos','Fotografie',Image,'photo']].map(([key,label,Icon,kind])=><button className={tab===key?'secondary active':'secondary'} key={key} aria-current={tab===key?'page':undefined} onClick={()=>onTabChange(key)}><Icon size={18}/>{label}{key!=='energy' && <span className="detail-tab-count">{key==='tenants'?tenantsOf(property).length:key==='services'?(property.managementServices || []).length:files.filter(f=>f.kind===kind).length}</span>}</button>)}</nav>
    {tab==='tenants' ? <div className="detail-page-body"><div className="detail-toolbar"><h2>Nájomcovia bytu</h2><button className="secondary" onClick={onEdit} disabled={busy}><Pencil size={16}/>Upraviť nájomcov</button></div><TenantSummary property={property}/></div> : tab==='services' ? <div className="detail-page-body"><ManagementServices property={property} onEdit={onEdit} busy={busy}/></div> : tab==='energy' ? energyContent : <div className="detail-page-body">
    <p className="detail-local">{getCloudBackend() ? 'Súbory sú v súkromnom cloudovom úložisku vášho účtu. Na inom zariadení sa prihláste rovnakým účtom.' : 'Súbory sú iba v tomto zariadení.'} Kompletnú zálohu vrátane súborov stiahnete v Nastaveniach.</p>
    {error && <div className="warning" role="alert">{error}</div>}
    {preview ? <FilePreview file={preview} back={()=>setPreview(null)}/> : <>
      {tab==='photos' && <div className="preview-settings"><label>Náhľad karty nehnuteľnosti<select aria-label="Náhľad karty nehnuteľnosti" disabled={busy || !ready} value={property.cardPreview==='floorplan'?'illustration':property.cardPreview || 'illustration'} onChange={e=>savePreview(e.target.value)}><option value="illustration">Pôvodná ilustrácia</option>{files.filter(f=>f.kind==='photo').map(f=><option key={f.id} value={`photo:${f.id}`}>Fotka: {f.name}</option>)}{property.cardPreview?.startsWith('photo:') && !files.some(f=>property.cardPreview===`photo:${f.id}`) && <option value={property.cardPreview}>Fotka (nedostupná)</option>}</select></label><p className="form-hint">Výber sa uloží automaticky. Pri chýbajúcom obrázku sa zobrazí pôvodná ilustrácia.</p></div>}
      <div className="detail-toolbar"><h3>{tab==='documents'?'Zmluvy a dokumenty':'Fotogaléria'}</h3><button className="primary" disabled={busy || !ready} onClick={()=>input.current.click()}><Upload size={16}/>{busy?'Ukladám…':tab==='photos'?'Pridať fotky':'Pridať dokumenty'}</button><input ref={input} type="file" hidden multiple accept={tab==='documents'?'.pdf,.doc,.docx,.xls,.xlsx,.txt,.jpg,.jpeg,.png,.webp':'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'} onChange={upload}/></div>
      <p className="form-hint">{tab==='documents'?'PDF a obrázky otvoríte priamo tu. Word a Excel si môžete stiahnuť.':'Podporované sú JPG, PNG a WebP. Fotky HEIC z iPhonu najprv exportujte ako JPG.'} Najviac 20 MB na súbor.</p>
      {tab==='documents' && <div className="document-list">{files.filter(f=>f.kind==='document').map(file=><div className="document-item" key={file.id}><FileText size={22}/><button className="file-name" onClick={()=>setPreview(file)}><strong>{file.name}</strong><small>{sizeLabel(file.size)} · {new Date(file.createdAt).toLocaleDateString('sk-SK')}</small></button><button className="secondary" onClick={()=>setPreview(file)}>Otvoriť</button><button className="icon-btn danger" disabled={busy} aria-label={`Odstrániť ${file.name}`} onClick={()=>erase(file)}><Trash2 size={17}/></button></div>)}{ready&&!files.some(f=>f.kind==='document')&&<div className="empty compact"><FileText size={30}/><p>Uložte si sem zmluvu, odovzdávací protokol alebo vyúčtovanie.</p></div>}</div>}
      {tab==='photos' && <div className="photo-grid">{files.filter(f=>f.kind==='photo').map(file=><article key={file.id}><button className="photo-open" onClick={()=>setPreview(file)}><Picture file={file} alt={file.name} loading="lazy" decoding="async"/></button><div><button className="file-name" onClick={()=>setPreview(file)}>{file.name}</button><button className="icon-btn danger" disabled={busy} aria-label={`Odstrániť ${file.name}`} onClick={()=>erase(file)}><Trash2 size={16}/></button></div></article>)}{ready&&!files.some(f=>f.kind==='photo')&&<div className="empty compact"><Image size={30}/><p>Pridajte fotografie miestností a stavu vybavenia.</p></div>}</div>}
    </>}
    </div>
  }</section>;
}
