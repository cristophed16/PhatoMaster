import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenEnamReviews,gardenEnamQueue,gardenEnamRoundInfo,gardenReviewOptionOrders} from '../src/core/gardenEnamReview.js';

const q=(id,topic,chapter='17',chapterTitle='Cardiología',book='ENAM 2025')=>({id,topic,chapter,chapterTitle,book,options:['A','B'],answer:0});
const cardio={key:'enam::ENAM 2025::17',bank:'enam',title:'Cardiología',priorityQuestionIds:['err','old']};
const other={key:'enam::ENAM 2025::18',bank:'enam',title:'Neumología',priorityQuestionIds:['pneu']};
const notes={key:'library::Otro::c',bank:'library',title:'Cardiologia',priorityQuestionIds:['imported']};

test('elige primero las inéditas del ENAM y luego los errores más frecuentes de su especialidad',()=>{
 const qs=[q('one','Soplos'),q('two','Arritmias'),q('err','ICC'),q('old','Aorta'),q('rapid','Electro'),q('fsrs','Válvulas'),q('pneu','Asma','18','Neumología'),q('imported','ICC','c','Cardiología','Otro')];
 const attempts=[
  {id:'a',questionId:'err',correct:false},{id:'a',questionId:'err',correct:false},
  {id:'b',questionId:'err',correct:false,rapidRunId:'r'},
  {id:'c',questionId:'old',correct:false},{id:'d',questionId:'old',correct:true},
  {id:'e',questionId:'pneu',correct:false},{id:'f',questionId:'imported',correct:false},
 ];
 const data={questions:qs,attempts,rapidRuns:[
  {id:'r',answers:[{questionId:'err',correct:false},{questionId:'rapid',correct:false}]},
 ],cards:{fsrs:{lastReviewAt:'2026-12-01'}}};
 const reviews=gardenEnamReviews(data,[cardio,other,notes]);
 const review=reviews.get(cardio.key);
 assert.deepEqual(review.errors.map(({q,misses})=>[q.id,misses]),[['err',2],['old',1],['rapid',1]]);
 const queue=gardenEnamQueue(review,{previous:['err'],random:()=>.99});
 assert.deepEqual(queue.slice(0,2).toSorted(),['one','two']);
 assert.equal(queue[2],'err','un error más frecuente tiene prioridad aunque se haya visto en la tanda anterior');
 assert.deepEqual(queue.slice(3).toSorted(),['old','rapid']);
 assert.deepEqual(gardenEnamQueue(reviews.get(notes.key),{previous:['err'],random:()=>.99}),queue);
 assert.deepEqual(gardenEnamQueue({...review,fresh:[]},{random:()=>.99}).toSorted(),['err','old','rapid']);
 assert.deepEqual(gardenEnamRoundInfo(review),{count:5,label:'Estudiar'});
 assert.deepEqual(gardenEnamRoundInfo({...review,fresh:[]}),{count:3,label:'Repasar errores'});
 assert.deepEqual(gardenEnamQueue({...review,errors:[]}).toSorted(),['one','two'],'sin errores no inventa relleno');
});

test('prioriza variedad de conceptos y no vuelve a servir la tanda más reciente si hay alternativas',()=>{
 const questions=Array.from({length:14},(_,i)=>q('q'+i,i>=8&&i<=10?'Soplos':'Tema '+i));
 const review={fresh:questions,errors:[]},random=()=>.99;
 const first=gardenEnamQueue(review,{random});
 const next=gardenEnamQueue(review,{random,previous:first});
 assert.equal(next.length,5);
 assert.equal(new Set(next).size,5);
 assert.ok(!next.some(id=>first.includes(id)));
 assert.equal(new Set(next.map(id=>questions.find(q=>q.id===id).topic)).size,5);
});

test('no sustituye una especialidad sin equivalente con preguntas ENAM de otra área',()=>{
 const row={key:'library::Otro::a',bank:'library',title:'Tema personalizado',priorityQuestionIds:['imported']};
 const map=gardenEnamReviews({questions:[q('fresh','Fibrilación'),q('imported','Tutorial','a','Tema personalizado','Otro')]},[row]);
 assert.deepEqual(gardenEnamQueue(map.get(row.key)),[]);
});

test('una ronda larga prioriza las nuevas y solo completa hasta diez con errores',()=>{
 const fresh=Array.from({length:8},(_,i)=>q('n'+i,'Tema '+i));
 const errors=[{q:q('e1','Tema A'),misses:6},{q:q('e2','Tema B'),misses:4},{q:q('e3','Tema C'),misses:1}];
 const review={fresh,errors};
 assert.equal(gardenEnamRoundInfo(review,10).count,10);
 const queue=gardenEnamQueue(review,{limit:10,random:()=>.99});
 assert.equal(queue.length,10);
 assert.deepEqual(queue.slice(0,8),fresh.map(q=>q.id));
 assert.deepEqual(queue.slice(-2),['e1','e2']);
});

test('cada repaso del Jardín mueve la clave respecto al último orden; las nuevas conservan el original',()=>{
 const simple={...q('e','Tema'),options:['A','B','C','D'],answer:2};
 const fresh=q('new','Nuevo');
 const positionDependent={...simple,id:'position',options:['Primera','Segunda','Tercera','Todas las anteriores']};
 const review={fresh:[fresh],errors:[{q:simple},{q:positionDependent}]},queue=['new','e','position'];
 const first=gardenReviewOptionOrders(review,queue,[],'one');
 assert.equal(first.new,undefined);
 assert.deepEqual(first.position,[0,1,2,3]);
 assert.deepEqual(first.e.toSorted(),[0,1,2,3]);
 assert.notEqual(first.e.indexOf(simple.answer),simple.answer);
 const reevaluated=[1,2,0,3];
 const attempt={questionId:'e',at:'2026-12-10',optionOrder:first.e,reevaluatedAt:'2026-12-11',reevaluationOptionOrder:reevaluated};
 const next=gardenReviewOptionOrders(review,queue,[attempt],'two');
 assert.notEqual(next.e.indexOf(simple.answer),reevaluated.indexOf(simple.answer));
 assert.deepEqual(gardenReviewOptionOrders(review,queue,[attempt],'two'),next);
 const third=gardenReviewOptionOrders(review,queue,[attempt,{questionId:'e',at:'2026-12-12',optionOrder:next.e}],'three');
 assert.notEqual(third.e.indexOf(simple.answer),next.e.indexOf(simple.answer));
 assert.deepEqual(simple.options,['A','B','C','D']);
});
