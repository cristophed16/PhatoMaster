import {enamMembers} from './enam-membership.js';
import practice from './enam-practice-catalog.js';
import encrypted from './enam-ciphertext.js';
export const OWNER_EMAIL='owner@example.invalid';
const binding='ENAM_BANK_KEY_REV45';
const bytes=text=>Uint8Array.fromBase64?Uint8Array.fromBase64(text):Uint8Array.from(atob(text),c=>c.charCodeAt(0));
const CHUNK_BYTES=512*1024;
let bankCache;
function packedBank(value,ciphertext){
 if(bankCache?.value===value&&bankCache.ciphertext===ciphertext)return bankCache.payload;
 const payload=(async()=>{
  const secret=await crypto.subtle.importKey('raw',bytes(value),'AES-GCM',false,['decrypt']);
  const data=bytes(ciphertext);
  return await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},secret,data.subarray(12));
 })();
 bankCache={value,ciphertext,payload};
 void payload.catch(()=>{if(bankCache?.payload===payload)bankCache=undefined;});
 return payload;
}
const headers={'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'};
const practiceData={format:'pathomaster-enam-practice',version:40,questions:practice};
let practicePacked,practiceMembers,manifestCache;
const readPacked=payload=>new Response(new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
function responsePart(payload,param,revision){
 if(!/^(0|[1-9]\d?)$/.test(param))return Response.json({}, {status:400,headers});
 const part=Number(param),count=Math.ceil(payload.byteLength/CHUNK_BYTES);
 if(part>=count)return Response.json({}, {status:416,headers});
 const chunk=new Uint8Array(payload,part*CHUNK_BYTES,Math.min(CHUNK_BYTES,payload.byteLength-part*CHUNK_BYTES));
 return new Response(chunk,{headers:{...headers,'Content-Type':'application/octet-stream','X-Pathomaster-Catalog-Part':String(part),'X-Pathomaster-Catalog-Parts':String(count),'X-Pathomaster-Catalog-Revision':String(revision)}});
}
export async function enamPracticeRequest(req,{uid}) {
 if(!uid)return Response.json({}, {status:401,headers});
 if(req.method!=='GET')return Response.json({}, {status:405,headers});
 const part=new URL(req.url).searchParams.get('part');
 if(part===null)return Response.json(practiceData,{headers});
 try{
  practicePacked??=new Response(new Blob([JSON.stringify(practiceData)]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer()
   .catch(error=>{practicePacked=undefined;throw error;});
  return responsePart(await practicePacked,part,practiceData.version);
 }catch{return Response.json({}, {status:503,headers});}
}
export async function enamManifestRequest(req,env,{uid},ciphertext=encrypted){
 if(!uid)return Response.json({}, {status:401,headers});
 if(req.method!=='GET')return Response.json({}, {status:405,headers});
 if(!env[binding])return Response.json({}, {status:503,headers});
 try{
  if(manifestCache?.ciphertext!==ciphertext||manifestCache?.key!==env[binding]){
   const pending=(async()=>{
    const official=await readPacked(await packedBank(env[binding],ciphertext));
    practiceMembers??=enamMembers(practice).catch(error=>{practiceMembers=undefined;throw error;});
    const list={format:'pathomaster-enam-manifest',official:{version:official.version,members:await enamMembers(official.questions)},
     practice:{version:practiceData.version,members:await practiceMembers}};
    const json=JSON.stringify(list);
    const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(json)));
    const etag='"'+Array.from(bytes,x=>x.toString(16).padStart(2,'0')).join('')+'"';
    return {json,etag};
   })();
   manifestCache={ciphertext,key:env[binding],pending};
   void pending.catch(()=>{if(manifestCache?.pending===pending)manifestCache=undefined;});
  }
  const {json,etag}=await manifestCache.pending;
  const responseHeaders={...headers,ETag:etag,'Content-Type':'application/json; charset=utf-8'};
  if(req.headers.get('If-None-Match')===etag)return new Response(null,{status:304,headers:responseHeaders});
  return new Response(json,{headers:responseHeaders});
 }catch{return Response.json({}, {status:503,headers});}
}
export async function enamRequest(req,env,{uid},ciphertext=encrypted) {
 if(!uid)return Response.json({}, {status:401,headers});
 if(req.method!=='GET')return Response.json({}, {status:405,headers});
 if(!env[binding])return Response.json({}, {status:503,headers});
 try {
   const param=new URL(req.url).searchParams.get('part');
   if(param!==null&&!/^(0|[1-9]\d?)$/.test(param))return Response.json({}, {status:400,headers});
   const payload=await packedBank(env[binding],ciphertext);
   if(param!==null)return responsePart(payload,param,45);
   const body=new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'));
   return new Response(body,{headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
 }catch{return Response.json({}, {status:503,headers});}
}
