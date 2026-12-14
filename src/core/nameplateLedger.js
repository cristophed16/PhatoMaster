import {NAMEPLATES,NAMEPLATE_PRICE,validNameplate} from '../../server/nameplate-catalog.js';
const time=at=>Number.isSafeInteger(at)&&at>0&&at<=8640000000000000;
export function mergeNameplates(a,b){
 if(!a&&!b)return undefined;
 const bought={};
 for(const {id} of NAMEPLATES){
  const at=[a?.bought?.[id],b?.bought?.[id]].filter(time).sort((l,r)=>l-r)[0];
  if(at!=null)bought[id]=at;
 }
 const equipped=[a?.equipped,b?.equipped].filter(x=>x&&time(x.at)&&(x.id===null||validNameplate(x.id)))
  .sort((l,r)=>l.at-r.at||String(l.id).localeCompare(String(r.id))).at(-1);
 return {bought,...(equipped?{equipped}:{} )};
}
export function changeNameplate(data,wallet,kind,id,now=Date.now()){
 if(!time(now)||kind==='buy'&&!validNameplate(id)||kind==='equip'&&id!==null&&!validNameplate(id))throw Error('Insignia desconocida.');
 const ledger=mergeNameplates(data.settings.nameplates,{});
 if(kind==='buy'){
  if(wallet.nameplates.has(id))return data;
  if(wallet.balance<NAMEPLATE_PRICE)throw Error('Te faltan monedas para esta insignia.');
  ledger.bought[id]=now;
 }else if(kind==='equip'){
  if(id!==null&&!wallet.nameplates.has(id))throw Error('Primero consigue la insignia.');
  ledger.equipped={id,at:Math.max(now,(ledger.equipped?.at||0)+1)};
 }else throw Error('Acción desconocida.');
 return {...data,settings:{...data.settings,nameplates:ledger}};
}
