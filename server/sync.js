const privateHeaders={'Cache-Control':'private, no-store'};
const reply=(body,status=200)=>Response.json(body,{status,headers:privateHeaders});
const PLAIN_LIMIT=12_000_000;
const PACKED_LIMIT=16_000_000;
const EXPANDED_LIMIT=36_000_000;
const PACKED='application/gzip';
const MARKER='gzip:';
const TOO_LARGE='La biblioteca aún supera el límite de sincronización. Tus cambios siguen en este navegador. Exporta un respaldo completo desde Ajustes y respaldo.';

class TooLarge extends Error{}
async function readLimited(stream,max){
 if(!stream)return [];
 const reader=stream.getReader(),chunks=[];
 let size=0;
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   size+=value.byteLength;
   if(size>max){await reader.cancel().catch(()=>{});throw new TooLarge();}
   chunks.push(value);
  }
  return chunks;
 }finally{reader.releaseLock();}
}
function textOf(chunks){
 const decoder=new TextDecoder('utf-8',{fatal:true});
 return chunks.map(chunk=>decoder.decode(chunk,{stream:true})).join('')+decoder.decode();
}
function base64(chunk){
 let binary='';
 for(let i=0;i<chunk.length;i+=8192)binary+=String.fromCharCode(...chunk.subarray(i,i+8192));
 return btoa(binary);
}
function* encodeParts(chunks){
 yield MARKER;
 // Keep rows independently decodable and batches below the size of the snapshot.
 const part=new Uint8Array(96000);
 let used=0;
 for(const chunk of chunks){
  for(let i=0;i<chunk.length;){
   const take=Math.min(part.length-used,chunk.length-i);
   part.set(chunk.subarray(i,i+take),used);used+=take;i+=take;
   if(used===part.length){yield base64(part);used=0;}
  }
 }
 if(used)yield base64(part.subarray(0,used));
}
function decodeParts(results){
 let i=1;
 return new ReadableStream({pull(controller){
  if(i>=results.length){controller.close();return;}
  controller.enqueue(Uint8Array.from(atob(results[i++].content),c=>c.charCodeAt(0)));
 }});
}
function decodeGzip(stream){return stream.pipeThrough(new DecompressionStream('gzip'));}
function jsonEnvelope(stream,version){
 const encoder=new TextEncoder(),reader=stream.getReader();let opened=false;
 return new ReadableStream({
  async pull(controller){
   if(!opened){opened=true;controller.enqueue(encoder.encode('{"version":'+JSON.stringify(version)+',"data":'));return;}
   const {done,value}=await reader.read();
   if(done){controller.enqueue(encoder.encode('}'));controller.close();}
   else controller.enqueue(value);
  },
  cancel(reason){return reader.cancel(reason);}
 });
}
export async function syncRequest(req,env,uid,{progress=false}={}){
 const heads=progress?'sync_progress_heads':'sync_heads',parts=progress?'sync_progress_parts':'sync_parts';
 const sql=(q,...v)=>env.DB.prepare(q).bind(...v);
 if(req.method==='GET'){
  const {results}=await sql(`SELECT h.version,p.content FROM ${heads} h JOIN ${parts} p ON p.uid=h.uid AND p.version=h.version WHERE h.uid=? ORDER BY p.part`,uid).all();
  if(!results.length)return reply({version:null,data:null});
  const version=results[0].version;
  if(results[0].content===MARKER){
   const stream=decodeParts(results);
   if(req.headers.get('Accept')===PACKED)return new Response(stream,{headers:{...privateHeaders,'Content-Type':PACKED,'X-Pathomaster-Sync-Version':version}});
   return new Response(jsonEnvelope(decodeGzip(stream),version),{headers:{...privateHeaders,'Content-Type':'application/json'}});
  }
  return reply({version,data:JSON.parse(results.map(r=>r.content).join(''))});
 }
 if(req.method!=='POST'||req.headers.get('Origin')!==new URL(req.url).origin)return reply({error:'Solicitud no autorizada'},403);
 const packed=req.headers.get('Content-Type')===PACKED;
 let chunks,baseVersion,d;
 try{
  if(packed){
   const header=req.headers.get('X-Pathomaster-Sync-Version');
   if(header!=='none'&&!/^[0-9a-f-]{36}$/i.test(header||''))return reply({error:'Versión inválida'},400);
   baseVersion=header==='none'?null:header;
   chunks=await readLimited(req.body,PACKED_LIMIT);
   d=JSON.parse(textOf(await readLimited(decodeGzip(new Blob(chunks).stream()),EXPANDED_LIMIT)));
  }else{
   const body=JSON.parse(textOf(await readLimited(req.body,PLAIN_LIMIT)));
   baseVersion=body?.version;d=body?.data;
  }
 }catch(e){return e instanceof TooLarge?reply({error:TOO_LARGE},413):reply({error:'Formato inválido'},400);}
 if(!d||d.schemaVersion!==1||!Array.isArray(d.questions)||!Array.isArray(d.attempts)||!d.cards||!d.settings)return reply({error:'Datos incompletos'},400);
 if(progress&&(d.questions.length!==0||Object.keys(d).some(key=>!['schemaVersion','questions','attempts','cards','settings','settingsUpdatedAt','rapidRuns'].includes(key))))return reply({error:'El canal de progreso no admite material de estudio.'},400);
 const head=await sql(`SELECT version FROM ${heads} WHERE uid=?`,uid).first();
 if((head?.version??null)!==baseVersion)return reply({error:'Otro dispositivo actualizó el progreso'},409);
 const version=crypto.randomUUID(),statements=[];
 const advance=()=>sql(`INSERT INTO ${heads}(uid,version) VALUES(?,?) ON CONFLICT(uid) DO UPDATE SET version=excluded.version WHERE ${heads}.version=?`,uid,version,baseVersion);
 const discard=()=>sql(`DELETE FROM ${parts} WHERE uid=? AND version=?`,uid,version).run();
 let committed;
 if(packed){
  // Stage private chunks in small batches. No reader sees them until advancing the head.
  let promoting=false;
  try{
   let index=0;
   for(const part of encodeParts(chunks)){
    statements.push(sql(`INSERT INTO ${parts}(uid,version,part,content) VALUES(?,?,?,?)`,uid,version,index++,part));
    if(statements.length===6)await env.DB.batch(statements.splice(0));
   }
   if(statements.length)await env.DB.batch(statements);
   promoting=true;
   committed=(await advance().run()).meta.changes;
  }catch{
   // The final write might have reached D1 even if the caller lost the response.
   // Never delete staged parts if that version was already promoted.
   if(!promoting){try{await discard();}catch{}}
   return reply({error:'No se pudo guardar la copia. Tus cambios se conservan en este navegador.'},503);
  }
 }else{
  const content=JSON.stringify(d);
  for(let i=0;i<content.length;i+=100000)statements.push(sql(`INSERT INTO ${parts}(uid,version,part,content) VALUES(?,?,?,?)`,uid,version,i/100000,content.slice(i,i+100000)));
  const result=await env.DB.batch([...statements,advance()]);
  committed=result.at(-1).meta.changes;
 }
 if(!committed){await discard();return reply({error:'Conflicto de sincronización'},409);}
 if(progress&&baseVersion!==null){
  // Readers select the head and its parts in one query; old progress snapshots need not accumulate.
  try{await sql(`DELETE FROM ${parts} WHERE uid=? AND version=?`,uid,baseVersion).run();}catch{}
 }
 return reply({version});
}
