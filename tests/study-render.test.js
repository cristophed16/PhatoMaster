import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React,{act,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {renderToStaticMarkup} from 'react-dom/server';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {unlink} from 'node:fs/promises';
const questions=JSON.parse(fs.readFileSync('public/pilot.json','utf8'));
test('study screen renders selectable buttons, open responses, and corrective feedback',async()=>{
 const file=new URL('../src/components/Study.render-test.mjs',import.meta.url);
 try{
  await build({entryPoints:['src/components/Study.jsx'],outfile:fileURLToPath(file),bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:Study}=await import(file.href);
  function screen(i,mode,stage,selected=null){
   const q=questions[i];return renderToStaticMarkup(React.createElement(Study,{data:{questions,cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[q.id],mode,stage,selected,confidence:null,attemptId:'qa',answerText:'',reasoning:''}}));
  }
  for(const [i,mode] of [[0,'exam'],[1,'written'],[30,'errors']]){
   const html=screen(i,mode,'write');assert.doesNotMatch(html,/<textarea|<fieldset|Marca una alternativa para ver la explicación|Elige una alternativa|Al marcar se mostrará la corrección/);assert.match(html,/<button[^>]*class="option /);assert.doesNotMatch(html,/<button[^>]*disabled=""[^>]*class="option/);
  }
  assert.match(screen(0,'written','write'),/<textarea/);
  for(const selection of [1,3]){
   const html=screen(0,'exam','feedback',selection);
   assert.match(html,/neumonía bacteriana aguda produce exudado/);
   assert.doesNotMatch(html,/No hay una explicación individual|Acierto inseguro/);
   if(selection===1)assert.match(html,/Tu elección/);
  }
  const enam={...questions[0],id:'synthetic-enam',book:'ENAM 2025',options:['Opción A','Opción B','Apendicitis aguda','Opción D'],answer:0,
    originalExplanation:'Este es el comentario de origen.',distractors:['Razonamiento de la clave.','Esta condición no presenta el hallazgo cardinal.','',''],
    provenance:{kind:'bibliographic',bank:'ENAM 2025',label:'ENAM 2021 · Tomo 2, p. 244',textRevision:3,optionEvidence:['didactic','book',null,null],optionCitations:[[{title:'Estudio con referencia directa',url:'https://pubmed.ncbi.nlm.nih.gov/15733628/'}],[],[],[]]}};
  const renderEnam=(stage,selected)=>renderToStaticMarkup(React.createElement(Study,{data:{questions:[enam],cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[enam.id],mode:'exam',stage,selected,attemptId:'exam-enam',answerText:'',reasoning:''}}));
  assert.doesNotMatch(renderEnam('options',null),/Alternativa por alternativa|hallazgo cardinal/);
  for(const html of [renderEnam('feedback',0),screen(0,'exam','feedback',questions[0].answer)]){
   assert.match(html,/option correct/);
   assert.match(html,/Alternativa por alternativa/);
   assert.doesNotMatch(html,/feedback success|Coincide con la clave ENAM|Compara el dato decisivo/);
   assert.match(html,/pm-sr-only" role="status">Respuesta correcta/);
  }
  const correction=renderEnam('feedback',1);
  assert.match(correction,/Alternativa por alternativa/);
  assert.doesNotMatch(correction,/No coincide con la clave ENAM|La clave ENAM es|Clave ENAM<\/span>/);
  const duelFeedback=renderToStaticMarkup(React.createElement(Study,{data:{questions,cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[questions[0].id],mode:'exam',stage:'feedback',selected:questions[0].answer,attemptId:'duel-feedback',errorReview:'due',duel:true}}));
  assert.doesNotMatch(duelFeedback,/¿Qué tan seguro estabas al responder\?|library-confidence-buttons/);
  assert.doesNotMatch(correction,/No es la clave/);
  assert.match(correction,/answer-note missed/);
  assert.match(correction,/Tu elección/);
  assert.match(correction,/Esta condición no presenta el hallazgo cardinal/);
  assert.match(correction,/Basada en el comentario del libro/);
  assert.match(correction,/Estudio con referencia directa/);
  assert.match(correction,/pubmed.ncbi.nlm.nih.gov\/15733628\//);
  assert.match(correction,/Contexto clínico/);
  assert.match(correction,/WSES · Apendicitis aguda/);
  assert.doesNotMatch(correction,/Buscar artículos sobre esta alternativa en PubMed/);
  assert.doesNotMatch(correction,/no hay una explicación individual verificada/i);
  const imported={...questions[0],provenance:{kind:'imported'}};
  const importedHtml=renderToStaticMarkup(React.createElement(Study,{data:{questions:[imported],cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[imported.id],mode:'exam',stage:'options',selected:null,attemptId:'imported',answerText:'',reasoning:''}}));
  assert.match(importedHtml,/<button[^>]*class="option /);
  const gottron={...questions[0],id:'crimed-2026-mi-50',book:'CRIMED 2026',chapter:'mi',images:[],provenance:{bank:'CRIMED 2026',kind:'ai',label:'CRIMED'},prompt:'Mujer con debilidad proximal simétrica progresiva y creatina cinasa elevada; además tiene pápulas de Gottron. ¿Qué inicia el control de la inflamación muscular?'};
  const gottronScreen=stage=>renderToStaticMarkup(React.createElement(Study,{data:{questions:[gottron],cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[gottron.id],mode:'exam',stage,selected:stage==='feedback'?1:null,attemptId:'gottron-qa',answerText:'',reasoning:''}}));
  assert.doesNotMatch(gottronScreen('options'),/clinic[a-z-]+\/01.webp|Qué mirar en la imagen/);
  assert.match(gottronScreen('feedback'),/Qué mirar en la imagen.*?\/clinical-media\/01.webp/);
  assert.match(gottronScreen('feedback'),/clinical-media-marker.*?CC BY-SA 3.0/);
  const noHints={...questions[0],id:'no-case-hints',prompt:'Paciente en control. ¿Qué alternativa corresponde?',images:[]};
  const noHintsHtml=renderToStaticMarkup(React.createElement(Study,{data:{questions:[noHints],cards:{},attempts:[],settings:{retention:.9}},session:{index:0,queue:[noHints.id],mode:'exam',stage:'options',attemptId:'no-hints',highlightActive:true}}));
  assert.doesNotMatch(noHintsHtml,/case-highlight-switch|case-highlight-hint|case-highlight-ink/);
  const dom=new JSDOM('<div id="root"></div>',{url:'https://example.org'});
  globalThis.window=dom.window;globalThis.document=dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  dom.window.HTMLElement.prototype.scrollIntoView=()=>{};
  const root=createRoot(document.getElementById('root'));let recorded;let resume;
  function Harness(){
   const [session,setSession]=useState({index:0,queue:[questions[0].id],mode:'exam',stage:'options',selected:null,confidence:null,attemptId:'tap'});
   const [show,setShow]=useState(true);
   const [data,save]=useState({questions,cards:{},attempts:[],settings:{retention:.9},revision:0});
   resume=()=>setShow(true);
   return show?React.createElement(Study,{session,setSession,data,onStudyFlag:()=>{},exit:()=>setShow(false),commit:async next=>{recorded=next;save(next);},notify:m=>{throw Error(m);}}):null;
  }
  try{
   await act(async()=>root.render(React.createElement(Harness)));
   const tool=()=>document.querySelector('.case-highlight-switch');
   const marks=()=>[...document.querySelectorAll('.case mark')].map(n=>n.textContent);
   const tap=async el=>act(async()=>el.click());
   const plain=document.querySelector('.case').textContent;
   assert.equal(tool().getAttribute('aria-pressed'),'false');
   assert.equal(tool().getAttribute('aria-label'),'Ver pistas del caso');
   assert.equal(tool().textContent,'');
   assert.equal(tool().nextElementSibling?.classList.contains('pm-study-signal-actions'),true);
   assert.equal(document.getElementById(tool().getAttribute('aria-controls')).firstElementChild?.classList.contains('case'),true);
   assert.equal(document.querySelector('.case-highlight-stem button')!==null,false);
   assert.ok(tool().compareDocumentPosition(document.querySelector('.case'))&dom.window.Node.DOCUMENT_POSITION_FOLLOWING);
   assert.ok(tool().compareDocumentPosition(document.querySelector('.option'))&dom.window.Node.DOCUMENT_POSITION_FOLLOWING);
   assert.deepEqual(marks(),[]);
   await tap(tool());
   assert.equal(tool().getAttribute('aria-pressed'),'true');
   assert.equal(document.querySelector('.case').textContent,plain);
   const selected=marks();
   assert.ok(selected.includes('tos productiva con esputo amarillo'));
   assert.ok(!selected.includes('fiebre'));
   assert.ok(selected.some(text=>text.includes('infiltrados pulmonares')));
   assert.equal(document.querySelectorAll('.case button').length,0);
   await tap(tool());
   assert.deepEqual(marks(),[]);
   await tap(tool());
   assert.equal(recorded,undefined,'automatic clues must not mark an answer');
   await tap(document.querySelector('.study-top button'));
   await act(async()=>resume());
   assert.deepEqual(marks(),selected);
   await tap(document.querySelectorAll('button.option')[1]);
   assert.deepEqual(marks(),[]);
   const reasoning=document.querySelector('.case-reasoning');
   assert.ok(reasoning);
   assert.deepEqual([...reasoning.querySelectorAll('mark')].map(n=>n.textContent),selected);
   assert.match(reasoning.textContent,/exudado rico en neutrófilos/);
   assert.equal(document.querySelector('.case').textContent,plain);
   assert.equal(tool(),null);
   assert.equal(recorded.attempts.length,1);assert.equal(recorded.attempts[0].selected,1);assert.equal(recorded.attempts[0].correct,false);assert.equal(recorded.attempts[0].rating,1);assert.equal(recorded.attempts[0].confidence,null);
   assert.match(document.body.textContent,/Progreso guardado/);
  }finally{await act(async()=>root.unmount());dom.window.close();}
 }finally{await unlink(file).catch(()=>{});}
});
