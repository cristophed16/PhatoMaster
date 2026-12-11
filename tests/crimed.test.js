import test from 'node:test';
import assert from 'node:assert/strict';
import {installCrimedBank,hasCrimedBank,withOwnerCrimed,CRIMED_BANK_REVISION} from '../src/core/installCrimed.js';
import {CRIMED_ALL,CRIMED_CASES,crimedSpecialties,isCrimed,withQuestionScope} from '../src/core/crimed.js';
import {buildNewQueue,unansweredQuestions} from '../src/core/scheduler.js';
import {getErrorBank} from '../src/core/errorBank.js';
import {mergeStates} from '../src/core/sync.js';
import {crimedPayload} from './fixtures/crimed-sample.js';

const oldBank={id:'enam-original',options:['Una','Otra'],answer:0,book:'ENAM 2025',chapter:'3'};
const local={questions:[oldBank],attempts:[],cards:{},settings:{retention:.9},enamBankRevision:24};
test('CRIMED installs once with stable IDs and retains original ENAM content, history and revision',async()=>{
 const payload={...crimedPayload(),version:CRIMED_BANK_REVISION};
 const attempts=[{id:'old',questionId:oldBank.id,at:'2026-12-04T12:00:00Z',correct:false,rating:1}],cards={x:{dueAt:'2026-12-05'}};
 const base={...local,attempts,cards};
 const loaded=await withOwnerCrimed(local,async x=>x,async()=>Response.json(payload),async()=>base);
 assert.equal(loaded.questions.length,302);
 assert.equal(loaded.enamBankRevision,24);
 assert.equal(loaded.crimedBankRevision,CRIMED_BANK_REVISION);
 assert.equal(loaded.attempts,attempts);
 assert.equal(loaded.cards,cards);
 assert.equal(loaded.questions[0],oldBank);
 assert.equal(installCrimedBank(loaded,payload),loaded);
 assert.throws(()=>installCrimedBank(base,{...payload,questions:payload.questions.slice(1)}));
 const merged=await mergeStates(base,loaded);
 assert.equal(merged.crimedBankRevision,CRIMED_BANK_REVISION);
 assert.equal(merged.enamBankRevision,24);
 assert.ok(hasCrimedBank(merged));
});
test('Scopes never mix CRIMED with ENAM, and linked cases keep their order',()=>{
 const combined=installCrimedBank(local,crimedPayload());
 assert.equal(crimedSpecialties(combined).length,6);
 assert.deepEqual(buildNewQueue(combined,{chapter:'all'}),[oldBank.id]);
 assert.deepEqual(buildNewQueue(combined,{chapter:'enam:all'}),[oldBank.id]);
 assert.equal(unansweredQuestions(combined,CRIMED_ALL).length,295);
 const attempts=[{id:'ped-attempt',questionId:'crimed-2026-pe-01',at:'2026-12-04T12:00:00Z',rating:1,correct:false},{id:'enam-attempt',questionId:oldBank.id,at:'2026-12-04T12:00:00Z',rating:1,correct:false}];
 const started={...combined,attempts};
 for(const mode of ['written','exam','rapid']){
  const q=buildNewQueue(started,{chapter:'crimed:ped',mode,limit:50});
  assert.equal(q.length,50);assert.ok(q.every(id=>id.startsWith('crimed-2026-pe-')&&id!=='crimed-2026-pe-01'));
 }
 assert.deepEqual(buildNewQueue(started,{chapter:CRIMED_CASES,mode:'exam',limit:6}),Array.from({length:6},(_,i)=>'crimed-2026-px-0'+(i+1)));
 assert.deepEqual(getErrorBank(withQuestionScope(started,isCrimed),{now:new Date('2026-12-05T12:00:00Z')}).records.map(q=>q.id),['crimed-2026-pe-01']);
 assert.deepEqual(getErrorBank(withQuestionScope(started,q=>!isCrimed(q)),{now:new Date('2026-12-05T12:00:00Z')}).records.map(q=>q.id),[oldBank.id]);
});

test('CRIMED revision merges clinical edits independently of renamed chapter and preserves answer order, IDs and progress',async()=>{
 const v1=crimedPayload(),first=v1.questions[0];
 const q={...first,prompt:'Enunciado revisado de ejemplo.',options:[...first.options],provenance:{...first.provenance,crimedRevision:2,textRevision:2}};
 const old=installCrimedBank(local,v1);
 const modified={...old,questions:old.questions.map(x=>x.id===q.id?{...x,chapterTitle:'Mi nombre de capítulo',images:['data:image/png;base64,eA=='],updatedAt:'2027-12-08'}:x),rapidRuns:[]};
 const v2={...v1,version:2,questions:[q,...v1.questions.slice(1)]};
 const reviewed=installCrimedBank(modified,v2);
 const updated=reviewed.questions.find(x=>x.id===q.id);
 assert.equal(reviewed.crimedBankRevision,2);
 assert.equal(updated.prompt,q.prompt);
 assert.equal(updated.answer,first.answer);
 assert.equal(updated.chapterTitle,'Mi nombre de capítulo');
 assert.deepEqual(updated.images,['data:image/png;base64,eA==']);
 assert.equal(reviewed.questions[0],oldBank);
 assert.equal(reviewed.attempts,old.attempts);
 const remote=installCrimedBank(old,v2);
 const synced=await mergeStates(modified,remote);
 assert.equal(synced.questions.find(x=>x.id===q.id).prompt,q.prompt);
 assert.equal(synced.questions.find(x=>x.id===q.id).chapterTitle,'Mi nombre de capítulo');
 const differentKey=installCrimedBank(modified,{...v2,questions:[{...q,answer:(first.answer+1)%first.options.length},...v1.questions.slice(1)]});
 assert.equal(differentKey.questions.find(x=>x.id===q.id).prompt,first.prompt);
});

test('CRIMED r3 updates a later specialty without reverting the earlier reviewed rows',async()=>{
 const payload=crimedPayload();
 const change=(q,rev)=>({...q,prompt:'Enunciado de prueba con revisión '+rev,provenance:{...q.provenance,crimedRevision:rev}});
 const oldQuestion=change(payload.questions[0],2),newQuestion=change(payload.questions[1],3);
 const v2={...payload,version:2,questions:[oldQuestion,...payload.questions.slice(1)]};
 const initial=installCrimedBank(local,v2);
 const active={...initial,attempts:[{id:'example',questionId:newQuestion.id,correct:true}]};
 const v3={...payload,version:3,questions:[oldQuestion,newQuestion,...payload.questions.slice(2)]};
 const upgraded=installCrimedBank(active,v3);
 assert.equal(upgraded.crimedBankRevision,3);
 assert.equal(upgraded.attempts,active.attempts);
 assert.equal(upgraded.questions.find(q=>q.id===oldQuestion.id).prompt,oldQuestion.prompt);
 assert.equal(upgraded.questions.find(q=>q.id===newQuestion.id).prompt,newQuestion.prompt);
 assert.equal(installCrimedBank(upgraded,v2),upgraded);
});
