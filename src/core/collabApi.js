import {clearAnnotationCache,keepAnnotationCacheFor} from './annotationCache.js';
import {switchOffFeature} from './features.js';
// Small fetch helper for the optional study layer (notes, comments, Mi biblioteca).
// Never retried in the background, always with a timeout, and failures stay local
// to the panel that asked: studying never waits on these requests.
let owner='';
export function setCollabOwner(uid){owner=typeof uid==='string'?uid:'';keepAnnotationCacheFor(owner);}
export const collabOwner=()=>owner;
// A list page that always has an items array, whatever the server sent.
export const listOf=page=>({...(page&&typeof page==='object'?page:{}),items:Array.isArray(page?.items)?page.items:[],cursor:typeof page?.cursor==='string'?page.cursor:null});
export class CollabError extends Error{constructor(message,status,body){super(message);this.status=status;this.body=body;}}
const OFFLINE='Sin conexión. Puedes volver a intentar al reconectar.';
export async function collabRequest(path,{method='GET',query,body,feature,timeout=10000,signal}={}){
 const account=path==='/api/notes'&&(['notes','note-specialties'].includes(query?.list)||query?.qid!=null)?owner:'';
 const url=path+(query?'?'+new URLSearchParams(Object.entries(query).filter(([,v])=>v!==undefined&&v!==null)):'');
 const abort=new AbortController();
 const relay=()=>abort.abort(signal.reason);
 if(signal?.aborted)throw signal.reason;
 signal?.addEventListener('abort',relay,{once:true});
 let timedOut=false;
 const timer=setTimeout(()=>{timedOut=true;abort.abort();},timeout);
 let onAbort;
 const cancelled=new Promise((_,reject)=>{
  onAbort=()=>reject(abort.signal.reason);
  abort.signal.addEventListener('abort',onAbort,{once:true});
 });
 try{
  return await Promise.race([cancelled,(async()=>{
   const response=await fetch(url,{method,cache:'no-store',signal:abort.signal,...((account||body!==undefined)&&{headers:{...(account&&{'X-PM-Notes-Account':account}),...(body!==undefined&&{'Content-Type':'application/json'})}}),...(body!==undefined&&{body:JSON.stringify(body)})});
   const raw=await response.text();
   let data;
   try{data=JSON.parse(raw);}catch{data=null;}
   if(abort.signal.aborted)throw abort.signal.reason;
   if(response.status===503&&data?.error==='collab-off'&&feature)switchOffFeature(feature);
   if(!response.ok)throw new CollabError(typeof data?.error==='string'&&data.error!=='collab-off'?data.error:'Esta función no está disponible ahora. Puedes seguir estudiando.',response.status,data);
   if(!data||Array.isArray(data)||typeof data!=='object')throw new CollabError('La respuesta no se pudo leer. Inténtalo de nuevo.',502);
   if(path==='/api/notes'&&method==='POST'&&['save-note','delete-note'].includes(body?.action))clearAnnotationCache();
   return data;
  })()]);
 }catch(error){
  if(signal?.aborted||error instanceof CollabError)throw error;
  throw new CollabError(timedOut?'La consulta tardó demasiado. Inténtalo de nuevo.':globalThis.navigator?.onLine===false?OFFLINE:'No se pudo conectar. Inténtalo de nuevo.',0);
 }finally{
  clearTimeout(timer);
  signal?.removeEventListener('abort',relay);
  abort.signal.removeEventListener('abort',onAbort);
 }
}
