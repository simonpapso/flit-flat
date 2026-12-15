import {rentForMonth,withRentChange,rentVisibleInMonth} from './rent-history.js';
import RentFields from './RentFields.jsx';
import {withSettlement,settlementTypes,settlementForMonth} from './settlements.js';
import {MonthlySettlementRows,SettlementDialog} from './SettlementViews.jsx';
import MonthlyRentRow from './MonthlyRentRow.jsx';
import YearPayments from './YearPayments.jsx';
import {withMonthNote} from './payment-month-notes.js';
import {paymentForMonth,withPaymentChange} from './payment-history.js';
import PaymentNote from './PaymentNote.jsx';
import {defaultPaymentProperty} from './payment-selection.js';
import AssetOverview from './AssetOverview.jsx';
import Vehicles from './Vehicles.jsx';
import {homesOf,vehiclesOf} from './vehicles.js';
import { ManagementServicesFields } from './ManagementServices.jsx';
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { House, LayoutDashboard, Building2, Wallet, Users, Settings, Plus, ChevronLeft, ChevronRight, ArrowUpRight, Check, X, ArrowDownToLine, Upload, Leaf, ArrowRight, CircleHelp, Pencil, Trash2, Zap, Flame, Droplets, Wifi, ShieldCheck, Layers, Circle, Search, Menu, Wrench, ShoppingBag, Car } from 'lucide-react';
import { categories, money, monthKey, dueDate, status, emptyData, demoData, demoProperties, withoutDemo, validData, frequencies, frequencyOf, monthlyAmount, isDueInMonth, paymentDueForHome, toggleRentReceived, withTrackingStart } from './data.js';
import '@fontsource/dm-sans/latin-ext-400.css';
import '@fontsource/dm-sans/latin-ext-500.css';
import '@fontsource/dm-sans/latin-ext-600.css';
import '@fontsource/dm-sans/latin-ext-700.css';
import '@fontsource/manrope/latin-ext-500.css';
import '@fontsource/manrope/latin-ext-700.css';
import '@fontsource/manrope/latin-ext-800.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/manrope/latin-500.css';
import '@fontsource/manrope/latin-700.css';
import '@fontsource/manrope/latin-800.css';
import { storage, DATA_KEY, isNative, exportBackup, restoreBackupData } from './storage.js';
import PropertyDetail from './PropertyDetail.jsx';
import TenantFields from './TenantFields.jsx';
import TenantSummary from './TenantSummary.jsx';
import {tenantsOf,withTenants} from './tenants.js';
import PropertyPreview from './PropertyPreview.jsx';
import RentPayments from './RentPayments.jsx';
import { allFiles } from './attachments.js';
import CloudGate from './CloudGate.jsx';
import { getCloudBackend } from './cloud-runtime.js';
import { parseBackup } from './backup.js';
import './style.css';

const icons = { Elektrina: Zap, Plyn: Flame, Voda: Droplets, Internet: Wifi, Poistenie: ShieldCheck, 'Spoločné priestory': Layers, Iné: Circle, 'Údržba': Wrench, 'Oprava': Wrench, 'Nové spotrebiče': ShoppingBag };
const names = { overview: 'Majetok', vehicles: 'Autá', properties: 'Nehnuteľnosti', payments: 'Platby a energie', tenants: 'Nájomníci', settings: 'Nastavenia' };
const today = new Date();
function readRoute() {
  const hash = window.location.hash.slice(1);
  const vehicle = hash.match(/^vehicle\/([^/]+)\/(overview|costs|documents)$/);
  if(vehicle){try{return {page:'vehicles',id:decodeURIComponent(vehicle[1]),tab:vehicle[2]};}catch{}}
  const match = hash.match(/^property\/([^/]+)\/(energy|documents|photos|layout|tenants|services)$/);
  if (match) {
    try { return { page: 'detail', id: decodeURIComponent(match[1]), tab: match[2]==='layout'?'energy':match[2] }; } catch { /* Invalid link: show overview. */ }
  }
  return { page: Object.hasOwn(names, hash) ? hash : 'overview' };
}
function routeHash(route) { return route.page === 'vehicles' && route.id ? `#vehicle/${encodeURIComponent(route.id)}/${route.tab||'overview'}` : route.page === 'detail' ? `#property/${encodeURIComponent(route.id)}/${route.tab}` : `#${route.page}`; }

