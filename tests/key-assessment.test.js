import test from 'node:test';
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {applyEnamText} from '../src/core/installEnam.js';

const opts=['Manejo histórico','Manejo según el artículo'];
const sources=[{title:'Ensayo sobre la técnica',url:'https://pubmed.ncbi.nlm.nih.gov/39181400/'}];
const assessment={kind:'discrepancy',bankAnswer:0,supportedOption:1,summary:'La técnica moderna actúa sobre el ángulo.',sources};
const q={book:'ENAM 2025',answer:0,options:opts,provenance:{bank:'ENAM 2025',keyAssessment:assessment}};

test('authenticated ENAM corrections preserve the historical key and align assessment with option order',()=>{
 const unchanged=applyEnamText(q,{...q,provenance:{...q.provenance,keyAssessment:assessment}});
 assert.equal(unchanged.answer,0);
 assert.equal(unchanged.provenance.keyAssessment.supportedOption,1);
 const mismatch=applyEnamText(q,{...q,answer:1,options:[...opts].reverse(),provenance:{...q.provenance,keyAssessment:{...assessment,bankAnswer:1,supportedOption:0}}});
 assert.equal(mismatch.answer,0);
 assert.deepEqual(mismatch.options,opts);
 assert.equal(mismatch.provenance.keyAssessment.bankAnswer,0);
});

