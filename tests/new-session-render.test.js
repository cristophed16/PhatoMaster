import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {unlink} from 'node:fs/promises';
import 'fake-indexeddb/auto';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {freshState} from '../src/core/storage.js';

test('The study launcher shows only new questions, offers a shorter session, and links to errors when exhausted',async()=>{
 const file='src/App.new-session-render-test.mjs';
 const dom=new JSDOM('<main id="root"></main>',{url:'https://pathomaster.example'});
 const originals=new Map();
 const set=(k,value)=>{originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value,writable:true,configurable:true});};
 let root;
 try{
  await build({entryPoints:['src/App.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App}=await import('../'+file);
  set('window',dom.window);set('document',dom.window.document);set('navigator',dom.window.navigator);set('localStorage',dom.window.localStorage);set('IS_REACT_ACT_ENVIRONMENT',true);
  dom.window.scrollTo=()=>{};dom.window.HTMLElement.prototype.scrollIntoView=()=>{};
  const samples=JSON.parse(fs.readFileSync('public/pilot.json','utf8')).slice(0,5).map((q,i)=>({...q,chapter:i<2?'21':'22',chapterTitle:i<2?'Sección ya respondida':'Sección nueva',prompt:i<2?'Pregunta ya contestada '+i:'Pregunta nueva '+i}));
  const basics=samples.map((q,i)=>({...q,id:`basic-${i}`,book:'ENAM 2025',chapter:'16',chapterTitle:'Ciencias Básicas',prompt:`Pregunta básica ${i+1}`}));
  let backend=freshState([...samples,...basics]);backend.attempts=[...samples.slice(0,2),...basics].map((q,i)=>({id:'history-'+i,at:'2026-12-01T00:00:00Z',correct:i===0,rating:i===0?3:1,questionId:q.id}));
  set('fetch',async(path,opt)=>{
   if(path==='/api/me')return Response.json({uid:'test-new-session-render',owner:false});
   if(path==='/pilot.json')return Response.json(samples);
   if(path==='/api/sync-progress')return Response.json({data:null,version:null});
   if(path==='/api/sync'){
    if(opt?.method==='POST')backend=JSON.parse(opt.body).data;
    return Response.json({version:1,data:backend});
   }
   throw Error('Unexpected test fetch '+path);
  });
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(App)));
  for(let i=0;i<80&&!document.querySelector('[aria-label="Sincronización: Sincronizado con tu cuenta"]');i++)await act(async()=>await new Promise(r=>setTimeout(r,15)));
  assert.ok(document.querySelector('[aria-label="Sincronización: Sincronizado con tu cuenta"]'));
  const click=async el=>{assert.ok(el);await act(async()=>el.click());};
  const select=async(el,value)=>await act(async()=>{el.value=value;el.dispatchEvent(new dom.window.Event('change',{bubbles:true}));});
  const button=(container,label)=>[...container.querySelectorAll('button')].find(b=>b.textContent.trim()===label);
  await click([...document.querySelectorAll('.pm-today button')].find(b=>b.textContent.includes('Solo marcar claves')));
  let dialog=document.querySelector('[role="dialog"]');
  const [,scope,limit]=dialog.querySelectorAll('select');
  await select(scope,samples[0].book+'::21');
  assert.match(dialog.textContent,/No quedan preguntas nuevas/);
  assert.equal(button(dialog,'Comenzar sesión').disabled,true);
  assert.ok(button(dialog,'Abrir mi banco de errores'));
  await select(scope,'all');await select(limit,'20');
  assert.match(dialog.textContent,/Quedan 3 preguntas nuevas. La sesión tendrá solo esas preguntas./);
  await click(button(dialog,'Comenzar sesión'));
  const study=document.querySelector('.study');
  assert.match(study.textContent,/1 de 3/);
  assert.match(study.textContent,/Pregunta nueva [234]/);
  assert.doesNotMatch(study.textContent,/Pregunta ya contestada/);
  const {history,location}=dom.window;
  const travel=async step=>act(async()=>{step();await new Promise(r=>setTimeout(r,45));});
  assert.equal(location.hash,'#estudio');
  assert.equal(history.state.pathomaster.depth,1);
  await travel(()=>history.back());
  assert.equal(location.hash,'');
  assert.ok(button(document,'Continuar sesión'));
  await travel(()=>history.forward());
  assert.equal(location.hash,'#estudio');
  assert.match(document.querySelector('.study').textContent,/1 de 3/);
  await travel(()=>document.querySelector('[aria-label="Atrás en PathoMaster"]').click());
  assert.equal(location.hash,'');
  assert.ok(button(document,'Continuar sesión'));

  // Enter through the standard study launcher, then opt in to repeating a completed ENAM subject.
  await click([...document.querySelectorAll('.pm-today button')].find(b=>b.textContent.includes('Solo marcar claves')));
  dialog=document.querySelector('[role="dialog"]');
  await select(dialog.querySelectorAll('select')[1],'enam:bas');
  assert.equal(button(dialog,'Comenzar sesión').disabled,true);
  await click(button(dialog,'Repetir preguntas respondidas (5)'));
  assert.match(dialog.textContent,/La ronda tendrá 5 de 5 preguntas respondidas/);
  await click(button(dialog,'Comenzar repetición'));
  assert.match(document.querySelector('.study').textContent,/1 de 5/);
  assert.match(document.querySelector('.study').textContent,/Pregunta básica/);
  assert.match(document.body.textContent,/Repetición de preguntas respondidas/);
  assert.equal(backend.attempts.length,7);

 }finally{
  if(root)await act(async()=>root.unmount());
  for(const [key,descriptor] of originals)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
  dom.window.close();await unlink(file).catch(()=>{});
 }
});
