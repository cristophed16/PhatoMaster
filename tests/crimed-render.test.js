import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {unlink} from 'node:fs/promises';
import 'fake-indexeddb/auto';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {CRIMED_BANK_REVISION} from '../src/core/installCrimed.js';
import {ENAM_BANK_REVISION} from '../src/core/installEnam.js';
import {freshState} from '../src/core/storage.js';
import {crimedPayload} from './fixtures/crimed-sample.js';

test('Owner opens dedicated CRIMED and studies a specialty without mixing ENAM',async()=>{
 const file='src/App.crimed-render-test.mjs';
 const dom=new JSDOM('<main id="root"></main>',{url:'https://pathomaster.example/#crimed'});
 const originals=new Map();
 const set=(k,value)=>{originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value,writable:true,configurable:true});};
 let root;
 try{
  await build({entryPoints:['src/App.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App}=await import('../'+file);
  set('window',dom.window);set('document',dom.window.document);set('navigator',dom.window.navigator);set('localStorage',dom.window.localStorage);set('IS_REACT_ACT_ENVIRONMENT',true);
  dom.window.scrollTo=()=>{};dom.window.HTMLElement.prototype.scrollIntoView=()=>{};
  const samples=JSON.parse(fs.readFileSync('public/pilot.json','utf8')).slice(0,2);
  let backend={...freshState(samples),enamBankRevision:ENAM_BANK_REVISION};
  let loaded=0;
  backend={...backend,enamBankRevision:45,enamPracticeRevision:1};
  set('fetch',async(path,opt)=>{
   if(path==='/api/enam-manifest')return new Response(null,{status:404});
   if(path==='/api/sync-progress'){
    if(opt?.method==='POST'){const {questions,...progress}=JSON.parse(opt.body).data;backend={...backend,...progress};}
    return Response.json({version:1,data:{...backend,questions:[]}});
   }
   if(path==='/api/me')return Response.json({uid:'test-crimed-owner',owner:true});
   if(path==='/pilot.json')return Response.json(samples);
   if(path==='/api/crimed-bank?revision='+CRIMED_BANK_REVISION){loaded++;return Response.json({...crimedPayload(),version:CRIMED_BANK_REVISION});}
   if(path==='/api/sync'){
    if(opt?.method==='POST')backend=JSON.parse(opt.body).data;
    return Response.json({version:1,data:backend});
   }
   throw Error('Unexpected test fetch '+path);
  });
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(App)));
  for(let i=0;i<80&&!document.body.textContent.includes('Sincronizado con tu cuenta');i++)await act(async()=>await new Promise(r=>setTimeout(r,15)));
  assert.match(document.body.textContent,/Sincronizado con tu cuenta/);
  assert.equal(loaded,1);
  assert.equal(backend.questions.length,303);
  assert.match(document.body.textContent,/301 preguntas originales/);
  const waitFor=async predicate=>{for(let i=0;i<75&&!predicate();i++)await act(async()=>await new Promise(r=>setTimeout(r,15)));assert.ok(predicate());};
  const click=async el=>{assert.ok(el);await act(async()=>el.click());};
  const button=(container,label)=>[...container.querySelectorAll('button')].find(b=>b.textContent.trim()===label);
  await click(document.querySelector('button[aria-label="Estudiar Pediatría"]'));
  const dialog=document.querySelector('[role="dialog"]');
  const [,scope]=dialog.querySelectorAll('select');
  assert.equal(scope.value,'crimed:ped');
  assert.ok([...scope.options].every(o=>o.value.startsWith('crimed:')));
  await click(button(dialog,'Comenzar sesión'));
  const study=document.querySelector('.study');
  assert.match(study.textContent,/Caso separado Pediatría/);
  assert.match(study.textContent,/CRIMED 2026/);
  assert.doesNotMatch(study.textContent,/Fuente de este caso/);
  assert.equal(study.querySelectorAll('.pm-scratch-toggle').length,4);
  await click(study.querySelector('[aria-label="Tachar alternativa A"]'));
  const answer=study.querySelector('.option');
  assert.equal(answer.disabled,true);
  assert.equal(answer.closest('.pm-choice-row').dataset.crossed,'true');
  assert.doesNotMatch(study.textContent,/Progreso guardado/);
  await click(study.querySelector('[aria-label="Restaurar alternativa A"]'));
  assert.equal(answer.disabled,false);
  await click([...study.querySelectorAll('.option')][0]);
  assert.equal(study.querySelectorAll('.pm-scratch-toggle').length,0);
  await waitFor(()=>document.querySelector('.study')?.textContent.includes('Progreso guardado'));
  await waitFor(()=>document.body.textContent.includes('Sincronizado con tu cuenta'));
  assert.match(document.querySelector('.study').textContent,/Primera razón/);
  assert.match(document.querySelector('.study').textContent,/Cuarta razón/);
  assert.ok(document.querySelector('.study a[href^="https://uroweb.org"]'));
  assert.equal(document.querySelector('#pm-primary-nav [aria-label="CRIMED"]'),null);
  assert.equal(document.querySelector('#pm-primary-nav [aria-label="Repaso rápido"]'),null);
  await click(document.querySelector('#pm-primary-nav [aria-label="Biblioteca"]'));
  assert.match(document.querySelector('.shelf-crimed').textContent,/301 preguntas · Banco independiente/);
  await click(button(document.querySelector('main'),'Abrir CRIMED'));
  assert.equal(document.querySelector('#pm-primary-nav [aria-current="page"]').getAttribute('aria-label'),'Biblioteca');
  await click([...document.querySelectorAll('main button')].find(b=>b.textContent.includes('Errores de CRIMED')));
  assert.equal(document.querySelector('main h1').textContent,'Errores de CRIMED');
  assert.match(document.querySelector('main').textContent,/Repasar errores de hoy \(1\)/);
  await click([...document.querySelectorAll('nav button')].find(b=>b.textContent.includes('Mi banco de errores')));
  assert.match(document.querySelector('main').textContent,/No hay desaciertos guardados/);
 }finally{
  if(root)await act(async()=>await new Promise(r=>setTimeout(r,80)));
  if(root)await act(async()=>root.unmount());
  for(const [key,descriptor] of originals)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
  dom.window.close();await unlink(file).catch(()=>{});
 }
});
