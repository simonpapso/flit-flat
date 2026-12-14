import test from 'node:test';
import assert from 'node:assert/strict';
import {makeVehicle,homesOf,vehiclesOf,vehicleDeadlines,validDate} from './vehicles.js';
import {demoData,validData,withoutDemo,withTrackingStart} from './data.js';
const car=()=>makeVehicle({name:'Škoda Octavia',plate:'ba123xy',vin:'TMB12345678901234',year:'2020',mileage:'80000',price:'15000',stk:'2027-01-03',ek:'2027-01-03',insurance:'2026-01-01',service:'',note:''},'car');
test('legacy apartments and vehicles share a workspace without mixing financial records',()=>{
 const data=demoData(),original=structuredClone(data);data.properties.push(car());
 assert.ok(validData(data));assert.equal(homesOf(data).length,2);assert.equal(vehiclesOf(data).length,1);
 assert.deepEqual(homesOf(data),original.properties);assert.deepEqual(data.payments,original.payments);
 assert.ok(validData(withTrackingStart(data)));
 assert.equal(vehiclesOf(withoutDemo(data)).length,1);
});
test('vehicle expenses and calendar dates are validated before saving',()=>{
 const data=demoData(),asset=car();data.properties.push(asset);
 asset.vehicle.expenses=[{id:'service',name:'Výmena oleja',date:'2026-12-01',amount:150,note:'Servis'}];
 assert.ok(validData(JSON.parse(JSON.stringify(data))));
 for(const patch of [{mileage:-1},{year:1800},{stk:'2026-02-30'},{insurance:'bad'},{expenses:[{...asset.vehicle.expenses[0],amount:-1}]}]){
  const bad=structuredClone(data);bad.properties.at(-1).vehicle={...asset.vehicle,...patch};assert.equal(validData(bad),false);
 }
 assert.equal(validDate('2024-02-29'),true);assert.equal(validDate('2025-02-29'),false);
});
test('vehicle deadlines are ordered and same-day deadlines are not overdue',()=>{
 const asset=car(),rows=vehicleDeadlines(asset,'2026-01-01');
 assert.equal(rows[0].key,'insurance');assert.equal(rows[0].overdue,false);
 assert.equal(vehicleDeadlines(asset,'2026-01-02')[0].overdue,true);
 assert.equal(asset.vehicle.plate,'BA123XY');
});

test('service supports mileage with or without a date and ignores legacy emissions dates',()=>{
 const asset=car();asset.vehicle.serviceKm=90000;asset.vehicle.service='';asset.vehicle.ek='2020-01-01';
 const data={version:1,properties:[asset],payments:[]};assert.ok(validData(data));
 let deadlines=vehicleDeadlines(asset,'2026-12-14');assert.ok(!deadlines.some(d=>d.key==='ek'));
 assert.equal(deadlines.find(d=>d.key==='service').km,90000);assert.equal(deadlines.find(d=>d.key==='service').overdue,false);
 asset.vehicle.mileage=90000;assert.equal(vehicleDeadlines(asset,'2026-12-14').find(d=>d.key==='service').overdue,true);
 asset.vehicle.serviceKm=-1;assert.equal(validData(data),false);
 asset.vehicle.serviceKm=90000.5;assert.equal(validData(data),false);
 asset.vehicle.serviceKm=null;assert.ok(validData(data));
 const fresh=makeVehicle({name:'Auto',serviceKm:'120000'},'new');assert.equal(fresh.vehicle.serviceKm,120000);assert.equal(fresh.vehicle.ek,undefined);
});
