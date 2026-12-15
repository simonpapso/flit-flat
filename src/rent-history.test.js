import test from 'node:test';
import assert from 'node:assert/strict';
import {demoData, validData, annualOverview} from './data.js';
import {yearRentRows} from './year-payments.js';
import {rentForMonth, withRentChange} from './rent-history.js';

test('rent changes preserve earlier receipts and later scheduled increases', () => {
  const data = demoData();
  const original = {...data.properties[0], trackingStart:'2026-01', rentReceivedMonths:['2026-08','2026-09']};
  const planned = withRentChange(original,'2027-01',800);
  const updated = withRentChange(withRentChange(planned,'2026-09',730),'2026-09',750);
  data.properties[0] = updated;
  assert.ok(validData(data));
  assert.equal(original.rentHistory, undefined);
  assert.equal(rentForMonth(updated,'2026-08'),690);
  assert.equal(rentForMonth(updated,'2027-03'),800);
  assert.equal(yearRentRows([updated],2026)[0].receivedTotal,1440);
  assert.equal(annualOverview([updated],[],2026,'paid')[8].rent,750);
  assert.equal(rentForMonth(withRentChange(updated,'2026-12',0),'2026-12'),0);
  assert.equal(withRentChange(updated,'2026-11',750),updated);
  data.properties[0] = {...updated, rentHistory:[{from:'2026-13',amount:40}]};
  assert.equal(validData(data),false);
});
