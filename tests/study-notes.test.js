import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {studyNotesRequest,NOTE_LIMITS} from '../server/study-notes.js';
function d1(){
 const db=new DatabaseSync(':memory:');db.exec(readFileSync('drizzle/0009_study_notes.sql','utf8').replaceAll('--> statement-breakpoint',''));
 const stmt=(q,args)=>{const s=db.prepare(q);return {run:async()=>({meta:s.run(...args)}),first:async()=>s.get(...args),all:async()=>({results:s.all(...args)})};};
 return {db,DB:{prepare(q){return {bind(...args){return stmt(q,args);}};},async batch(ops){return Promise.all(ops.map(o=>o.all()));}}};
}
const origin='https://pm.test';
const get=(env,uid,query)=>studyNotesRequest(new Request(origin+'/api/notes?'+new URLSearchParams(query)),env,uid).then(async r=>({status:r.status,body:await r.json()}));
const post=(env,uid,body,now,extra={})=>studyNotesRequest(new Request(origin+'/api/notes',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...extra},body:JSON.stringify(body)}),env,uid,now).then(async r=>({status:r.status,body:await r.json()}));
const Q='enam-'+'a'.repeat(32);

test('notes are private to their author and survive unmarking',async()=>{
 const {DB}=d1(),env={DB};
 assert.equal((await post(env,'ana',{action:'mark',qid:Q},1000)).status,200);
 const saved=await post(env,'ana',{action:'save-note',qid:Q,body:'**Perla**: rubor = eritema',base:0},2000);
 assert.equal(saved.body.updated,2000);
 assert.equal((await post(env,'ana',{action:'unmark',qid:Q},3000)).status,200);
 const mine=await get(env,'ana',{qid:Q});
 assert.equal(mine.body.note.body,'**Perla**: rubor = eritema');
 assert.equal(mine.body.marked,false);
 const other=await get(env,'beto',{qid:Q});
 assert.equal(other.body.note,null);
 assert.deepEqual((await get(env,'beto',{list:'notes'})).body.items,[]);
 assert.equal((await get(env,'ana',{list:'notes'})).body.items[0].excerpt,'**Perla**: rubor = eritema');
 // Another account cannot overwrite or delete it.
 await post(env,'beto',{action:'delete-note',qid:Q},4000);
 assert.equal((await get(env,'ana',{qid:Q})).body.note.body,'**Perla**: rubor = eritema');
});

test('a stale device gets a conflict instead of overwriting a newer note',async()=>{
 const {DB}=d1(),env={DB};
 await post(env,'ana',{action:'save-note',qid:Q,body:'versión móvil',base:0},1000);
 await post(env,'ana',{action:'save-note',qid:Q,body:'versión escritorio',base:1000},2000);
 const stale=await post(env,'ana',{action:'save-note',qid:Q,body:'edición vieja',base:1000},3000);
 assert.equal(stale.status,409);
 assert.equal(stale.body.conflict.body,'versión escritorio');
 const forced=await post(env,'ana',{action:'save-note',qid:Q,body:'edición vieja',base:1000,force:true},3000);
 assert.equal(forced.status,200);
 assert.equal((await post(env,'ana',{action:'save-note',qid:Q,body:'   ',base:forced.body.updated},4000)).body.updated,0);
 assert.equal((await get(env,'ana',{qid:Q})).body.note,null);
});

test('collections group questions without owning them',async()=>{
 const {DB,db}=d1(),env={DB};
 const made=await post(env,'ana',{action:'create-collection',name:'  Cardio   ENAM '},1000);
 assert.equal(made.body.name,'Cardio ENAM');
 const id=made.body.id;
 await post(env,'ana',{action:'add-item',id,qid:Q},1100);
 await post(env,'ana',{action:'add-item',id,qid:Q},1200);
 const two=await post(env,'ana',{action:'create-collection',name:'Repaso'},1300);
 await post(env,'ana',{action:'add-item',id:two.body.id,qid:Q},1400);
 await post(env,'ana',{action:'mark',qid:Q},1500);
 await post(env,'ana',{action:'save-note',qid:Q,body:'nota',base:0},1600);
 assert.deepEqual((await get(env,'ana',{qid:Q})).body.in.sort(),[id,two.body.id].sort());
 assert.equal((await post(env,'beto',{action:'add-item',id,qid:'otra'},1700)).status,404);
 assert.equal((await post(env,'beto',{action:'rename-collection',id,name:'mía'},1700)).status,404);
 assert.equal((await post(env,'ana',{action:'rename-collection',id,name:'Cardiología'},1800)).status,200);
 assert.equal((await post(env,'ana',{action:'delete-collection',id},1900)).status,200);
 const after=await get(env,'ana',{qid:Q});
 assert.deepEqual(after.body.in,[two.body.id]);
 assert.equal(after.body.marked,true);
 assert.equal(after.body.note.body,'nota');
 assert.equal(db.prepare('SELECT count(*) n FROM study_collection_items WHERE collection_id=?').get(id).n,0);
});

