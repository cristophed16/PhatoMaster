// Personalización del Atelier guardada en la cuenta (settings.atelier). Sin datos académicos:
// recibos de compra, obra equipada, material y escenario, y el recibo de primera finalización.
// Módulo ligero: lo importan la sincronización y el monedero sin cargar el resto del Atelier.
import {ATELIER_SUBJECTS as SPECIALTY_TRACKS} from './atelierSubjects.js';
import {FREE_SCULPTURES,atelierItem,atelierReceiptPrices,materialById,sceneById,sculptureById} from './atelierCatalog.js';

const specialtyIds=new Set(SPECIALTY_TRACKS.map(t=>t.id));
const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;
const stamp=(x,ok)=>x&&ok(x.id)&&validTime(x.at)?{id:x.id,at:x.at}:null;

/** Recibo válido: artículo del catálogo y precio igual al actual o a uno anterior (`prior`). */
export function atelierPurchase(key,record){
 const [kind,id]=String(key).split(':'),prices=id?atelierReceiptPrices(kind,id):null;
 return prices&&validTime(record?.at)&&prices.has(record.price)?{at:record.at,price:record.price}:null;
}

export function normalizeAtelier(x){
 const bought={},equipped={},material={},completed={};
 for(const [k,v] of Object.entries(x?.bought||{})){const p=atelierPurchase(k,v);if(p)bought[k]=p;}
 for(const [k,v] of Object.entries(x?.equipped||{}))if(specialtyIds.has(k)){const e=stamp(v,id=>sculptureById.has(id));if(e)equipped[k]=e;}
 for(const [k,v] of Object.entries(x?.material||{}))if(specialtyIds.has(k)){const e=stamp(v,id=>materialById.has(id));if(e)material[k]=e;}
 for(const [k,v] of Object.entries(x?.completed||{}))if(specialtyIds.has(k)&&validTime(v?.at))completed[k]={at:v.at};
 const scene=stamp(x?.scene,id=>sceneById.has(id));
 return {bought,equipped,material,completed,...(scene&&{scene})};
}
const later=(l,r)=>!r?l:!l?r:l.at>r.at||l.at===r.at&&l.id>=r.id?l:r;
const keys=(a,b)=>[...new Set([...Object.keys(a),...Object.keys(b)])].sort();
export function mergeAtelier(a,b){
 if(!a&&!b)return undefined;
 const l=normalizeAtelier(a),r=normalizeAtelier(b),out={bought:{},equipped:{},material:{},completed:{}};
 // Un recibo de compra se conserva una sola vez; ante dos copias gana la más antigua.
 for(const k of keys(l.bought,r.bought)){const x=l.bought[k],y=r.bought[k];out.bought[k]=!y||x&&x.at<=y.at?x:y;}
 for(const slot of ['equipped','material'])for(const k of keys(l[slot],r[slot]))out[slot][k]=later(l[slot][k],r[slot][k]);
 // La primera finalización es un hecho histórico: gana la más antigua.
 for(const k of keys(l.completed,r.completed)){const x=l.completed[k],y=r.completed[k];out.completed[k]=!y||x&&x.at<=y.at?x:y;}
 const scene=later(l.scene,r.scene);
 return scene?{...out,scene}:out;
}

const defaultSculpture=specialty=>FREE_SCULPTURES[Math.max(0,SPECIALTY_TRACKS.findIndex(t=>t.id===specialty))%FREE_SCULPTURES.length];
/** Obras disponibles: las gratuitas más las compradas con saldo (según el monedero compartido). */
export const atelierOwned=wallet=>wallet?.atelierOwned||new Set([...FREE_SCULPTURES.map(id=>'sculpture:'+id),'scene:marmol']);
export function equippedSculpture(ledger,specialty,owned){
 const chosen=ledger.equipped[specialty]?.id;
 return chosen&&sculptureById.get(chosen)?.ready&&owned.has('sculpture:'+chosen)?chosen:defaultSculpture(specialty);
}
export function activeScene(ledger,owned){
 const id=ledger.scene?.id;
 return id&&owned.has('scene:'+id)?id:'marmol';
}

/**
 * Edita la personalización. `wallet` es gardenWallet(data): las compras usan el mismo saldo de
 * monedas de oro que el vivero. Nunca modifica intentos, tarjetas ni datos académicos.
 */
export function editAtelier(data,action,wallet,now=Date.now()){
 if(!validTime(now))throw Error('Fecha no válida.');
 const ledger=normalizeAtelier(data?.settings?.atelier),owned=atelierOwned(wallet);
 const next=prev=>Math.max(now,(prev?.at??-1)+1);
 if(action.kind==='buy'){
  const key=action.item+':'+action.id,item=atelierItem(action.item,action.id);
  if(!item)throw Error('Esta obra todavía no está a la venta.');
  if(owned.has(key))return data;
  if(!wallet||wallet.balance<item.price)throw Error('Todavía no tienes suficientes monedas de oro.');
  ledger.bought[key]={at:now,price:item.price};
 }else if(action.kind==='equip'||action.kind==='material'){
  if(!specialtyIds.has(action.specialty))throw Error('Especialidad desconocida.');
  const slot=action.kind==='equip'?'equipped':'material';
  if(action.kind==='equip'&&!(sculptureById.get(action.id)?.ready&&owned.has('sculpture:'+action.id)))throw Error('Esta obra todavía no está en tu colección.');
  if(action.kind==='material'&&!materialById.get(action.id)?.free)throw Error('Este material todavía no está disponible.');
  const prev=ledger[slot][action.specialty];
  if(prev?.id===action.id)return data;
  ledger[slot][action.specialty]={id:action.id,at:next(prev)};
 }else if(action.kind==='scene'){
  if(!owned.has('scene:'+action.id))throw Error('Este escenario todavía no está en tu colección.');
  if(ledger.scene?.id===action.id)return data;
  ledger.scene={id:action.id,at:next(ledger.scene)};
 }else throw Error('Acción desconocida.');
 return {...data,settings:{...data.settings,atelier:mergeAtelier(ledger,null)}};
}

/** Guarda la fecha de las finalizaciones derivadas que aún no tienen recibo. Idempotente. */
export function recordAtelierCompletions(data,progress){
 const ledger=normalizeAtelier(data?.settings?.atelier);
 let changed=false;
 for(const s of progress.specialties){
  if(s.completedAt!=null&&!ledger.completed[s.id]){ledger.completed[s.id]={at:s.completedAt};changed=true;}
 }
 return changed?{...data,settings:{...data.settings,atelier:mergeAtelier(ledger,null)}}:data;
}
