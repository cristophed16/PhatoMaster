// A legacy import can have a different ID. Match only equivalent prompts and
// options, never topics, and never use an ambiguous signature as an alias.
const fold=value=>String(value??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().replace(/[^a-z0-9]/g,'');
export async function enamMemberKey(q){
 const options=q.options||q.o||q.opts||[];
 const signature=JSON.stringify([fold(q.prompt??q.q??q.p??q.stem),Array.from(options,fold).sort()]);
 const bytes=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(signature)));
 return Array.from(bytes.subarray(0,16),x=>x.toString(16).padStart(2,'0')).join('');
}
export async function enamMembers(rows){
 const ids=new Set(),members=[];
 for(let start=0;start<rows.length;start+=100){
  const batch=await Promise.all(rows.slice(start,start+100).map(async q=>{
   if(typeof q.id!=='string'||!q.id||ids.has(q.id))throw Error('Identificador ENAM duplicado o ausente');
   ids.add(q.id);return [q.id,await enamMemberKey(q),String(q.chapter??'')];
  }));
  members.push(...batch);
 }
 return members;
}
