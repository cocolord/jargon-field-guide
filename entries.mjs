import rows from './entries.json' with { type: 'json' };

const fold = text => text.normalize('NFD').replace(/\p{Mark}/gu, '').toLowerCase();
const compact = text => fold(text).replace(/[^a-z0-9\p{Script=Han}]/gu, '');
export const entries = rows.map(row => ({
  ...row,
  id: fold(row.pinyin).split(' ').join('-'),
  initial: fold(row.pinyin[0]).toUpperCase(),
  initials: fold(row.pinyin).split(' ').map(s=>s[0]).join('')
}));
export const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const collator = new Intl.Collator('en');
export const ordered = [...entries].sort((a,b)=>collator.compare(compact(a.pinyin),compact(b.pinyin)));
export const byId = new Map(entries.map(e=>[e.id,e]));
export const byTerm = new Map(entries.map(e=>[e.term,e]));
export function search(query='', letter='') {
  const parts = query.trim().split(/\s+/).map(compact).filter(Boolean);
  return ordered.filter(e=>(!letter||letter===e.initial)&&parts.every(p=>
    [e.term,e.pinyin,e.initials,e.english,e.category].some(value=>compact(value).includes(p))));
}
export function nearby(id) {
  const i=ordered.findIndex(e=>e.id===id);
  return i===-1 ? [null,null] : [ordered[i-1]??null, ordered[i+1]??null];
}
export function choose(list, current, rng=Math.random) {
  const choices=list.filter(e=>e.id!==current);
  return choices[Math.floor(rng()*choices.length)]??list[0]??null;
}
