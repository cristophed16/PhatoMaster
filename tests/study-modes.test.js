import test from 'node:test';
import assert from 'node:assert/strict';
import {buildEnamSimulation,enamSimulationCount,ENAM_SIMULATION,summarizeEnamSimulation,clinicalRevenge} from '../src/core/studyModes.js';
import {categoryOf} from '../src/core/enam.js';

const opts=['Alternativa 1','Alternativa 2','Alternativa 3','Alternativa 4'];
const mock=(id,prompt,extra={})=>({id,prompt,book:'Referencia',chapter:'1',chapterTitle:'Sección',concept:'Tema específico',topic:'Medicina aplicada',options:opts,answer:0,images:[],provenance:{kind:'bibliographic',label:'Test'},...extra});
const enam=(id,chapter,extra)=>mock(id,'Caso educativo de '+id+'.',{book:'ENAM 2025',chapter:String(chapter),chapterTitle:'Sección '+chapter,provenance:{bank:'ENAM 2025',kind:'bibliographic',label:'Tomo de examen'},...extra});
const stemA='Una persona presenta vómitos intensos después de una comida. En el examen inicial tiene mareo y poca tolerancia oral. ¿Qué conducta eliges?';
const stemB='El paciente volvió de un paseo y refiere malestar súbito con signos de hipovolemia. Las pérdidas comenzaron al amanecer. ¿Qué medida priorizas?';
const misses=(id,correct=false,written=null)=>({id:'registro-'+id,questionId:id,at:'2026-12-01T09:55:00.000Z',correct,written});
const now=new Date('2026-12-01T20:00:00.000Z'),timeZone='America/Lima';

test('Simulacro mezcla áreas y especialidades; excluye otros bancos, duplicados, claves dudosas y toda pregunta respondida',()=>{
 const valid=[
  enam('ped-1',3),enam('ped-2',3),enam('ped-3',4),enam('cir-1',5),enam('med-1',17),enam('med-2',19),enam('obs-1',2),
  enam('enam-11111111111111111111111111111111',26,{provenance:{label:'Biblioteca compartida'}}),
 ];
 const attempt=enam('attempt',3),reviewed=enam('seen-card',17),prior=enam('rapid',2);
 const data={
  questions:[...valid,attempt,reviewed,prior,{...prior,id:'duplicate'},
   enam('ambiguous',4,{provenance:{bank:'ENAM 2025',keyAssessment:{kind:'ambiguous'}}}),
   enam('historical',5,{provenance:{bank:'ENAM 2025',keyAssessment:{kind:'historical'}}}),
   enam('discrepancy',5,{provenance:{bank:'ENAM 2025',keyAssessment:{kind:'discrepancy'}}}),
   enam('different-key',5,{provenance:{bank:'ENAM 2025',keyAssessment:{kind:'outdated',supportedOption:2}}}),
   enam('outdated-no-alternative',5,{provenance:{bank:'ENAM 2025',keyAssessment:{kind:'outdated',supportedOption:null}}}),
   enam('outdated-same-alternative',5,{provenance:{bank:'ENAM 2025',keyAssessment:{kind:'outdated',supportedOption:0}}}),
   enam('banco-compartido-practica',5,{provenance:{bank:'ENAM 2025',enamPractice:true,officialExam:false}}),
   enam('just-the-name',5,{provenance:{kind:'ai',label:'Banco creado'}}),
   mock('crimed-2026-pe-50','Caso de CRIMED',{book:'CRIMED 2026',chapter:'ped',provenance:{bank:'CRIMED 2026'}}),
   mock('ordinary','Otro banco de la biblioteca'),
  ],
  attempts:[misses(attempt.id)],cards:{[reviewed.id]:{reps:1}},rapidRuns:[{answers:[{questionId:prior.id}]}],
 };
 assert.equal(enamSimulationCount(data),valid.length);
 const options={limit:50,random:()=>.95};
 const first=buildEnamSimulation(data,options);
 assert.deepEqual(new Set(first),new Set(valid.map(q=>q.id)));
 const byId=new Map(valid.map(q=>[q.id,q]));
 assert.equal(new Set(first.slice(0,5).map(id=>categoryOf(byId.get(id)))).size,5);
 assert.ok(first.indexOf('ped-3')<first.indexOf('ped-2'));
 const next=buildEnamSimulation(data,{...options,limit:5,previousFirst:first[0]});
 assert.notEqual(first[0],next[0]);
 assert.deepEqual(new Set(next),new Set(first.slice(0,5)));
 assert.deepEqual(buildEnamSimulation({...data,questions:[attempt]}),[]);
});

