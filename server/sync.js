const privateHeaders={'Cache-Control':'private, no-store'};
const reply=(body,status=200)=>Response.json(body,{status,headers:privateHeaders});
const PLAIN_LIMIT=12_000_000;
const PACKED_LIMIT=16_000_000;
const EXPANDED_LIMIT=36_000_000;
const PACKED='application/gzip';
const MARKER='gzip:';
const VERSION_BYTES=37;
const STORE_TYPE='pathomaster-sync-v1';
const DB_FULL='El servidor se quedó sin espacio. Tu progreso sigue en este navegador. Exporta un respaldo completo.';
const databaseFull=e=>/Exceeded maximum DB size|maximum account storage limit/i.test(e?.message||'');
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
// Opaque object names, isolated by authenticated account and channel. The R2
// bucket never serves an object through a public static or generic file route.
async function backupKey(uid,progress){
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(uid)));
 return 'sync/v1/'+(progress?'progress':'library')+'/'+Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');
}
function objectVersion(object){
 const meta=object?.customMetadata;
 if(meta?.type!==STORE_TYPE||!/^[-0-9a-f]{36}$/i.test(meta.version||'')||!['gzip','json'].includes(meta.format))
  throw Error('Unexpected sync object metadata');
 return meta;
}
async function readObject(req,store,key){
 const known=req.headers.get('If-None-Match');
 if(known){
  const head=await store.head(key);
  if(!head)return null;
  if(known==='"'+objectVersion(head).version+'"')return new Response(null,{status:304,headers:{...privateHeaders,ETag:known}});
 }
 const object=await store.get(key,{range:{offset:VERSION_BYTES}});
 if(!object)return null;
 const {version,format}=objectVersion(object),stream=object.body;
 if(!stream)throw Error('Missing sync object body');
 if(format==='gzip'){
  if(req.headers.get('Accept')===PACKED)return new Response(stream,{headers:{...privateHeaders,'Content-Type':PACKED,'X-Pathomaster-Sync-Version':version}});
  return new Response(jsonEnvelope(decodeGzip(stream),version),{headers:{...privateHeaders,'Content-Type':'application/json'}});
 }
 return new Response(jsonEnvelope(stream,version),{headers:{...privateHeaders,'Content-Type':'application/json'}});
}
async function saveObject(store,key,baseVersion,legacyHead,packed,chunks,validated){
 const current=await store.head(key);
 if((current?objectVersion(current).version:(await legacyHead())?.version??null)!==baseVersion)return reply({error:'Otro dispositivo actualizó el progreso'},409);
 // Embed the new revision to make the storage ETag distinct even when a
 // previously saved payload is posted again. Only the owner can update it.
 const version=crypto.randomUUID();
 const compare=current?new Headers({'If-Match':current.httpEtag}):new Headers({'If-None-Match':'*'});
 const blob=new Blob([version+'\n',...(packed?chunks:[JSON.stringify(validated)])]);
 const result=await store.put(key,blob,{onlyIf:compare,customMetadata:{type:STORE_TYPE,version,format:packed?'gzip':'json'}});
 if(!result)return reply({error:'Conflicto de sincronización'},409);
 return reply({version});
}
const temporaryCopyError=()=>reply({error:'No se pudo sincronizar ahora. Tus cambios se conservan en este navegador.'},503);

export async function syncRequest(req,env,uid,{progress=false}={}){
 const heads=progress?'sync_progress_heads':'sync_heads',parts=progress?'sync_progress_parts':'sync_parts';
 const sql=(q,...v)=>env.DB.prepare(q).bind(...v);
 const store=env.SYNC_BACKUPS;
 const legacyHead=()=>sql(`SELECT version FROM ${heads} WHERE uid=?`,uid).first();
 const key=store?await backupKey(uid,progress):null;
 if(req.method==='GET'){
  if(store)try{
   const response=await readObject(req,store,key);
   if(response)return response;
  }catch{return temporaryCopyError();}
  const known=req.headers.get('If-None-Match');
  if(known&&/^"[0-9a-f-]{36}"$/i.test(known)){
   const head=await sql(`SELECT version FROM ${heads} WHERE uid=?`,uid).first();
   if(head?.version===known.slice(1,-1))return new Response(null,{status:304,headers:{...privateHeaders,ETag:known}});
  }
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
 if(store)try{
  const response=await saveObject(store,key,baseVersion,legacyHead,packed,chunks,d);
  if(response.ok)console.info(progress?'pathomaster_sync_progress_saved':'pathomaster_sync_library_saved');
  return response;
 }catch{
  console.error(progress?'pathomaster_sync_progress_store_unavailable':'pathomaster_sync_library_store_unavailable');
  return temporaryCopyError();
 }
 const head=await legacyHead();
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
  }catch(error){
   // The final write might have reached D1 even if the caller lost the response.
   // Never delete staged parts if that version was already promoted.
   if(!promoting){try{await discard();}catch{}}
   return reply({error:databaseFull(error)?DB_FULL:'No se pudo guardar la copia. Tus cambios se conservan en este navegador.'},503);
  }
 }else{
  const content=JSON.stringify(d);
  for(let i=0;i<content.length;i+=100000)statements.push(sql(`INSERT INTO ${parts}(uid,version,part,content) VALUES(?,?,?,?)`,uid,version,i/100000,content.slice(i,i+100000)));
  try{
   const result=await env.DB.batch([...statements,advance()]);
   committed=result.at(-1).meta.changes;
  }catch(error){
   if(!databaseFull(error))throw error;
   return reply({error:DB_FULL},503);
  }
 }
 if(!committed){await discard();return reply({error:'Conflicto de sincronización'},409);}
 if(baseVersion!==null){
  // Only retire the exact backup successfully replaced by this write; other staged versions might still be in flight.
  try{await sql(`DELETE FROM ${parts} WHERE uid=? AND version=?`,uid,baseVersion).run();}catch{}
 }
 return reply({version});
}

export async function readDuelStudyIds(env,people,available){
 const seen=new Set(),read=new Request('https://pathomaster.internal/sync');
 // Read only the existing private snapshot. Nothing is shared with rivals.
 // Older accounts without a standalone progress snapshot use the legacy backup.
 for(const uid of people){
  let result=null;
  for(const [table,progress] of [['sync_progress_heads',true],['sync_heads',false]]){
   if(!available.has(table))continue;
   const response=await syncRequest(read,env,uid,{progress});
   if(!response.ok)throw Error('No se pudo comprobar el progreso sincronizado.');
   const body=await response.json();
   if(body.data){result=body.data;break;}
  }
  if(!result)continue;
  for(const a of result.attempts||[])if(typeof a?.questionId==='string')seen.add(a.questionId);
  for(const run of result.rapidRuns||[])for(const a of run.answers||[])if(typeof a?.questionId==='string')seen.add(a.questionId);
  for(const [id,card] of Object.entries(result.cards||{}))if(card?.reps>0||card?.last_review||card?.lastReview)seen.add(id);
 }
 return seen;
}
