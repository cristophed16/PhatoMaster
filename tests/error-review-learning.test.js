import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React,{act,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {renderToStaticMarkup} from 'react-dom/server';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
import {unlink} from 'node:fs/promises';

test('el repaso del banco usa confianza, oculta la repetición y no genera otro intento',async()=>{
 const file=new URL('../src/components/Study.error-review-test.mjs',import.meta.url),doneFile=new URL('../src/components/StudyCompletion.error-review-test.mjs',import.meta.url);
 const questions=JSON.parse(fs.readFileSync('public/pilot.json','utf8')),question=questions[0],wrong=(question.answer+1)%question.options.length;
 let root,dom;
 try{
  await build({entryPoints:['src/components/Study.jsx'],outfile:fileURLToPath(file),bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  await build({entryPoints:['src/components/StudyCompletion.jsx'],outfile:fileURLToPath(doneFile),bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const [{default:Study},{default:StudyCompletion}]=await Promise.all([import(file.href),import(doneFile.href)]);
  const data={questions,cards:{},attempts:[],settings:{retention:.9}};
  const review=renderToStaticMarkup(React.createElement(Study,{data,session:{index:0,queue:[question.id],mode:'exam',stage:'feedback',selected:wrong,attemptId:'saved-miss',errorReview:'all',errorBankReview:true},}));
  assert.match(review,/study-error-review/);
  assert.match(review,/¿Qué tan seguro estabas al responder\?/);
  assert.match(review,/library-confidence-hesitant/);
  assert.ok(review.indexOf('answer-note missed')<review.indexOf('answer-note-priority-key'),'la explicación del error debe preceder a la explicación de la clave');

  dom=new JSDOM('<div id="root"></div>',{url:'https://example.org'});
  globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.IS_REACT_ACT_ENVIRONMENT=true;window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
  let finish,commits=0;
  function Harness(){
   const [session,setSession]=useState({index:0,queue:[question.id],mode:'exam',stage:'options',selected:null,attemptId:'retry',errorReview:'repeat',errorBankReview:true,errorBankPractice:true,errorBankRevealed:{},errorBankPracticeAnswers:{}});
   return React.createElement(Study,{data,session,setSession,commit:async()=>{commits++;},onFinish:(ids,method)=>{finish={ids,method};},exit:()=>{},notify:message=>{throw Error(message);}});
  }
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(Harness)));
  const overlay=document.querySelector('.library-recall-overlay');assert.ok(overlay);
  assert.equal(document.querySelector('.library-recall-options').getAttribute('aria-hidden'),'true');
  await act(async()=>overlay.click());
  assert.equal(document.querySelector('.library-recall-options').hasAttribute('aria-hidden'),false);
  await act(async()=>document.querySelectorAll('.study-error-review .option')[wrong].click());
  assert.equal(finish,undefined);
  assert.ok(document.querySelector('.library-confidence-buttons'));
  const sure=[...document.querySelectorAll('.library-confidence-buttons button')].find(button=>button.textContent==='Seguro');
  await act(async()=>sure.click());
  assert.deepEqual(finish.ids,[]);
  assert.equal(finish.method.errorBankPracticeComplete,true);
  assert.deepEqual(finish.method.errorBankPracticeAnswers[question.id],{selected:wrong,correct:false,confidence:'sure'});
  assert.equal(commits,0);
  const summary=renderToStaticMarkup(React.createElement(StudyCompletion,{report:{right:0,attempted:1,coins:0,errorStreakBonus:0,plots:[],achievements:[]},errorReview:{correct:0,wrong:1,highConfidenceErrors:1,wrongIds:[question.id]},onRepeatErrors:()=>{},onAccept:()=>{}}));
  assert.match(summary,/Aciertos/);assert.match(summary,/Errores de alta confianza/);assert.match(summary,/Repetir errores/);
  assert.doesNotMatch(summary,/Repetición|Recuperados al repetir/);
 }finally{if(root)await act(async()=>root.unmount());dom?.window.close();await unlink(file).catch(()=>{});await unlink(doneFile).catch(()=>{});}
});
