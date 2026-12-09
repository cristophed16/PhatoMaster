import {switchOffFeature} from './features.js';
// Small fetch helper for the optional study layer (notes, comments, Mi biblioteca).
// Never retried in the background, always with a timeout, and failures stay local
// to the panel that asked: studying never waits on these requests.
let owner='';
export function setCollabOwner(uid){owner=typeof uid==='string'?uid:'';}
export const collabOwner=()=>owner;
// A list page that always has an items array, whatever the server sent.
export const listOf=page=>({...(page&&typeof page==='object'?page:{}),items:Array.isArray(page?.items)?page.items:[],cursor:typeof page?.cursor==='string'?page.cursor:null});
export class CollabError extends Error{constructor(message,status,body){super(message);this.status=status;this.body=body;}}
const OFFLINE='Sin conexión. Tus cambios se guardan en este dispositivo y se envían al reconectar.';
export async function collabRequest(path,{method='GET',query,body,feature,timeout=10000,signal}={}){
 const url=path+(query?'?'+new URLSearchParams(Object.entries(query).filter(([,v])=>v!==undefined&&v!==null)):'');
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),timeout);
 signal?.addEventListener('abort',()=>abort.abort(),{once:true});
 let response;
 try{
  response=await fetch(url,{method,cache:'no-store',signal:abort.signal,...(body!==undefined&&{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
 }catch(error){
  if(signal?.aborted)throw error;
  throw new CollabError(navigator.onLine===false?OFFLINE:'No se pudo conectar. Inténtalo de nuevo.',0);
 }finally{clearTimeout(timer);}
 const data=await response.json().catch(()=>({}));
 if(response.status===503&&data.error==='collab-off'&&feature)switchOffFeature(feature);
 if(!response.ok)throw new CollabError(typeof data.error==='string'&&data.error!=='collab-off'?data.error:'Esta función no está disponible ahora. Puedes seguir estudiando.',response.status,data);
 return data;
}
