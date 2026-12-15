const validMonth = month => typeof month === 'string' && /^(19|[2-9]\d)\d{2}-(0[1-9]|1[0-2])$/.test(month);

export function validRentHistory(history) {
  return history === undefined || (Array.isArray(history) &&
    history.every((entry, i) => validMonth(entry?.from) && Number.isFinite(entry.amount) &&
      entry.amount >= 0 && (!i || entry.from > history[i - 1].from)));
}

export function rentForMonth(property, month) {
  return property.rentHistory?.findLast(change => change.from <= month)?.amount ?? property.rent;
}

export function withRentChange(property, from, amount) {
  if (!validMonth(from) || !Number.isFinite(amount) || amount < 0) throw new Error('Skontrolujte mesiac a výšku nájomného.');
  if (rentForMonth(property, from) === amount) return property;
  const other = (property.rentHistory || []).filter(change => change.from !== from);
  return {...property, rentHistory: [...other, {from, amount}].sort((a,b) => a.from.localeCompare(b.from))};
}

export function rentVisibleInMonth(property, month) {
  return month >= (property.trackingStart || '0000-01') ||
    property.rentReceivedMonths?.includes(month) === true ||
    property.rentHistory?.some(change => change.from <= month) === true;
}
