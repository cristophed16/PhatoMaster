import test from 'node:test';
import assert from 'node:assert/strict';
import React,{act,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {unlink} from 'node:fs/promises';
import {createLibraryLearningState,libraryLearningSummary,librarySessionSnapshot} from '../src/core/libraryLearning.js';

test('Biblioteca session gives one scored answer, calibrates, recalls with hidden reordered choices, and finishes without duplicate reviews',async()=>{
 const file=new URL('../src/components/Study.library-learning-test.mjs',import.meta.url);
 await build({entryPoints:['src/components/Study.jsx'],outfile:fileURLToPath(file),bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 try{
  const {default:Study}=await import(file.href),dom=new JSDOM('<div id="root"></div>',{url:'https://example.org'});
  globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  dom.window.HTMLElement.prototype.scrollIntoView=()=>{};dom.window.scrollTo=()=>{};
  const q={id:'library-method-question',book:'Banco de prueba',chapter:'1',chapterTitle:'Prueba clínica',number:1,
   prompt:'Paciente con fiebre y tos. ¿Cuál es el diagnóstico más probable?',
   options:['Neumonía adquirida en la comunidad','Asma intermitente','Rinitis alérgica','Reflujo gastroesofágico'],answer:0,
   originalExplanation:'La consolidación y la fiebre orientan al diagnóstico correcto.',addedExplanation:'',topic:'Pulmón',concept:'Infección',
   images:['data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/Z5cAAAAASUVORK5CYII='],
   distractors:['','El asma no explica la consolidación.','',''],provenance:{label:'Banco de prueba',kind:'imported'}};
  const initial={queue:[q.id],index:0,mode:'written',fromLibrary:true,learning:createLibraryLearningState('session-a'),
   stage:'write',attemptId:'attempt-a',selected:null,confidence:null,answerText:'',reasoning:'',completedAttemptIds:[],seconds:0};
  let finish=null,persistedSnapshots=[],commitCount=0;const root=createRoot(document.getElementById('root'));
  function Harness(){
   const [session,setSession]=useState(initial),[data,setData]=useState({questions:[q],attempts:[],cards:{},settings:{retention:.9,studyFlags:{}},revision:0});
   return React.createElement(Study,{data,session,setSession,commit:async(next,active)=>{commitCount++;const saved={...next,revision:data.revision+1};if(active)saved.settings={...saved.settings,libraryStudySession:librarySessionSnapshot(active,commitCount,new Date().toISOString())};setData(saved);return saved;},persistLibrarySession:async active=>{persistedSnapshots.push(librarySessionSnapshot(active,persistedSnapshots.length+1));},onFinish:(ids,method)=>{finish={ids,method};},exit:()=>{},notify:message=>{throw Error(message);},onErrorReason:()=>{}});
  }
  const click=async element=>act(async()=>element.click());
  try{
   await act(async()=>root.render(React.createElement(Harness)));
   assert.equal(document.querySelectorAll('button.option').length,4,'the original choices are visible at first');
   assert.equal(document.querySelectorAll('textarea').length,0,'the method starts with objective alternatives');
   assert.equal(document.querySelector('.library-confidence-buttons'),null,'confidence is delayed until feedback');
   assert.equal(document.querySelector('.question img')?.getAttribute('src'),q.images[0],'clinical images remain visible');
   await click(document.querySelectorAll('button.option')[1]);
   assert.equal(document.body.textContent.includes('La consolidación y la fiebre'),true,'feedback shows the explanation');
   assert.equal(document.querySelectorAll('.library-confidence-buttons button').length,3);
   assert.equal(document.body.textContent.includes('Siguiente caso'),false,'there is no separate next action');
   assert.equal(document.body.textContent.includes('Programa tu siguiente repaso'),false);
   assert.equal(document.querySelector('button.option.wrong')?.textContent.includes(q.options[1]),true);
   assert.equal(document.querySelector('button.option.correct')?.textContent.includes(q.options[0]),true);
   await click([...document.querySelectorAll('.library-confidence-buttons button')].find(button=>button.textContent==='Muy seguro'));
   assert.equal(document.body.textContent.includes('Reevaluación de errores · 1/1'),true,'the error phase starts automatically');
   const hidden=document.querySelector('.library-recall-options');
   assert.equal(hidden.getAttribute('aria-hidden'),'true');assert.equal(hidden.hasAttribute('inert'),true);
   assert.equal(document.body.textContent.includes('Intenta recordar la respuesta'),true);
   assert.equal(document.querySelector('.question img')?.getAttribute('src'),q.images[0],'the prompt image remains visible in recall');
   assert.equal(persistedSnapshots.length,0,'initial answer and phase state were included in the ordinary progress commit');
   await click(document.querySelector('.library-recall-overlay'));
   const shown=[...document.querySelectorAll('button.option')],correct=shown.find(button=>button.textContent.includes(q.options[q.answer]));
   assert.ok(correct,'the original correct answer remains present after reveal');
   assert.notEqual(shown.indexOf(correct),q.answer,'the correct answer changed displayed position');
   await click(correct);
   assert.equal(document.querySelector('button.option.correct')?.textContent.includes(q.options[q.answer]),true);
   assert.equal(document.body.textContent.includes('¿Qué tan seguro estabas al responder?'),true);
   assert.equal(commitCount,2,'reevaluation selection created no review or FSRS write');
   await click([...document.querySelectorAll('.library-confidence-buttons button')].find(button=>button.textContent==='Seguro'));
   assert.ok(finish,'the session finishes after its single reevaluation');
   assert.deepEqual(finish.ids,['attempt-a']);
   assert.equal(finish.method.learning.initial[ q.id ].correct,false);
   assert.equal(finish.method.learning.reevaluation[q.id].correct,true);
   assert.equal(finish.method.learning.reevaluation[q.id].confidence,'sure');
   assert.equal(finish.method.data.attempts.length,1,'only the original answer is an attempt');
   assert.equal(finish.method.data.attempts[0].retrospectiveConfidence,'verySure');
   assert.equal(finish.method.data.attempts[0].reevaluationResult,'recovered');
   assert.equal(finish.method.data.attempts[0].reevaluationConfidence,'sure');
   assert.equal(Object.values(finish.method.data.cards)[0].reps,1,'FSRS received only the initial response');
  }finally{await act(async()=>root.unmount());dom.window.close();}
 }finally{await unlink(file).catch(()=>{});}
});

test('mixed Library sessions advance automatically, start one error round, and keep a second error pending',async()=>{
 const file=new URL('../src/components/Study.library-learning-mixed-test.mjs',import.meta.url);
 await build({entryPoints:['src/components/Study.jsx'],outfile:fileURLToPath(file),bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 try{
  const {default:Study}=await import(file.href),dom=new JSDOM('<div id="root"></div>',{url:'https://example.org'});
  globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  dom.window.HTMLElement.prototype.scrollIntoView=()=>{};dom.window.scrollTo=()=>{};
  const makeQuestion=(id,prompt)=>({id,book:'Banco de prueba',chapter:'1',chapterTitle:'Prueba clínica',number:1,prompt,
   options:['Clave correcta','Alternativa dos','Alternativa tres','Alternativa cuatro'],answer:0,originalExplanation:'Explicación de prueba.',addedExplanation:'',topic:'Prueba',concept:'Prueba',images:[],distractors:['Nota de la clave.','','',''],provenance:{label:'Banco de prueba',kind:'imported'}});
  const questions=[makeQuestion('mixed-a','Caso A. ¿Cuál es el diagnóstico?'),makeQuestion('mixed-b','Caso B. ¿Cuál es el diagnóstico?')];
  const initial={queue:questions.map(q=>q.id),index:0,mode:'exam',fromLibrary:true,learning:createLibraryLearningState('mixed-session'),stage:'options',attemptId:'mixed-attempt-a',selected:null,confidence:null,completedAttemptIds:[],seconds:0};
  let result=null,commits=0;const root=createRoot(document.getElementById('root'));
  function Harness(){
   const [session,setSession]=useState(initial),[data,setData]=useState({questions,attempts:[],cards:{},settings:{retention:.9,studyFlags:{}},revision:0});
   return React.createElement(Study,{data,session,setSession,commit:async(next,active)=>{commits++;const saved={...next,revision:data.revision+1};if(active)saved.settings={...saved.settings,libraryStudySession:librarySessionSnapshot(active,commits,new Date().toISOString())};setData(saved);return saved;},persistLibrarySession:async()=>{},onFinish:(ids,method)=>{result={ids,method};},exit:()=>{},notify:message=>{throw Error(message);}});
  }
  const click=async element=>act(async()=>element.click()),choose=label=>[...document.querySelectorAll('.library-confidence-buttons button')].find(button=>button.textContent===label);
  try{
   await act(async()=>root.render(React.createElement(Harness)));
   await click(document.querySelectorAll('button.option')[1]);await click(choose('Dudé'));
   assert.match(document.body.textContent,/Caso B/,'confidence advances to the next original question');
   await click(document.querySelector('button.option.correct')||document.querySelectorAll('button.option')[0]);
   await click(choose('Seguro'));
   assert.match(document.body.textContent,/Reevaluación de errores · 1\/1/);
   await click(document.querySelector('.library-recall-overlay'));
   await click([...document.querySelectorAll('button.option')].find(button=>!button.textContent.includes('Clave correcta')));
   assert.match(document.body.textContent,/¿Qué tan seguro estabas al responder\?/);
   await click(choose('Muy seguro'));
   assert.ok(result);
   assert.equal(result.method.learning.initial['mixed-a'].correct,false);
   assert.equal(result.method.learning.initial['mixed-b'].correct,true);
   assert.equal(result.method.learning.reevaluation['mixed-a'].correct,false);
   assert.equal(result.method.data.attempts.length,2);
   const summary=libraryLearningSummary(result.method.learning,['mixed-a','mixed-b']);
   assert.equal(summary.initialAccuracy,50);
   assert.equal(summary.pending,1);
   assert.equal(summary.recovered,0);
   assert.equal(commits,4,'each first-pass answer and confidence persists once; re-evaluation adds no FSRS commit');
   assert.equal(Object.values(result.method.data.cards).reduce((sum,card)=>sum+card.reps,0),2);
  }finally{await act(async()=>root.unmount());dom.window.close();}
 }finally{await unlink(file).catch(()=>{});}
});