test('feedback separates evidence from scoring and does not show unverified assessments',async()=>{
 const file=new URL('../src/components/OptionFeedback.render-test.mjs',import.meta.url);
 try{
  await build({entryPoints:['src/components/OptionFeedback.jsx'],outfile:fileURLToPath(file),bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:Feedback}=await import(file.href);
  const render=(question,isEnam=true)=>renderToStaticMarkup(React.createElement(Feedback,{question,isEnam,selected:1,notes:['Clave del estudio antiguo.','La alternativa de la guía.']}));
  const html=render(q);
  assert.match(html,/La evidencia discrepa de la clave/);
  assert.match(html,/Clave ENAM:<\/strong> A\. Manejo histórico/);
  assert.match(html,/Alternativa respaldada:<\/strong> B\. Manejo según el artículo/);
  assert.match(html,/El puntaje conserva la clave original del ENAM/);
  assert.match(html,/pubmed\.ncbi\.nlm\.nih\.gov\/39181400\//);
  const corrected=renderToStaticMarkup(React.createElement(Feedback,{question:ortho,isEnam:true,selected:3,notes:ortho.distractors}));
  assert.match(corrected,/Se califica con la alternativa respaldada/);
  assert.match(corrected,/<li class="answer-note keyed">.*?Ortotanasia/);
  assert.doesNotMatch(corrected,/class="answer-note missed"/);
  const prior=renderToStaticMarkup(React.createElement(Feedback,{question:ortho,isEnam:true,selected:3,notes:ortho.distractors,gradedKey:0}));
  assert.match(prior,/Este intento se guardó con la clave impresa/);
  const historical=render({...q,provenance:{keyAssessment:{...assessment,kind:'historical',supportedOption:null}}});
  assert.match(historical,/Clave histórica: contrástala con la evidencia actual/);
  assert.match(historical,/Clave ENAM:<\/strong> A\. Manejo histórico/);
  assert.match(historical,/El puntaje conserva la clave original del ENAM/);
  assert.doesNotMatch(historical,/Alternativa respaldada/);
  for(const broken of [{...assessment,bankAnswer:1},{...assessment,sources:[]},{...assessment,sources:[{title:'Buscar',url:'https://pubmed.ncbi.nlm.nih.gov/?term=abc'}]}]){
   assert.doesNotMatch(render({...q,provenance:{keyAssessment:broken}}),/Alternativa respaldada/);
  }
  assert.doesNotMatch(render(q,false),/Alternativa respaldada/);
  const crimedCitations=[[{title:'Guía de la sociedad',url:'https://www.escardio.org/Guidelines'}],[{title:'Sitio sin revisión',url:'https://elsewhere.example/'}]];
  const crimed={...q,id:'crimed-2026-mi-02',book:'CRIMED 2026',chapter:'mi',provenance:{bank:'CRIMED 2026',optionCitations:crimedCitations}};
  assert.match(render(crimed,false),/Guía de la sociedad/);
  assert.doesNotMatch(render(crimed,false),/Sitio sin revisión/);
  assert.doesNotMatch(render({...q,provenance:{...q.provenance,optionCitations:crimedCitations}}),/Guía de la sociedad/);
 }finally{await unlink(file).catch(()=>{});}
});

const ortho={
 id:'enam-'+'1'.repeat(32),book:'ENAM 2025',chapter:'28',chapterTitle:'Bioética',answer:0,
 options:['Eutanasia','Adistanasia','Distanasia','Ortotanasia'],
 prompt:'Una mujer con cáncer metastásico recibe analgesia y oxígeno para aliviar sus síntomas en casa. ¿Cómo se denomina esta conducta?',
 images:[],originalExplanation:'El comentario describe la ortotanasia.',
 distractors:['No busca causar la muerte.','No es lo que se evalúa.','No se describe prolongación desproporcionada.','Se prioriza el alivio sin acelerar ni alargar el proceso de morir.'],
 provenance:{bank:'ENAM 2025',label:'Banco de prueba',editorialReview:{status:'reviewed',contentHash:'a'.repeat(64)},optionCitations:[sources,sources,sources,sources],
 keyAssessment:{kind:'discrepancy',bankAnswer:0,supportedOption:3,summary:'La clave impresa y el comentario no coinciden. El comentario respalda la D.',sources}},
};
test('an explicit supported ENAM discrepancy grades Ortotanasia without rewriting printed answers or earlier results',async()=>{
 const {studyAnswer,recordedStudyAnswer}=await import('../src/core/studyAnswer.js');
 assert.equal(studyAnswer(ortho),3);
 assert.equal(ortho.answer,0);
 assert.equal(recordedStudyAnswer(ortho,{selected:3,correct:false}),0);
 assert.equal(recordedStudyAnswer(ortho,{selected:3,correct:true,answerKey:3}),3);
 for(const a of [
  {...ortho.provenance.keyAssessment,kind:'ambiguous'},
  {...ortho.provenance.keyAssessment,kind:'historical'},
  {...ortho.provenance.keyAssessment,kind:'outdated'},
  {...ortho.provenance.keyAssessment,bankAnswer:2},
  {...ortho.provenance.keyAssessment,supportedOption:null},
  {...ortho.provenance.keyAssessment,sources:[]},
 ]){
  assert.equal(studyAnswer({...ortho,provenance:{...ortho.provenance,keyAssessment:a}}),0);
 }
 assert.equal(studyAnswer({...ortho,provenance:{...ortho.provenance,optionCitations:[sources,[],[],[]]}}),0);
 assert.equal(studyAnswer({...ortho,book:'Otra biblioteca',provenance:{...ortho.provenance,bank:'Otra biblioteca'}}),0);
 const {freshState}=await import('../src/core/storage.js');
 const {newRapidSession,pickRapid,finishRapid}=await import('../src/core/rapid.js');
 const data=freshState([ortho]),now=Date.now();
 for(const selected of [0,3]){
  const s=pickRapid(newRapidSession([ortho.id],'enam:eti','Bioética',now,'case-'+selected),selected,now+1000);
  const {run,data:next}=await finishRapid(data,s);
  assert.deepEqual(run.answers[0],{questionId:ortho.id,selected,key:3,correct:selected===3,selectedText:ortho.options[selected],keyText:'Ortotanasia'});
  assert.equal(next.attempts[0].rating,selected===3?3:1);
  assert.equal(next.attempts[0].answerKey,3);
  assert.equal(next.questions[0].answer,0);
 }
});
