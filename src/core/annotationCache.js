// One bounded copy of the first notes page, for a verified account on this device.
// Never stores note bodies or images. This copy is not a draft or source of truth.
const key='pm-annotation-previews-v1';
const ttl=7*86400000;
const validId=value=>typeof value==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,255}$/.test(value);
function stored(){
 try{return JSON.parse(globalThis.localStorage?.getItem(key)??'null');}catch{return null;}
}
export function clearAnnotationCache(){
 try{globalThis.localStorage?.removeItem(key);}catch{}
}
export function keepAnnotationCacheFor(owner){
 const current=stored();
 if(current&&(!owner||current.owner!==owner))clearAnnotationCache();
}
export function readAnnotationCache(owner,now=Date.now()){
 if(!owner)return null;
 const saved=stored();
 if(saved?.owner!==owner||!Number.isSafeInteger(saved.at)||saved.at>now||now-saved.at>ttl)return null;
 return validPage(saved.page);
}
function validPage(page){
 if(!Array.isArray(page?.items)||page.items.length>30||
    page.items.some(row=>!validId(row?.qid)||!Number.isSafeInteger(row.updated)||typeof row.excerpt!=='string'))return null;
 return {
  items:page.items.map(({qid,excerpt,updated,specialty})=>({qid,excerpt:excerpt.slice(0,180),updated,...(typeof specialty==='string'&&specialty.length<=100&&{specialty})})),
  cursor:typeof page.cursor==='string'&&page.cursor.length<300?page.cursor:null
 };
}
export function writeAnnotationCache(owner,page,now=Date.now()){
 if(!owner)return;
 const clean=validPage(page);
 if(!clean)return;
 try{globalThis.localStorage?.setItem(key,JSON.stringify({owner,at:now,page:clean}));}catch{}
}
