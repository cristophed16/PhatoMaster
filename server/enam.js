import encrypted from './enam-ciphertext.js';
export const getOwnerEmail=env=>typeof env?.PATHOMASTER_OWNER_EMAIL==='string'?env.PATHOMASTER_OWNER_EMAIL.trim().toLowerCase():'';
export const isOwnerEmail=(env,email)=>Boolean(getOwnerEmail(env)&&email?.toLowerCase()===getOwnerEmail(env));
const binding='ENAM_BANK_KEY_REV45';
const bytes=text=>Uint8Array.from(atob(text),c=>c.charCodeAt(0));
const headers={'Cache-Control':'private, no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'};
export async function enamRequest(req,env,{uid,email}) {
 if(!uid)return Response.json({}, {status:401,headers});
 if(!isOwnerEmail(env,email))return Response.json({}, {status:404,headers});
 if(req.method!=='GET')return Response.json({}, {status:405,headers});
 if(!env[binding])return Response.json({}, {status:503,headers});
 try {
   const secret=await crypto.subtle.importKey('raw',bytes(env[binding]),'AES-GCM',false,['decrypt']);
   const data=bytes(encrypted);
   const payload=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},secret,data.slice(12));
   const body=new Blob([payload]).stream().pipeThrough(new DecompressionStream('gzip'));
   return new Response(body,{headers:{...headers,'Content-Type':'application/json; charset=utf-8'}});
 }catch{return Response.json({}, {status:503,headers});}
}
