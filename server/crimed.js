import encryptedV1 from './crimed-ciphertext.js';
import encryptedV2 from './crimed-ciphertext-rev2.js';
import encryptedV3 from './crimed-ciphertext-rev3.js';
import {OWNER_EMAIL} from './enam.js';

const headers={'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'};
const bytes=text=>Uint8Array.from(atob(text), c=>c.charCodeAt(0));
export async function crimedRequest(req,env,{uid,email}){
 if(!uid)return Response.json({}, {status:401,headers});
 if(email?.toLowerCase()!==OWNER_EMAIL)return Response.json({}, {status:404,headers});
 if(req.method!=='GET')return Response.json({}, {status:405,headers});
 // Keep old clients and existing duel decks on their original revision.
 const revision=new URL(req.url).searchParams.get('revision');
 const variants={'2':encryptedV2,'3':encryptedV3};
 const upgraded=Object.hasOwn(variants,revision);
 // Editorial versions 2+ use the same deployment key with a fresh IV per release.
 const secret=upgraded?env.CRIMED_BANK_KEY_REV2:env.CRIMED_BANK_KEY_REV1;
 if(!secret)return Response.json({}, {status:503,headers});
 try{
  const key=await crypto.subtle.importKey('raw',bytes(secret),'AES-GCM',false,['decrypt']);
  const data=bytes(upgraded?variants[revision]:encryptedV1);
  const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
  return new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip')),{headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
 }catch{return Response.json({}, {status:503,headers});}
}
