import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {librarySharing} from '../server/library-sharing.js';
import {sharedQuestion,tokenFromHash} from '../server/share-question.js';
import {installSharedLibrary,readSharedLibrary} from '../src/core/library-share-client.js';
const OWNER_EMAIL='owner@example.org';

const sample={
 id:'private-id',book:'Apuntes',chapter:'C1',chapterTitle:'Capítulo',number:1,topic:'Repaso',concept:'Concepto',
 prompt:'Una pregunta de prueba con texto suficiente.',options:['A','B'],answer:0,images:[],originalExplanation:'La fuente impresa.',
 addedExplanation:'Apunte privado',attempts:[{answerText:'Mi respuesta'}],cards:{},progress:100,notes:'Nota privada',
 provenance:{sourceFile:'/private/foo',label:'Privado',author:'Mi nombre'},distractors:['Por A','Por B'],
};

test('only selected content can be claimed by signed-in invitees; revocation and expiry stop downloads',async()=>{
 const db=new DatabaseSync(':memory:');db.exec(readFileSync('drizzle/0005_library_share.sql','utf8'));
 const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {run:()=>({meta:s.run(...args)}),first:()=>s.get(...args),all:()=>({results:s.all(...args)})};}}},async batch(ops){return Promise.all(ops.map(o=>o.run()));}};
 const owner={uid:'owner',email:OWNER_EMAIL},guest={uid:'guest',email:'guest@example.org'};
 const req=(body=null,origin='https://app.test')=>new Request('https://app.test/api/library-sharing',body?{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
 const fake=(kind)=>async()=>Response.json({format:'pathomaster-'+kind,questions:[]});
 const call=(person,body,now=1000,origin)=>librarySharing(req(body,origin),{DB,PATHOMASTER_OWNER_EMAIL:OWNER_EMAIL},person,{now,loadEnam:fake('enam'),loadCrimed:fake('crimed')});
 assert.equal((await call({}, {action:'claim',token:'f'.repeat(64)})).status,401);
 assert.equal((await call(guest,{action:'create',confirm:true,questions:[sample]})).status,403);
 assert.equal((await call(owner,{action:'create',questions:[sample]})).status,400);
 const create=await call(owner,{action:'create',confirm:true,questions:[sample],attempts:[{private:true}],settings:{privateProfile:'Owner'}});
 assert.equal(create.status,201);const info=await create.json();const token=tokenFromHash(info.hash);
 assert.equal(token.length,64);assert.equal(db.prepare('SELECT token_hash FROM library_shares').get().token_hash===token,false);
 const wrong=await call(guest,{action:'bank',bank:'crimed',token:'f'.repeat(64)});assert.equal(wrong.status,404);
 assert.equal((await call(guest,{action:'claim',token},1000,'https://wrong.test')).status,403);
 const download=await call(guest,{action:'claim',token});assert.equal(download.status,200);assert.equal(download.headers.get('Cache-Control'),'private, no-store');
 const body=await download.json();
 assert.deepEqual(Object.keys(body),['questions']);
 assert.match(body.questions[0].id,/^shared-[a-f0-9]{32}$/);
 assert.equal(body.questions[0].addedExplanation,'');assert.equal(body.questions[0].provenance.label,'Biblioteca compartida');
 assert.doesNotMatch(JSON.stringify(body),/Mi respuesta|Apunte privado|Mi nombre|Notas|private-id|privateProfile|\/private\//);
 assert.equal((await call(guest,{action:'bank',bank:'crimed',token})).status,200);
 assert.equal((await call(guest,{action:'claim',token},info.expires)).status,404);
 assert.equal((await call(guest,{action:'revoke',id:info.id})).status,403);
 assert.equal((await call(owner,{action:'revoke',id:info.id})).status,200);
 assert.equal((await call(guest,{action:'bank',bank:'enam',token})).status,404);
 assert.equal((await call(guest,{action:'claim',token})).status,404);
 assert.equal(db.prepare('SELECT count(*) total FROM library_share_parts').get().total,0);
 db.close();
});

test('installing a shared library adds ENAM and CRIMED separately without changing the invitee progress or settings',async()=>{
 const original={...sharedQuestion(sample),id:'learner-local'};
 const shared={...sharedQuestion(sample),id:'shared-'+'a'.repeat(32)};
 const enam={...sharedQuestion(sample),id:'enam-'+'3'.repeat(32),book:'ENAM 2025',chapter:'3',provenance:{bank:'ENAM 2025',label:'ENAM'}};
 const ids=[['mi','mi',55],['ped','pe',50],['cir','ci',50],['go','go',50],['ps','pb',50],['tr','tr',46]];
 const questions=ids.flatMap(([chapter,tag,n])=>Array.from({length:n},(_,i)=>({...sharedQuestion(sample),id:'crimed-2026-'+tag+'-'+String(i+1).padStart(2,'0'),book:'CRIMED 2026',chapter,provenance:{bank:'CRIMED 2026',label:'CRIMED'}})));
 const results={claim:{questions:[shared]},enam:{format:'pathomaster-enam',version:45,questions:[enam]},crimed:{format:'pathomaster-crimed',version:1,questions}};
 const loaded=await readSharedLibrary('a'.repeat(64),async b=>results[b.bank??b.action]);
 const originalData={questions:[original],cards:{'learner-local':{reps:1}},attempts:[{questionId:'learner-local'}],settings:{sessionSize:5},rapidRuns:[{id:'own-run'}]};
 const installed=installSharedLibrary(originalData,loaded);
 assert.ok(installed.questions.some(q=>q.id===enam.id));
 assert.equal(installed.questions.filter(q=>q.book==='CRIMED 2026').length,301);
 assert.ok(installed.questions.some(q=>q.id===shared.id));
 for(const k of ['cards','attempts','settings','rapidRuns'])assert.equal(installed[k],originalData[k]);
 assert.equal(installSharedLibrary(installed,loaded).questions.length,installed.questions.length);
});