test('lists paginate with a stable cursor',async()=>{
 const {DB}=d1(),env={DB};
 for(let i=0;i<NOTE_LIMITS.page+5;i++)await post(env,'ana',{action:'mark',qid:'q-'+i},1000+i);
 const first=await get(env,'ana',{list:'marks'});
 assert.equal(first.body.items.length,NOTE_LIMITS.page);
 const second=await get(env,'ana',{list:'marks',cursor:first.body.cursor});
 assert.equal(second.body.items.length,5);
 assert.equal(second.body.cursor,null);
 assert.equal(new Set([...first.body.items,...second.body.items].map(i=>i.qid)).size,NOTE_LIMITS.page+5);
});

test('requests are validated and the feature can be switched off',async()=>{
 const {DB}=d1(),env={DB};
 assert.equal((await post(env,'ana',{action:'mark',qid:'<script>'},1)).status,400);
 assert.equal((await post(env,'ana',{action:'save-note',qid:Q,body:'x'.repeat(NOTE_LIMITS.body+1)},1)).status,400);
 assert.equal((await post(env,'ana',{action:'mark',qid:Q},1,{Origin:'https://evil.test'})).status,403);
 assert.equal((await post(env,'ana',{action:'create-collection',name:'x'.repeat(NOTE_LIMITS.collectionName+1)},1)).status,400);
 assert.equal((await get({DB,STUDY_NOTES:'off'},'ana',{qid:Q})).status,503);
 const image=await studyNotesRequest(new Request(origin+'/api/notes/image?id=x'),env,'ana');
 assert.equal(image.status,503);
 assert.equal((await image.json()).error,'images-off');
 assert.equal((await get(env,'ana',{qid:Q})).body.images,false);
});

test('note images (R2 prepared, off by default) are owner-only and orphans are removed',async()=>{
 const {DB}=d1(),store=new Map();
 const NOTE_IMAGES={async put(k,v){store.set(k,v);},async get(k){return store.has(k)?{body:store.get(k)}:null;},async delete(keys){for(const k of keys)store.delete(k);}};
 assert.equal((await get({DB,NOTE_IMAGES},'ana',{qid:Q})).body.images,false,'binding alone does not enable it');
 const env={DB,NOTE_IMAGES,NOTE_IMAGES_ENABLED:'on'};
 const put=(query,type,bytes,uid='ana',now=1000)=>studyNotesRequest(new Request(origin+'/api/notes/image?'+new URLSearchParams(query),{method:'PUT',headers:{Origin:origin,'Content-Type':type},body:new Uint8Array(bytes)}),env,uid,now);
 assert.equal((await put({qid:Q,role:'full'},'image/svg+xml',10)).status,400);
 assert.equal((await put({qid:Q,role:'full'},'image/webp',NOTE_LIMITS.imageBytes+1)).status,413);
 const full=await (await put({qid:Q,role:'full'},'image/png',2000)).json();
 assert.equal((await put({qid:Q,role:'thumb',id:full.id},'image/webp',300)).status,200);
 assert.equal((await put({qid:Q,role:'thumb',id:full.id},'image/webp',300,'beto')).status,404);
 const read=(uid,size)=>studyNotesRequest(new Request(origin+'/api/notes/image?'+new URLSearchParams({id:full.id,size})),env,uid);
 assert.equal((await read('ana','full')).headers.get('Content-Type'),'image/png');
 assert.equal((await read('beto','thumb')).status,404);
 // Saved without the reference inside the grace period: kept (upload may precede the save).
 await post(env,'ana',{action:'save-note',qid:Q,body:'sin imagen',base:0},1500);
 assert.equal(store.size,2);
 const kept=await post(env,'ana',{action:'save-note',qid:Q,body:`![](img:${full.id})`,base:1500},1000+NOTE_LIMITS.orphanGraceMs*2);
 assert.equal(store.size,2);
 await post(env,'ana',{action:'save-note',qid:Q,body:'ya sin imagen',base:kept.body.updated},1000+NOTE_LIMITS.orphanGraceMs*3);
 assert.equal(store.size,0);
});
