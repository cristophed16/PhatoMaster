import test from 'node:test';
import assert from 'node:assert/strict';
import {recurringConfusions} from '../src/core/recurringConfusions.js';

const source={title:'Referencia de prueba',url:'https://example.org/clinical-reference'};
const q=(id,prompt,key=0,extra={})=>({
 id,prompt,answer:key,options:['Sensibilidad','Especificidad','Incidencia','Prevalencia'],
 provenance:{optionCitations:[[source],[source],[source],[source]]},...extra,
});
const qs=[
 q('screen','¿Qué propiedad se protege al reducir los falsos negativos?'),
 q('exclude','¿Qué propiedad se protege al reducir los falsos positivos?',1),
 q('fresh-1','En un tamizaje se desea detectar más pacientes realmente enfermos.'),
 q('fresh-2','Un estudio compara la clasificación correcta de las personas sanas.',1),
 q('fresh-3','La ficha de evaluación cuantifica la detección de casos verdaderos.'),
 q('fresh-4','En un hospital la confirmación busca no clasificar erróneamente a sanos.',1),
];
const miss=(questionId,selected)=>({questionId,selected,correct:false});
test('marks recurring confusions only after missed opposing choices on two distinct stems',()=>{
 for(const attempts of [
  [miss('screen',1),miss('screen',1)],
  [miss('screen',1),miss('exclude',2)],
  [miss('screen',1),{questionId:'exclude',selected:1,correct:true}],
  [miss('screen',1),{questionId:'exclude',selected:null,correct:false}],
 ])assert.deepEqual(recurringConfusions({questions:qs,attempts}),[]);
 const attempts=[miss('screen',1),miss('screen',1),miss('exclude',0)];
 assert.deepEqual(recurringConfusions({questions:qs,attempts}),[{
  id:'pruebas-diagnosticas',label:'Sensibilidad vs. especificidad',missCount:2,queue:['fresh-1','fresh-2','fresh-3'],
 }]);
});

test('mini-challenge never includes seen cards, duplicate stems, cards lacking sources or disputed keys',()=>{
 const notSafe=q('ambiguous','Una pregunta de banco con clave dudosa.',0,{provenance:{optionSources:[source],keyAssessment:{kind:'ambiguous'}}});
 const notSourced=q('not-sourced','Un caso importado sin verificación.',0,{provenance:{}});
 const duplicate=q('duplicate',qs[1].prompt.toUpperCase(),1);
 const noPair=q('unrelated','Caso con solo una opción del contraste.',0,{options:['Sensibilidad','VPP','VPN','Incidencia']});
 const questions=[...qs.slice(0,2),notSafe,notSourced,duplicate,noPair,...qs.slice(2)];
 const attempts=[miss('screen',1),miss('exclude',0),miss('duplicate',0),miss('ambiguous',1),miss('not-sourced',1)];
 const cards={'fresh-1':{reps:1}},rapidRuns=[{id:'old',answers:[{questionId:'fresh-2',correct:true}]}];
 const [group]=recurringConfusions({questions,attempts,cards,rapidRuns});
 assert.equal(group.missCount,2);
 assert.deepEqual(group.queue,['fresh-3','fresh-4']);
});

test('rapid history uses the recorded alternatives and does not force a pattern after a changed key',()=>{
 const answers=[
  {questionId:'screen',selected:1,key:0,correct:false,selectedText:'Especificidad',keyText:'Sensibilidad'},
  {questionId:'exclude',selected:0,key:1,correct:false,selectedText:'Sensibilidad',keyText:'Especificidad'},
 ];
 const run={id:'historic-run',answers};
 assert.equal(recurringConfusions({questions:qs,rapidRuns:[run]})[0]?.missCount,2);
 const stale={...run,answers:[answers[0],{...answers[1],keyText:'Prevalencia'}]};
 assert.deepEqual(recurringConfusions({questions:qs,rapidRuns:[stale],attempts:[{...miss('exclude',0),rapidRunId:run.id}]}),[]);
});
