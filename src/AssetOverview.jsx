import React from 'react';
import {Building2,Car,ArrowUpRight,Plus,CalendarDays} from 'lucide-react';
import {money} from './data.js';
import {localDate,vehicleDeadlines} from './vehicles.js';
export default function AssetOverview({homes,vehicles,onProperties,onVehicles,onAddProperty,onAddVehicle,onOpenProperty,onOpenVehicle}) {
 const value=[...homes,...vehicles].reduce((sum,a)=>sum+(a.price||0),0);
 const upcoming=vehicles.flatMap(a=>vehicleDeadlines(a,localDate()).map(d=>({...d,asset:a}))).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4);
 return <>
  <div className="asset-overview-line"><span>{homes.length+vehicles.length} položiek majetku</span><span>Evidovaná hodnota <strong>{money(value)}</strong></span></div>
  <div className="asset-category-grid">
   {[{title:'Nehnuteľnosti',count:homes.length,Icon:Building2,open:onProperties,add:onAddProperty,text:'Byty, domy, nájomcovia a platby.',button:'Pridať nehnuteľnosť'}, {title:'Autá',count:vehicles.length,Icon:Car,open:onVehicles,add:onAddVehicle,text:'Vozidlá, náklady a dôležité termíny.',button:'Pridať auto'}].map(({title,count,Icon,open,add,text,button})=><article className="asset-category" key={title}><button className="asset-category-open" onClick={open}><span className="asset-category-icon"><Icon size={28}/></span><ArrowUpRight size={22}/><h2>{title} <span>{count}</span></h2><p>{text}</p></button><button className="secondary" onClick={add}><Plus size={16}/>{button}</button></article>)}
  </div>
  {!!upcoming.length&&<section className="asset-upcoming"><h2><CalendarDays size={20}/>Termíny áut</h2>{upcoming.map(d=><button key={d.asset.id+d.key} className="asset-row" onClick={()=>onOpenVehicle(d.asset.id)}><span><strong>{d.asset.name}</strong><small>{d.label}</small></span><span className={d.overdue?'deadline-overdue':''}>{d.date?new Date(d.date+'T12:00:00').toLocaleDateString('sk-SK'):''}{d.km!=null?`${d.date?' · ':''}${d.km.toLocaleString('sk-SK')} km`:''}{d.overdue?' · po termíne':''}</span><ArrowUpRight size={17}/></button>)}</section>}
  {!!(homes.length+vehicles.length)&&<section className="asset-recent"><h2>Váš majetok</h2>{[...homes.map(a=>({a,Icon:Building2,open:()=>onOpenProperty(a.id),detail:a.address})),...vehicles.map(a=>({a,Icon:Car,open:()=>onOpenVehicle(a.id),detail:a.vehicle.plate}))].map(({a,Icon,open,detail})=><button key={a.id} className="asset-row" onClick={open}><Icon size={22}/><span><strong>{a.name}</strong><small>{detail||a.type}</small></span><span>{a.price!=null?money(a.price):''}</span><ArrowUpRight size={17}/></button>)}</section>}
 </>;
}
