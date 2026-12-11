import {specialtyOfQuestion,SPECIALTY_TRACKS} from './specialtyMastery.js';
import {isCrimed} from './crimed.js';
import {isEnam} from './enam.js';
// Mi biblioteca filters run on the device, over the questions already stored locally:
// no extra request and nothing about the question leaves the browser.
const fold=s=>String(s||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('es');
const specialtyNames=new Map(SPECIALTY_TRACKS.map(t=>[t.id,t.name]));
export function questionMeta(q){
 if(!q)return null;
 const id=specialtyOfQuestion(q);
 return {
  specialty:id?specialtyNames.get(id):(q.chapterTitle||'Sin especialidad'),
  topic:q.topic&&q.topic!=='Sin clasificar'?q.topic:(q.chapterTitle||'Sin tema'),
  source:isCrimed(q)?'CRIMED':isEnam(q)?'ENAM':(q.book||'Material propio'),
 };
}
// Labels from the duel catalog take precedence over a generic snapshot title.
export function libraryItemMeta(item,byId){
 const meta=questionMeta(byId.get(item.qid));
 return item.specialty?{...meta,specialty:item.specialty}:meta;
}
export const DATE_RANGES=[['all','Cualquier fecha'],['7','Últimos 7 días'],['30','Últimos 30 días'],['365','Último año']];
export function filterOptions(items,byId){
 const sets={specialty:new Set(),topic:new Set(),source:new Set()};
 for(const item of items){const meta=libraryItemMeta(item,byId);if(!meta)continue;for(const k of Object.keys(sets))if(meta[k])sets[k].add(meta[k]);}
 return Object.fromEntries(Object.entries(sets).map(([k,v])=>[k,[...v].sort((a,b)=>a.localeCompare(b,'es'))]));
}
export function filterLibrary(items,byId,{text='',specialty='',topic='',source='',range='all'}={},now=Date.now()){
 const words=fold(text).split(/\s+/).filter(Boolean);
 const since=range==='all'?0:now-Number(range)*86400000;
 return items.filter(item=>{
  const q=byId.get(item.qid),meta=libraryItemMeta(item,byId);
  if(since&&(item.updated??item.created??0)<since)return false;
  if((specialty||topic||source)&&!meta)return false;
  if(specialty&&meta.specialty!==specialty)return false;
  if(topic&&meta.topic!==topic)return false;
  if(source&&meta.source!==source)return false;
  if(!words.length)return true;
  const hay=fold([q?.prompt,q?.chapterTitle,q?.topic,q?.concept,item.excerpt,item.body,meta?.specialty,meta?.source].filter(Boolean).join(' '));
  return words.every(w=>hay.includes(w));
 });
}
