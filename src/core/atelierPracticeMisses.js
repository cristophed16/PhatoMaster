// Private review flags. No synthetic answers are stored in the academic history.
const validId=id=>typeof id==='string'&&/^[\w:.-]{1,256}$/.test(id)&&!['__proto__','constructor','prototype'].includes(id);
const validDate=at=>Number.isSafeInteger(at)&&at>0&&at<=8640000000000000;

export function mergeAtelierPracticeMisses(...maps){
 const ready=new Map();
 for(const map of maps)for(const [qid,at] of Object.entries(map||{})){
  if(validId(qid)&&validDate(at)&&at>(ready.get(qid)||0))ready.set(qid,at);
 }
 return Object.fromEntries([...ready].sort(([a],[b])=>a.localeCompare(b)));
}
export function addAtelierPracticeMiss(data,id,at){
 if(!validId(id)||!validDate(at)||(data.settings?.atelierPracticeMisses?.[id]||0)>=at)return data;
 return {...data,settings:{...data.settings,atelierPracticeMisses:{...data.settings?.atelierPracticeMisses,[id]:at}}};
}
