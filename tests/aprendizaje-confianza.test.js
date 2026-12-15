import test from 'node:test';
import assert from 'node:assert/strict';
import {errorBankQueue,getErrorBank,isConfidentMiss} from '../src/core/errorBank.js';
import {beginLibraryReevaluation,libraryLearningSummary,recordInitialChoice,recordRetrospectiveConfidence,createLibraryLearningState} from '../src/core/libraryLearning.js';

const q=id=>({id,chapterTitle:'Pediatría',prompt:'Pregunta '+id,options:['a','b','c'],answer:0});
const at=day=>day+'T14:00:00Z';
const miss=(id,questionId,day,rest={})=>({id,questionId,at:at(day),correct:false,rating:1,...rest});
const bank=(attempts,now='2026-03-02')=>getErrorBank({questions:['a','b','c','d'].map(q),attempts},{now:at(now),timeZone:'America/Lima'});

test('un error se considera de alta seguridad con «muy seguro» o ≥80 % declarado',()=>{
 assert.equal(isConfidentMiss({retrospectiveConfidence:'verySure'}),true);
 assert.equal(isConfidentMiss({retrospectiveConfidence:'sure',confidence:95}),false);
 assert.equal(isConfidentMiss({retrospectiveConfidence:'unknown',confidence:95}),true,'a missing/invalid categorical valuation falls back to the stored probability');
 assert.equal(isConfidentMiss({confidence:80}),true);
 assert.equal(isConfidentMiss({confidence:79}),false);
 assert.equal(isConfidentMiss({}),false);
});

test('los errores cometidos con mucha seguridad van primero en el repaso, sin cambiar los demás',()=>{
 const b=bank([
  miss('1','a','2026-03-01'),miss('2','a','2026-02-20'),
  miss('3','b','2026-03-01',{confidence:90}),
  miss('4','c','2026-03-01',{retrospectiveConfidence:'verySure'}),
 ]);
 assert.deepEqual(b.due.map(r=>r.id).slice(0,2).sort(),['b','c']);
 assert.equal(b.due[2].id,'a');
 assert.deepEqual(b.confident.map(r=>r.id).sort(),['b','c']);
 assert.deepEqual(errorBankQueue(b,{kind:'confident'}).sort(),['b','c']);
});

test('«Lo que creías saber» solo incluye errores pendientes',()=>{
 const b=bank([miss('1','b','2026-02-01',{confidence:95}),{id:'2',questionId:'b',at:at('2026-02-02'),correct:true,rating:3}],'2026-02-02');
 assert.equal(b.confident.length,0,'programado para otro día');
 const today=bank([miss('1','d','2026-03-02',{confidence:95})]);
 assert.deepEqual(today.confident.map(r=>r.id),['d']);
 assert.deepEqual(today.todayErrors.map(r=>r.id),['d']);
});

test('la reevaluación de la sesión empieza por los errores marcados como «muy seguro»',()=>{
 let s=createLibraryLearningState('s1');
 for(const id of ['a','b','c'])s=recordInitialChoice(s,id,'t'+id,1,false,0);
 s=recordRetrospectiveConfidence(s,'c','verySure');
 s=recordRetrospectiveConfidence(s,'a','hesitant');
 const r=beginLibraryReevaluation(s,['a','b','c'].map(q));
 assert.deepEqual(r.errors,['c','a','b']);
 assert.equal(r.phase,'reevaluation');
});

test('la seguridad numérica histórica ≥80 % también prioriza la reevaluación y el resumen',()=>{
 let s=createLibraryLearningState('legacy');
 for(const id of ['a','b','c','d'])s=recordInitialChoice(s,id,'t'+id,1,false,0);
 s={...s,initial:{...s.initial,b:{...s.initial.b,confidence:85},c:{...s.initial.c,confidence:'verySure'},d:{...s.initial.d,confidence:'sure'}}};
 const r=beginLibraryReevaluation(s,['a','b','c','d'].map(q));
 assert.deepEqual(r.errors,['b','c','a','d']);
 assert.equal(libraryLearningSummary(r,['a','b','c','d']).errorsWithHighConfidence,2);
 const invalid={...s,initial:{...s.initial,a:{...s.initial.a,confidence:90,retrospectiveConfidence:'unknown'}}};
 assert.equal(libraryLearningSummary(invalid,['a','b','c','d']).errorsWithHighConfidence,3);
});