test('Resultados ENAM priorizan más puntos perdidos y conservan exactamente los desaciertos seleccionados',()=>{
 const qs=[enam('p1',3),enam('p2',3),enam('p3',3),enam('c1',5),enam('o1',2)];
 const run={scope:ENAM_SIMULATION,answers:qs.map(q=>({questionId:q.id,correct:['o1','p3'].includes(q.id)})).concat({questionId:'deleted',correct:false})};
 const result=summarizeEnamSimulation(run,qs);
 assert.equal(result.sections.length,3);
 assert.deepEqual(result.weakest,{chapter:'ENAM 2025::3',title:'Sección 3',total:3,correct:1,misses:2,missedIds:['p1','p2']});
 assert.equal(result.missing,1);
 assert.equal(summarizeEnamSimulation({...run,answers:run.answers.map(x=>({...x,correct:true}))},qs).weakest,null);
 assert.equal(summarizeEnamSimulation({...run,scope:'crimed:all'},qs).sections.length,0);
 assert.equal(summarizeEnamSimulation({...run,retry:{}},qs).sections.length,0);
});

test('Revancha exige un desacierto real y un caso nuevo; similitud textual o de especialidad no basta',()=>{
 const original=mock('a',stemA);
 const duplicate=mock('copied','Una persona presenta vómitos intensos después de una comida. En el examen inicial tiene mareo y poca tolerancia oral. ¿Cuál es la conducta más adecuada?',{variantOf:'a'});
 const changedAge=mock('relabel','Una persona de 22 años presenta vómitos intensos después de una comida. En el examen inicial tiene mareo y poca tolerancia oral. ¿Cuál es la conducta más adecuada?',{variantOf:'a'});
 const held=mock('prior',stemB,{variantOf:'a'});
 const fakeLink=mock('other',stemB,{variantOf:'a',concept:'Concepto diferente'});
 const sameChapter=mock('unknown',stemB,{});
 const otherBook=mock('other-book',stemB,{variantOf:'a',book:'Otra fuente'});
 const next=mock('new','Tras una carrera de larga distancia, una deportista llega confundida y deshidratada. La familia refiere que no ha podido beber agua desde ayer. ¿Cómo procedes?',{variantOf:'a'});
 const data={questions:[original,duplicate,changedAge,held,fakeLink,sameChapter,otherBook,next],attempts:[misses('a'),misses('prior',true)],cards:{}};
 assert.deepEqual(clinicalRevenge(data,{now,timeZone}),[{sourceId:'a',questionId:'new',concept:'Tema específico',bank:'Referencia'}]);
 assert.deepEqual(clinicalRevenge({...data,questions:data.questions.slice(0,-1)},{now,timeZone}),[]);
 assert.deepEqual(clinicalRevenge({...data,attempts:[misses('a',true)]},{now,timeZone}),[]);
 assert.equal(clinicalRevenge({...data,attempts:[misses('a',true,'no')]},{now,timeZone})[0].questionId,'prior');
});

test('Revancha clínica utiliza el índice editorial aunque los conceptos del banco no sean fiables, sin cruzar ENAM y CRIMED',()=>{
 const crimed=(id,prompt)=>mock(id,prompt,{book:'CRIMED 2026',chapter:'mi',provenance:{bank:'CRIMED 2026',kind:'ai'}});
 const one=crimed('crimed-2026-mi-55',stemA),other=crimed('crimed-2026-mi-73',stemB);
 const fake={...other,book:'ENAM 2025',provenance:{bank:'ENAM 2025'}};
 const data={questions:[one,other],attempts:[misses(one.id)],cards:{}};
 assert.deepEqual(clinicalRevenge(data,{bank:'crimed',now,timeZone}),[{sourceId:one.id,questionId:other.id,concept:'Anafilaxia',bank:'crimed'}]);
 assert.deepEqual(clinicalRevenge(data,{bank:'enam',now,timeZone}),[]);
 assert.deepEqual(clinicalRevenge({...data,questions:[one,fake]},{now,timeZone}),[]);
});
