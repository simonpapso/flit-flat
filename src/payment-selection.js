export function defaultPaymentProperty(properties) {
 const normalize=value=>(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 return properties.find(p=>normalize(p.name).includes('podhrad')||normalize(p.address).includes('podhrad'))?.id || properties[0]?.id || 'all';
}
