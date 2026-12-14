export const isVehicle = asset => asset.assetKind === 'vehicle';
export const homesOf = data => data.properties.filter(asset=>!isVehicle(asset));
export const vehiclesOf = data => data.properties.filter(isVehicle);
export function validDate(value) {
  if(value==='')return true;
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const date=new Date(value+'T12:00:00Z');
  return !Number.isNaN(date.getTime())&&date.toISOString().slice(0,10)===value;
}
export function validVehicle(vehicle) {
  return vehicle && ['plate','vin'].every(k=>typeof vehicle[k]==='string'&&vehicle[k].length<=(k==='vin'?17:20))
    && (vehicle.year===null||Number.isInteger(vehicle.year)&&vehicle.year>=1886&&vehicle.year<=2100)
    && Number.isFinite(vehicle.mileage)&&vehicle.mileage>=0
    && (vehicle.serviceKm==null||Number.isInteger(vehicle.serviceKm)&&vehicle.serviceKm>=0)
    && ['stk','insurance','service'].every(k=>validDate(vehicle[k]))
    && Array.isArray(vehicle.expenses)&&vehicle.expenses.length<=2000
    && new Set(vehicle.expenses.map(x=>x?.id)).size===vehicle.expenses.length
    && vehicle.expenses.every(x=>x&&typeof x.id==='string'&&x.id&&typeof x.name==='string'&&x.name.trim()&&x.name.length<=100&&Number.isFinite(x.amount)&&x.amount>0&&x.date!==''&&validDate(x.date)&&typeof x.note==='string'&&x.note.length<=2000);
}
export function makeVehicle(values,id) {
  return {id,name:values.name.trim(),assetKind:'vehicle',address:'',type:'Auto',area:'',tenant:'',email:'',phone:'',rent:0,note:values.note||'',price:values.price==null||values.price===''?null:Number(values.price),vehicle:{plate:(values.plate||'').trim().toUpperCase(),vin:(values.vin||'').trim().toUpperCase(),year:values.year==null||values.year===''?null:Number(values.year),mileage:Number(values.mileage||0),stk:values.stk||'',insurance:values.insurance||'',service:values.service||'',serviceKm:values.serviceKm==null||values.serviceKm===''?null:Number(values.serviceKm),expenses:[]}};
}
export function vehicleDeadlines(asset,today) {
  return [['stk','STK'],['insurance','Poistenie'],['service','Servis']].filter(([key])=>asset.vehicle[key]||(key==='service'&&asset.vehicle.serviceKm!=null)).map(([key,label])=>({key,label,date:asset.vehicle[key]||'',km:key==='service'?asset.vehicle.serviceKm:null,overdue:!!asset.vehicle[key]&&asset.vehicle[key]<today || key==='service'&&asset.vehicle.serviceKm!=null&&asset.vehicle.mileage>=asset.vehicle.serviceKm})).sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999'));
}
export function localDate(date=new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