function App({ initialData, initialLoadError }) {
  const cloudMode = !!getCloudBackend();
  const [loadError, setLoadError] = useState(initialLoadError);
  const [saving, setSaving] = useState(false);
  const saveLock = useRef(false);
  const [data, setData] = useState(initialData);
  const [route, setRoute] = useState(readRoute);
  const routeRef = useRef(route);
  const detailGuard = useRef(() => true);
  const page = route.page;
  const homes=homesOf(data), vehicles=vehiclesOf(data);
  const demoHomes = demoProperties(data);
  const activeProperty = homes.find(p => p.id === route.id);
  const applyRoute = next => { routeRef.current = next; setRoute(next); setMenu(false); window.scrollTo(0, 0); };
  const canLeave = next => !['detail','vehicles'].includes(routeRef.current.page) || (['detail','vehicles'].includes(next.page) && next.page===routeRef.current.page && next.id === routeRef.current.id) || detailGuard.current();
  const goTo = next => {
    if (!canLeave(next)) return false;
    if (routeHash(next) !== window.location.hash) window.history.pushState(null, '', routeHash(next));
    applyRoute(next); return true;
  };
  useEffect(() => {
    const changed = () => {
      const next = readRoute();
      if (routeHash(next) === routeHash(routeRef.current)) return;
      if (!canLeave(next)) { window.history.pushState(null, '', routeHash(routeRef.current)); return; }
      applyRoute(next);
    };
    window.addEventListener('popstate', changed); window.addEventListener('hashchange', changed);
    return () => { window.removeEventListener('popstate', changed); window.removeEventListener('hashchange', changed); };
  }, []);
  const [previewFiles, setPreviewFiles] = useState([]);
  const [previewError, setPreviewError] = useState('');
  useEffect(() => {
    if (page !== 'properties') return;
    let live = true;
    allFiles().then(files => { if (live) { setPreviewFiles(files); setPreviewError(''); } }).catch(() => { if (live) setPreviewError('Náhľady sa nepodarilo načítať. Skúste obnoviť stránku.'); });
    return () => { live = false; };
  }, [page]);
  const [month, setMonth] = useState(monthKey(today));
  const [paymentView,setPaymentView]=useState('year');
  const [filter, setFilter] = useState(()=>defaultPaymentProperty(homes));
  useEffect(()=>{if(filter!=='all'&&!homes.some(p=>p.id===filter))setFilter(defaultPaymentProperty(homes));},[filter,homes]);
  const [stateFilter, setStateFilter] = useState('all');
  const [modal, setModal] = useState(null);
  const [settlementEdit,setSettlementEdit]=useState(null);
  const openSettlement=(entity,noteMonth)=>setSettlementEdit({id:entity.id,month:noteMonth});
  const [notice, setNotice] = useState('');
  const [menu, setMenu] = useState(false);
  const [saveError, setSaveError] = useState('');
  const file = useRef();
  const update = async (next, importedFiles) => {
    if (!validData(next)) { setSaveError('Údaje nie sú platné. Skontrolujte vyplnené hodnoty; pôvodné údaje zostali zachované.'); return false; }
    next = withTrackingStart(next);
    if (saveLock.current) return false;
    saveLock.current = true;
    setSaving(true);
    try {
      if (importedFiles !== undefined) await restoreBackupData(next, importedFiles);
      else await storage.setItem(DATA_KEY, JSON.stringify(next));
      setData(next); setSaveError(''); setLoadError(false);
      return true;
    } catch (e) {
      setSaveError(cloudMode ? e.message : 'Údaje sa nepodarilo uložiť. Skontrolujte voľné miesto alebo povolenie úložiska zariadenia.');
      return false;
    } finally { saveLock.current = false; setSaving(false); }
  };
  useEffect(() => { if (!notice) return; const t = setTimeout(() => setNotice(''), 4000); return () => clearTimeout(t); }, [notice]);
  const selectedHomes = homes.filter(p => filter === 'all' || p.id === filter);
  const homesById = new Map(selectedHomes.map(p => [p.id, p]));
  const selected = data.payments.filter(p => homesById.has(p.propertyId) &&
    paymentDueForHome(homesById.get(p.propertyId),p,month)).map(p=>paymentForMonth(p,month));
  const total = selected.reduce((s, p) => s + p.amount, 0);
  const paid = selected.filter(p => status(p, month) === 'paid');
  const late = selected.filter(p => status(p, month) === 'late');
  const chargeCount=selected.filter(p=>status(p,month)!=='free').length;
  const paidTotal = paid.reduce((s, p) => s + p.amount, 0);
  const remaining = total - paidTotal;
  const currentDate = new Date(`${month}-01T12:00:00`);
  const monthLabel = currentDate.toLocaleDateString('sk-SK', { month: 'long', year: 'numeric' });
  const moveMonth = delta => { const d = new Date(currentDate); d.setMonth(d.getMonth() + delta); setMonth(monthKey(d)); };
  const toggleRentMonth=(property,noteMonth)=>update({...data,properties:data.properties.map(p=>p.id===property.id?toggleRentReceived(p,noteMonth):p)});
  const savePaymentNote=(id,noteMonth,note)=>update({...data,payments:data.payments.map(p=>p.id===id?withMonthNote(p,noteMonth,note):p)});
  const togglePaymentMonth=(payment,noteMonth)=>update({...data,payments:data.payments.map(p=>p.id===payment.id?{...p,paidMonths:p.paidMonths.includes(noteMonth)?p.paidMonths.filter(m=>m!==noteMonth):[...p.paidMonths,noteMonth]}:p)});
  const toggle = payment => update({ ...data, payments: data.payments.map(p => p.id === payment.id ? { ...p, paidMonths: p.paidMonths.includes(month) ? p.paidMonths.filter(m => m !== month) : [...p.paidMonths, month] } : p) });
  const navigate = p => { if (goTo({ page: p })) { setFilter(p==='payments'?defaultPaymentProperty(homes):'all'); setStateFilter('all'); } };
  const exportData = async () => {
    try { await exportBackup(data, `flit-flat-${monthKey(new Date())}.json`); }
    catch (e) { setNotice(e.message || 'Zálohu sa nepodarilo uložiť alebo bolo zdieľanie zrušené.'); }
  };
  const importData = async event => {
    const f = event.target.files[0]; if (!f) return;
    try { const backup = await parseBackup(f); setModal({ kind: 'import', data: backup.data, files: backup.files }); }
    catch (e) { setNotice(e.message || 'Súbor nie je platná záloha Flit Flat.'); } event.target.value = '';
  };
  const saveForm = async event => {
    event.preventDefault(); const form = Object.fromEntries(new FormData(event.currentTarget));
    let saved;
    if (modal.kind === 'property') {
      const tenants = JSON.parse(form.tenantsJson || '[]'); delete form.tenantsJson;
      const managementServices = JSON.parse(form.managementServicesJson || '[]').map(service=>({...service,name:service.name.trim(),description:service.description.trim(),url:(service.url || '').trim()})); delete form.managementServicesJson;
      const { rent, rentFrom, ...details } = form;
      const base = modal.item ? withRentChange(modal.item, rentFrom, Number(rent)) : { rent: Number(rent) };
      const item = withTenants({ ...base, ...details, managementServices, price: form.price === '' ? null : Number(form.price), id: modal.item?.id || crypto.randomUUID() }, tenants);
      saved = await update({ ...data, properties: modal.item ? data.properties.map(p => p.id === item.id ? item : p) : [...data.properties, item] });
    } else {
      const {effectiveFrom,...fields}=form;
      const changes = { ...fields, amount: Number(form.amount), day: Number(form.day), anchorMonth: Number(form.anchorMonth || 1), id: modal.item?.id || crypto.randomUUID(), paidMonths: modal.item?.paidMonths || [] };
      const original=data.payments.find(p=>p.id===modal.item?.id);
      const item=original?withPaymentChange(original,changes,effectiveFrom):changes;
      saved = await update({ ...data, payments: modal.item ? data.payments.map(p => p.id === item.id ? item : p) : [...data.payments, item] });
    }
    if (saved) setModal(null);
  };
  const paymentRows = selected.filter(p => stateFilter === 'all' || status(p, month) === stateFilter).sort((a,b) => a.day - b.day);
  const monthlyRentProperties=selectedHomes.filter(p=>rentVisibleInMonth(p,month)&&(stateFilter==='all'||stateFilter==='paid'&&(p.rentReceivedMonths||[]).includes(month)||stateFilter==='pending'&&!(p.rentReceivedMonths||[]).includes(month)));
  const settlementRows=selectedHomes.flatMap(entity=>{
    const entry=settlementForMonth(entity,month);
    return settlementTypes.filter(([type])=>stateFilter==='all' || (entry[type]>0 &&
      (stateFilter==='paid' && entry[type+'Done']===true || stateFilter==='pending' && entry[type+'Done']===false)))
      .map(([type,label])=>({entity,entry,type,label}));
  });
  const monthlyCount=monthlyRentProperties.length+paymentRows.length+settlementRows.length;
  const showPayments = page === 'payments';
  return <div className={isNative ? "app native-app" : "app"} aria-busy={saving}>
    <aside className={menu ? 'sidebar open' : 'sidebar'}>
      <a className="brand" href="#" onClick={e => { e.preventDefault(); navigate('overview'); }}><span className="brand-icon"><House size={24}/></span>Majetok<span className="brand-dot">.</span></a>
      <div className="workspace"><span className="avatar">M</span><div>Môj majetok<small>Osobný priestor</small></div><span className="workspace-dot"/></div>
      <div className="nav-label">SPRÁVA MAJETKU</div>
      <nav>{[["overview", LayoutDashboard], ["properties", Building2], ["vehicles", Car], ["payments", Wallet]].map(([id, Icon]) => <button className={page === id || (page === 'detail' && id === 'properties') ? 'nav-item active' : 'nav-item'} key={id} onClick={() => navigate(id)}><Icon size={19}/>{names[id]}{id === 'properties' && <span className="nav-count">{homes.length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><button className={page === 'settings' ? 'nav-item active' : 'nav-item'} onClick={() => navigate('settings')}><Settings size={19}/>Nastavenia</button><div className="local-label"><span/>{cloudMode ? 'Údaje uložené v súkromnom cloude' : 'Údaje uložené vo vašom zariadení'}</div></div>
    </aside>
    {menu && <button className="scrim" aria-label="Zavrieť menu" onClick={() => setMenu(false)}/>}
    <main>
      <header className="topbar"><div><button className="mobile-menu icon-btn" aria-label="Menu" onClick={() => setMenu(!menu)}><Menu size={20}/></button><span>Môj majetok</span><ChevronRight size={14}/><strong>{page === 'detail' ? (activeProperty?.name || 'Detail nehnuteľnosti') : names[page]}</strong></div><div className="top-right"><span className="today">{today.toLocaleDateString('sk-SK', { day: 'numeric', month: 'long', year: 'numeric' })}</span><button className="help icon-btn" aria-label="Ako funguje aplikácia" onClick={() => setModal({ kind: 'help' })}><CircleHelp size={19}/></button><span className="avatar small">M</span></div></header>
      <div className="content">
        {demoHomes.length > 0 && <div className="demo-banner" role="status"><div><strong>Pozeráte si ukážkové nehnuteľnosti</strong><p>Ukážku môžete odstrániť a začať so svojimi bytmi.</p></div><button className="secondary" onClick={() => setModal({kind:'delete-demo'})}>Ukončiť ukážku</button></div>}
        {(loadError || saveError) && <div className="warning">{saveError || 'Uložené údaje sa nepodarilo načítať. Pred ďalšími zmenami skúste obnoviť stránku alebo importujte zálohu.'}</div>}
        {page !== 'detail' && !(page==='vehicles'&&route.id) && <div className="page-heading"><div><h1>{names[page]}</h1><p>{({overview:'Nehnuteľnosti a autá. Všetko dôležité na jednom mieste.',properties:'Vaše nehnuteľnosti a všetko, čo k nim patrí.',payments:'Platby a nájomné vašich nehnuteľností.',vehicles:'Prehľad vozidiel, nákladov a termínov.',settings:'Účet, súkromie a zálohovanie.'})[page]}</p></div>{page==='properties'&&<button className="primary" onClick={()=>setModal({kind:'property'})}><Plus size={18}/>Pridať nehnuteľnosť</button>}</div>}
        {page==='overview'&&<AssetOverview homes={homes} vehicles={vehicles} onProperties={()=>navigate('properties')} onVehicles={()=>navigate('vehicles')} onAddProperty={()=>setModal({kind:'property'})} onAddVehicle={()=>goTo({page:'vehicles',add:true})} onOpenProperty={id=>goTo({page:'detail',id,tab:'energy'})} onOpenVehicle={id=>goTo({page:'vehicles',id,tab:'overview'})}/>}
        {page==='vehicles'&&<Vehicles vehicles={vehicles} route={route} onNavigate={goTo} guardRef={detailGuard} saving={saving} error={saveError} onSave={asset=>update({...data,properties:data.properties.some(a=>a.id===asset.id)?data.properties.map(a=>a.id===asset.id?asset:a):[...data.properties,asset]})} onDelete={id=>update({...data,properties:data.properties.filter(a=>a.id!==id),payments:data.payments.filter(p=>p.propertyId!==id)})}/>}
        {page === 'properties' && <section className="property-section">{previewError && <p role="status" className="form-hint">{previewError}</p>}<div className="section-heading"><h2>Vaše nehnuteľnosti <span className="count">{homes.length}</span></h2>{page === 'overview' && <button className="text-btn" onClick={() => navigate('properties')}>Všetky nehnuteľnosti<ArrowRight size={16}/></button>}</div>
          {homes.length ? <div className="property-grid">{homes.map((p, index) => { return <article className="property-card" key={p.id} onClick={e => { if (!e.target.closest('button,a,input,select,label,summary,details')) goTo({page:'detail',id:p.id,tab:'energy'}); }}><a className="property-card-open" href={`#property/${encodeURIComponent(p.id)}/energy`} onClick={e => {e.preventDefault();goTo({page:'detail',id:p.id,tab:'energy'});}} aria-label={`Otvoriť ${p.name}`}/><PropertyPreview property={p} files={previewFiles} index={index}/><div className="property-info"><div className="property-title"><h3>{p.name}</h3><button className="icon-btn" aria-label={`Upraviť ${p.name}`} onClick={() => setModal({ kind: 'property', item: p })}><Pencil size={15}/></button></div><p>{p.address || 'Adresa zatiaľ nie je vyplnená'}</p><div className="property-meta">{p.price != null && <span className="property-price">Cena nehnuteľnosti: {money(p.price)}</span>}{p.type || 'Byt'}{p.area && ` · ${p.area} m²`}</div><div className="property-footer"><div className="tenant-inline"><span className="tenant-avatar">{p.tenant ? p.tenant.split(' ').map(x => x[0]).slice(0, 2).join('') : '—'}</span><div><small>NÁJOMCOVIA</small><strong>{p.tenant || 'Zatiaľ nepriradený'}</strong></div></div><div className="rent"><strong>{money(rentForMonth(p,monthKey(today)))}</strong><small>/ mesiac</small></div></div><div className="property-actions"><button className="text-btn" onClick={() => { navigate('payments'); setFilter(p.id); }}>Zobraziť platby<ArrowRight size={14}/></button><button className="icon-btn danger" aria-label={`Odstrániť ${p.name}`} onClick={() => setModal({ kind: 'delete-property', item: p })}><Trash2 size={16}/></button></div></div></article>; })}</div> : <div className="empty"><Building2 size={32}/><h3>Začnime vaším prvým bytom</h3><p>Pridajte adresu, nájomníka a výšku nájmu. Ďalší byt pridáte kedykoľvek.</p><button className="primary" onClick={() => setModal({ kind: 'property' })}><Plus size={16}/>Pridať prvý byt</button><button className="text-btn" onClick={() => setModal({ kind: 'demo' })}>Najprv si pozrieť ukážku<ArrowRight size={15}/></button></div>}
        </section>}
        {showPayments && <RentPayments selectionOnly={paymentView==='year'} properties={homes} selectedId={filter} onSelect={id=>{setFilter(id);setStateFilter('all');}} month={month} />}
        {showPayments&&<div className="payment-view-toggle" aria-label="Obdobie prehľadu">{[['year','Celý rok'],['month','Jeden mesiac']].map(([value,label])=><button key={value} aria-pressed={paymentView===value} className={paymentView===value?'selected':''} onClick={()=>{setPaymentView(value);setStateFilter('all');}}>{label}</button>)}</div>}
        {showPayments&&paymentView==='year'&&<YearPayments properties={selectedHomes} payments={data.payments} year={Number(month.slice(0,4))} onYearChange={year=>setMonth(`${year}-${month.slice(5)}`)} onToggle={togglePaymentMonth} onToggleRent={toggleRentMonth} onEditSettlement={openSettlement} onMonthOpen={next=>{setStateFilter('all');setMonth(next);setPaymentView('month');}} onAdd={()=>setModal({kind:'payment'})} saving={saving}/>}
        {showPayments && paymentView==='month' && <section className="payments-section"><div className="section-heading"><div><h2>Mesačné platby</h2></div><div className="month-picker"><button className="icon-btn" aria-label="Predchádzajúci mesiac" onClick={() => moveMonth(-1)}><ChevronLeft size={17}/></button><span>{monthLabel}</span><button className="icon-btn" aria-label="Nasledujúci mesiac" onClick={() => moveMonth(1)}><ChevronRight size={17}/></button></div></div>
          <div className="payment-panel"><div className="payment-summary"><span className="summary-check">{paid.length===chargeCount?<Check size={20}/>:<Wallet size={20}/>}</span><div><strong>Uhradené platby za energie · {paid.length} z {chargeCount}</strong><small>{late.length ? `${late.length} po splatnosti · zostáva ${money(remaining)}` : remaining ? `Zostáva uhradiť ${money(remaining)}` : selected.length ? 'Za energie už netreba nič uhradiť.' : 'V tomto mesiaci nie sú žiadne splatné platby.'}</small></div><div className="progress-group"><span>{money(paidTotal)} <small>z {money(total)}</small></span><div className="progress"><i style={{ width: `${total ? paidTotal / total * 100 : 0}%` }}/></div></div></div>
          <div className="table-tools"><div className="tabs">{[['all', 'Všetky'], ['pending', 'Čakajúce'], ['late', 'Po splatnosti'], ['paid', 'Uhradené']].map(([s, title]) => <button key={s} onClick={() => setStateFilter(s)} className={stateFilter === s ? 'tab selected' : 'tab'}>{title}</button>)}</div><div className="table-actions"><button className="text-btn" onClick={() => setModal({ kind: 'schedules' })}>Všetky predpisy</button><button className="secondary" disabled={!homes.length} onClick={() => setModal({ kind: 'payment' })}><Plus size={16}/>Pridať platbu</button></div></div>
          <div className="table-scroll"><table><thead><tr><th>PLATBA / DODÁVATEĽ</th><th>OZNÁMENIE</th><th>SPLATNOSŤ</th><th>SUMA</th><th>STAV</th><th aria-label="Akcie"/></tr></thead><tbody>{monthlyRentProperties.map(p=><MonthlyRentRow key={`rent-${p.id}`} property={p} month={month} saving={saving} onToggle={toggleRentMonth}/>)}{paymentRows.map(p => { const Icon = icons[p.category] || Circle; const s = status(p, month); return <tr key={p.id}><td><div className="payment-name"><span className={`category-icon cat-${categories.indexOf(p.category)}`}><Icon size={18}/></span><div><strong>{p.category}</strong><small>{p.supplier || 'Bez dodávateľa'} · {frequencies[frequencyOf(p)].label}</small></div></div></td><td className="payment-announcement"><PaymentNote key={p.id+month} payment={p} month={month} onSave={note=>savePaymentNote(p.id,month,note)} saving={saving}/></td><td>{dueDate(month, p.day).toLocaleDateString('sk-SK')}</td><td className="amount">{money(p.amount)}</td><td><button title={s === 'paid' ? 'Kliknutím zrušíte označenie úhrady' : 'Kliknutím označíte ako uhradené'} onClick={() => toggle(p)} className={`status ${s}`}>{s === 'paid' ? <Check size={13}/> : <span/>}{s === 'paid' ? 'Uhradené' : s === 'free' ? 'Bez poplatku' : s === 'late' ? 'Po splatnosti' : 'Čaká na úhradu'}</button></td><td><button className="icon-btn" aria-label={`Upraviť platbu ${p.category}`} onClick={() => setModal({ kind: 'payment', item: p })}><Pencil size={15}/></button></td></tr>; })}<MonthlySettlementRows rows={settlementRows} month={month} onEdit={openSettlement} saving={saving}/></tbody></table></div>
          {!monthlyCount && <div className="empty compact"><Wallet size={27}/><h3>{selected.length ? 'Žiadne platby v tomto filtri' : 'Žiadne splatné platby'}</h3><p>{homes.length ? 'Pridajte elektrinu, vodu, internet či ďalšie pravidelné náklady.' : 'Najprv pridajte nehnuteľnosť, ku ktorej priradíte platby.'}</p></div>}
          <div className="table-foot"><span><ShieldCheck size={14}/>Úhrady označujete ručne. Aplikácia nie je prepojená s bankou.</span><span>{monthlyCount} položiek</span></div></div></section>}
        {page === 'tenants' && <div className="tenant-grid">{homes.filter(p=>tenantsOf(p).length).map(p=><article className="tenant-card" key={p.id}><h2>{p.name}</h2><TenantSummary property={p}/><p>Nájomné za byt: {money(rentForMonth(p,monthKey(today)))} / mesiac</p><button className="secondary" onClick={()=>setModal({kind:'property',item:p})}><Pencil size={15}/>Upraviť nájomcov</button></article>)}{!homes.some(p=>tenantsOf(p).length)&&<div className="empty"><Users size={32}/><h3>Zatiaľ tu nie sú nájomcovia</h3><button className="secondary" onClick={()=>navigate('properties')}>Prejsť na nehnuteľnosti</button></div>}</div>}
        {page === 'settings' && <div className="settings-panel"><div className="settings-icon"><ShieldCheck size={28}/></div><h2>Vaše dáta, váš pokoj.</h2><p>{cloudMode ? 'Údaje a súbory sa ukladajú do súkromného cloudu pod vaším účtom. Na ostatných zariadeniach sa prihláste rovnakým účtom a použite Načítať aktuálne údaje.' : isNative ? 'Údaje sa ukladajú v úložisku tejto aplikácie na vašom iPhone.' : 'Údaje sa ukladajú len v tomto prehliadači.'} {!cloudMode && 'Neodosielajú sa na server a automaticky sa nesynchronizujú medzi zariadeniami.'} {!cloudMode && (isNative ? 'Odinštalovaním aplikácie sa odstránia aj jej údaje. Predtým si vytvorte zálohu.' : 'Vymazaním údajov prehliadača sa odstránia aj záznamy aplikácie.')}</p><h3>Zálohovanie</h3><p>Kompletná ZIP záloha obsahuje údaje, dokumenty a fotky. Limit zálohy je 150 MB. Obsahuje osobné údaje, preto ju uložte na bezpečné miesto. Staršie JSON zálohy možno naďalej importovať. {cloudMode ? 'Zmeny sa ukladajú do cloudu po každom uložení. Na druhom zariadení načítajte aktuálne údaje. Zálohu si aj tak pravidelne uchovávajte.' : 'Súbory sa nesynchronizujú medzi zariadeniami.'}</p><div className="settings-actions"><button className="primary" onClick={exportData}><ArrowDownToLine size={17}/>Stiahnuť zálohu</button><button className="secondary" onClick={() => file.current.click()}><Upload size={17}/>Obnoviť zo zálohy</button><input type="file" accept="application/zip,application/json,.zip,.json" hidden ref={file} onChange={importData}/></div><div className="settings-divider"/><details className="asset-details"><summary>Ako fungujú platby</summary><p>Platby môžu byť jednorazové alebo sa opakovať mesačne, kvartálne či ročne. V prehľade vidíte len platby splatné vo vybranom mesiaci. Stav úhrady je samostatný pre každý mesiac. Úprava sumy alebo splatnosti platí od zvoleného mesiaca. Zmeny súm a splatnosti sa ukladajú s mesiacom platnosti. Prijaté nájomné označíte v riadku Nájomné v mesačnej alebo ročnej tabuľke na karte Platby a energie; opätovným kliknutím označenie zrušíte.</p><p>Plánovaný mesačný zisk je nájomné mínus všetky zadané náklady daného bytu. Kvartálne náklady sa delia tromi a ročné dvanástimi. Stav úhrady zisk nemení. Jednorazové náklady uvidíte v grafoch v konkrétnom mesiaci; do tohto pravidelného mesačného priemeru nevstupujú. Nejde o skutočný zostatok na účte ani zisk po daniach; nezadané náklady sa nezapočítajú.</p></details>{!homes.length && <button className="text-btn" onClick={() => setModal({ kind: 'demo' })}>Vyskúšať ukážkové portfólio<ArrowRight size={16}/></button>}</div>}
        {page === 'detail' && (activeProperty ? <PropertyDetail key={activeProperty.id} property={activeProperty} tab={route.tab} onTabChange={tab => goTo({ ...route, tab })} guardRef={detailGuard} onSave={p => update({ ...data, properties: data.properties.map(x => x.id === p.id ? p : x) })} onBack={() => navigate('properties')} onEdit={() => setModal({ kind: 'property', item: activeProperty })} onDelete={() => setModal({kind:'delete-property',item:activeProperty})} energyContent={<YearPayments readOnly properties={[activeProperty]} payments={data.payments} year={Number(month.slice(0,4))} onYearChange={year=>setMonth(`${year}-${month.slice(5)}`)}/>}/> : <div className="empty"><Building2 size={28}/><h2>Nehnuteľnosť sa v tomto zariadení nenašla</h2><p>Odkaz otvára iba údaje uložené vo vašom prehliadači.</p><button className="secondary" onClick={() => navigate('properties')}>Späť na nehnuteľnosti</button></div>)}
        <footer><span className="footer-brand">Majetok.</span><span>Nehnuteľnosti a autá pod kontrolou.</span></footer>
      </div>
    </main>
    {notice && <div className="toast" role="status">{notice}<button className="icon-btn" aria-label="Zavrieť oznámenie" onClick={() => setNotice('')}><X size={16}/></button></div>}
    {settlementEdit&&data.properties.some(p=>p.id===settlementEdit.id)&&<SettlementDialog entity={data.properties.find(p=>p.id===settlementEdit.id)} month={settlementEdit.month} saving={saving} error={saveError} onClose={()=>setSettlementEdit(null)} onSave={async values=>{const next={...data,properties:data.properties.map(p=>p.id===settlementEdit.id?withSettlement(p,settlementEdit.month,values):p)};if(await update(next))setSettlementEdit(null);}}/>}
    {modal && <Modal close={() => setModal(null)} title={modal.kind === 'delete-demo' ? 'Ukončiť ukážku?' : modal.kind === 'property' ? modal.item ? 'Upraviť nehnuteľnosť' : 'Nová nehnuteľnosť' : modal.kind === 'payment' ? modal.item ? 'Upraviť platbu' : 'Nová pravidelná platba' : modal.kind === 'schedules' ? 'Pravidelné predpisy' : modal.kind === 'help' ? 'Správa majetku' : modal.kind === 'demo' ? 'Pozrieť si ukážku?' : modal.kind === 'import' ? 'Obnoviť zálohu?' : modal.kind === 'delete-payment' ? 'Odstrániť pravidelnú platbu?' : 'Odstrániť nehnuteľnosť?'}>
      {(modal.kind === 'property' || modal.kind === 'payment') ? <form onSubmit={saveForm} key={modal.item?.id || modal.kind}>
        {modal.kind === 'property' ? <><Field label="Názov nehnuteľnosti" name="name" defaultValue={modal.item?.name} placeholder="Napr. Byt na Ružovej" required maxLength={100}/><Field label="Adresa" name="address" defaultValue={modal.item?.address} placeholder="Ulica, číslo, mesto" maxLength={200}/><div className="form-row"><Field label="Dispozícia" name="type" defaultValue={modal.item?.type} placeholder="2-izbový byt" maxLength={60}/><Field label="Výmera (m²)" name="area" type="number" min="0" step="0.1" defaultValue={modal.item?.area}/></div><Field label="Cena nehnuteľnosti (€)" name="price" type="number" min="0" step="0.01" defaultValue={modal.item?.price ?? ''} placeholder="Napr. kúpna cena bytu"/><details className="asset-details"><summary>Nájom a ďalšie údaje</summary><Field label="Začiatok evidencie (mesiac)" name="trackingStart" type="month" required min="1900-01" max="9999-12" defaultValue={modal.item?.trackingStart || monthKey(new Date())}/><p className="form-hint">Štatistiky tohto bytu začínajú týmto mesiacom. Pri starších bytoch môžete nastaviť skutočný začiatok evidencie.</p><h3 className="form-subtitle">Nájomcovia a nájomné</h3><TenantFields property={modal.item}/><RentFields property={modal.item}/><ManagementServicesFields property={modal.item}/><label>Poznámka<textarea name="note" defaultValue={modal.item?.note} maxLength={2000} placeholder="Dôležité informácie k bytu alebo nájomníkovi"/></label></details></> : <><label>Nehnuteľnosť<select name="propertyId" required defaultValue={modal.item?.propertyId || (filter !== 'all' ? filter : homes[0]?.id)}>{homes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Kategória<select name="category" defaultValue={modal.item?.category || 'Elektrina'}>{categories.map(c => <option key={c}>{c}</option>)}</select></label><Field label="Dodávateľ" name="supplier" defaultValue={modal.item?.supplier} placeholder="Napr. ZSE" maxLength={100}/><PaymentSchedule item={modal.item} month={month}/>{modal.item && <p className="form-hint">Nová suma a splatnosť platia od zvoleného mesiaca. Skoršie mesiace aj označené úhrady zostanú zachované.</p>}{modal.item && <button type="button" className="text-btn danger" onClick={() => setModal({ kind: 'delete-payment', item: modal.item })}><Trash2 size={15}/>Odstrániť platbu</button>}</>}
        {saveError && <div className="warning" role="alert">{saveError}</div>}<div className="modal-actions"><button type="button" className="secondary" onClick={() => setModal(null)}>Zrušiť</button><button className="primary" type="submit"><Check size={16}/>Uložiť</button></div>
      </form> : modal.kind === 'schedules' ? <div className="schedule-list"><p className="form-hint">Všetky predpisy pre zvolenú nehnuteľnosť vrátane tých, ktoré tento mesiac nie sú splatné.</p>{data.payments.map(p=>paymentForMonth(p,month)).filter(p => filter === 'all' || p.propertyId === filter).map(p => <div className="schedule-item" key={p.id}><div><strong>{p.category} · {money(p.amount)}</strong><small>{homes.find(x => x.id === p.propertyId)?.name} · {frequencies[frequencyOf(p)].label}</small>{p.note && <small>{p.note}</small>}<small>Splatnosť: {p.day}. deň{frequencyOf(p) === 'once' ? ` · ${p.scheduledMonth}` : frequencyOf(p) !== 'monthly' && ` · ${monthNames.filter((_, i) => isDueInMonth(p, `2026-${String(i + 1).padStart(2, '0')}`)).join(', ')}`}</small></div><button className="secondary" onClick={() => setModal({ kind: 'payment', item: p })}><Pencil size={14}/>Upraviť</button></div>)}{!data.payments.some(p => filter === 'all' || p.propertyId === filter) && <p className="form-hint">Zatiaľ nemáte žiadne predpisy.</p>}</div> : modal.kind === 'help' ? <div className="help-content"><p>V Majetku vyberte Nehnuteľnosti alebo Autá a pridajte svoju položku.</p><p>Nehnuteľnosti obsahujú nájomcov, správcov, platby a dokumenty. Autá obsahujú termíny, náklady a dokumenty.</p><p>Zálohu všetkých údajov si stiahnete v Nastaveniach.</p></div> : <><p className="confirm-text">{modal.kind === 'delete-demo' ? `Odstránia sa ukážkové byty: ${demoHomes.map(p=>p.name).join(', ')}, ich platby a prílohy. Ostatné nehnuteľnosti zostanú zachované. Ak ste ukážkové byty upravovali, najprv si môžete stiahnuť zálohu v Nastaveniach. Tento krok sa nedá vrátiť.` : modal.kind === 'demo' ? 'Pridáme dva fiktívne byty, nájomníkov a mesačné platby. Sú to iba ukážkové údaje, ktoré môžete upraviť alebo odstrániť.' : modal.kind === 'import' ? 'Aktuálne údaje aj všetky dokumenty a fotografie sa nahradia obsahom zálohy. Staršie JSON zálohy neobsahujú súbory. Najprv si stiahnite kompletnú zálohu súčasných dát.' : modal.kind === 'delete-property' ? `Odstráni sa „${modal.item.name}“, jeho nájomník, dokumenty, fotky aj všetky priradené platby a ich stavy úhrady. Tento krok sa nedá vrátiť.` : 'Odstráni sa tento pravidelný predpis aj jeho úhrady vo všetkých mesiacoch. Tento krok sa nedá vrátiť.'}</p>{modal.kind === 'import' && <button className="text-btn" onClick={exportData}><ArrowDownToLine size={16}/>Stiahnuť súčasné dáta</button>}{saveError && <div className="warning" role="alert">{saveError}</div>}<div className="modal-actions"><button className="secondary" onClick={() => setModal(null)}>Zrušiť</button><button disabled={saving} className={modal.kind.startsWith('delete') ? 'primary destructive' : 'primary'} onClick={async () => { let saved; if (modal.kind === 'delete-demo') saved = await update(withoutDemo(data)); else if (modal.kind === 'demo') saved = await update({...demoData(),properties:[...demoData().properties,...vehicles]}); else if (modal.kind === 'import') saved = await update(modal.data, modal.files); else if (modal.kind === 'delete-property') saved = await update({ ...data, properties: data.properties.filter(p => p.id !== modal.item.id), payments: data.payments.filter(p => p.propertyId !== modal.item.id) }); else saved = await update({ ...data, payments: data.payments.filter(p => p.id !== modal.item.id) }); if (saved) { setModal(null); if (modal.kind === 'delete-demo' || modal.kind === 'delete-property') {setFilter('all');goTo({page:'properties'});} } }}> {modal.kind === 'demo' ? 'Načítať ukážku' : modal.kind === 'import' ? 'Obnoviť údaje' : 'Odstrániť'}</button></div></>}
    </Modal>}
  </div>;
}
const monthNames = Array.from({ length: 12 }, (_, i) => new Date(2026, i, 1).toLocaleDateString('sk-SK', { month: 'long' }));
function PaymentSchedule({ item, month }) {
  const [frequency, setFrequency] = useState(item ? frequencyOf(item) : 'monthly');
  const [anchor, setAnchor] = useState(item?.anchorMonth ?? Number(month.split('-')[1]));
  const cycle = monthNames.filter((_, i) => isDueInMonth({ frequency, anchorMonth: anchor }, `2026-${String(i + 1).padStart(2, '0')}`));
  return <>
    {item&&<Field label="Zmena platí od mesiaca" name="effectiveFrom" type="month" required min="1900-01" max="9999-12" defaultValue={month}/>}
    <label>Opakovanie<select name="frequency" value={frequency} onChange={e => setFrequency(e.target.value)}>{Object.entries(frequencies).map(([value, f]) => <option key={value} value={value}>{f.label}</option>)}</select></label>
    {frequency === 'once' && <Field label="Mesiac jednorazového výdavku" name="scheduledMonth" type="month" required min="1900-01" max="9999-12" defaultValue={item?.scheduledMonth || month}/>}
    {frequency !== 'monthly' && frequency !== 'once' && <label>{frequency === 'yearly' ? 'Mesiac ročnej platby' : 'Jeden z mesiacov kvartálnej platby'}<select name="anchorMonth" value={anchor} onChange={e => setAnchor(Number(e.target.value))}>{monthNames.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select></label>}
    <div className="form-row"><Field label={frequency === 'monthly' ? 'Mesačná suma (€)' : frequency === 'quarterly' ? 'Suma za kvartál (€)' : frequency === 'once' ? 'Jednorazová suma (€)' : 'Ročná suma (€)'} name="amount" type="number" min="0" step="0.01" required defaultValue={item?.amount}/><Field label="Deň splatnosti v mesiaci" name="day" type="number" min="1" max="31" step="1" required defaultValue={item?.day || 15}/></div>
    <label>Všeobecná poznámka (všetky mesiace)<textarea name="note" defaultValue={item?.note || ''} maxLength={2000} placeholder="Vaša poznámka k platbe"/></label>
    <p className="form-hint">{frequency === 'once' ? 'Výdavok sa zobrazí len v zadanom mesiaci a roku. Do pravidelného mesačného priemeru nevstupuje.' : frequency === 'monthly' ? 'Platba je splatná každý mesiac.' : `Mesiace splatnosti: ${cycle.join(', ')}. Suma je za ${frequency === 'yearly' ? 'celý rok' : 'celý kvartál'}, nie za mesiac.`} Úhradu označíte v príslušnom mesiaci. {frequency !== 'once' && 'Pri úprave sa opakovanie mení od zvoleného mesiaca.'}</p>
  </>;
}
function Field({ label, ...props }) { return <label>{label}<input {...props}/></label>; }
function Modal({ title, close, children }) {
  const ref = useRef();
  useEffect(() => { const el = ref.current; el.showModal(); const old = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = old; }; }, []);
  return <dialog ref={ref} onCancel={close} onClick={e => { if (e.target === ref.current) { const rect = ref.current.getBoundingClientRect(); if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) close(); } }}><div className="modal-head"><h2>{title}</h2><button className="icon-btn" aria-label="Zavrieť" onClick={close}><X size={21}/></button></div>{children}</dialog>;
}
function Workspace({cloudData}) {
  const [initial,setInitial]=useState(cloudData ? {data:cloudData,error:false} : null);
  useEffect(()=>{
    if(cloudData)return;
    let live=true;
    (async()=>{
      let data=emptyData();let error=false;
      try {
        const raw=await storage.getItem(DATA_KEY);
        if(raw){const parsed=JSON.parse(raw);if(!validData(parsed))throw new Error();data=withTrackingStart(parsed);if(data!==parsed)await storage.setItem(DATA_KEY,JSON.stringify(data));}
      }catch{error=true;}
      if(live)setInitial({data,error});
    })();
    return()=>{live=false;};
  },[]);
  return initial ? <App initialData={initial.data} initialLoadError={initial.error}/> : <div className="workspace-loading">Načítavam vaše údaje…</div>;
}
createRoot(document.getElementById('root')).render(<CloudGate>{({mode,initialData})=><Workspace key={mode} cloudData={initialData}/>}</CloudGate>);
