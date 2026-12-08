import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,unlink} from 'node:fs/promises';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import 'fake-indexeddb/auto';
import {freshState,selectProfile,saveState,loadState} from '../src/core/storage.js';

test('the home shortcut starts today’s chosen error, grading persists it, and history still schedules the next check',async()=>{
 const outfile='src/App.error-bank.render-test.mjs';
 let root, dom;
 const navigatorConfig=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 const nativeFetch=globalThis.fetch;
 try{
  await build({entryPoints:['src/App.jsx'],outfile,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App}=await import('../'+outfile);
  const qs=JSON.parse(await readFile('public/pilot.json','utf8')).slice(0,2);
  const uid='error-bank-render', q=qs[0];
  selectProfile(uid,false);
  await saveState({...freshState(qs),attempts:[{id:'rapid-error-on-home',rapidRunId:'fast',questionId:q.id,at:new Date().toISOString(),correct:false,rating:1}]});
  dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example'});
  globalThis.window=dom.window;globalThis.document=dom.window.document;globalThis.localStorage=dom.window.localStorage;
  Object.defineProperty(globalThis,'navigator',{configurable:true,value:dom.window.navigator});
  globalThis.IS_REACT_ACT_ENVIRONMENT=true;
  window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
  let server=null;
  globalThis.fetch=async (endpoint,options={})=>{
   if(endpoint==='/api/me')return Response.json({uid,owner:false});
   if(endpoint==='/api/sync'){
    if(options.method==='POST')server=JSON.parse(options.body).data;
    return Response.json({data:server,version:server?1:null});
   }
   throw new Error('Unexpected request '+endpoint);
  };
  root=createRoot(document.querySelector('#root'));
  const tick=()=>new Promise(ok=>setTimeout(ok,30));
  const waitFor=async fn=>{for(let i=0;i<30&&!fn();i++)await act(tick);assert.ok(fn(),'Timed out waiting for user-visible state');};
  const find=(needle)=>[...document.querySelectorAll('button')].find(b=>b.textContent.includes(needle));
  const click=async e=>{assert.ok(e);await act(async()=>e.click());};
  const body=()=>document.body.textContent;
  await act(async()=>root.render(React.createElement(App)));
  await waitFor(()=>find('Revisar errores'));
  await click(find('Revisar errores'));
  assert.match(body(),/Corrige los errores de hoy/);
  assert.match(body(),/Repasar errores de hoy \(1\)/);
  assert.ok(find('Hacer repaso programado').disabled);
  await click(find('Repasar errores de hoy'));
  assert.equal(document.querySelectorAll('.options .option').length,q.options.length);
  assert.match(body(),/1 de 1/);
  await click(document.querySelectorAll('.options .option')[q.answer]);
  await waitFor(()=>find('Terminar sesión'));
  assert.match(body(),/Repaso general \(FSRS\):/);
  assert.match(body(),/Mi banco de errores: siguiente repaso desde el /);
  let state;await act(async()=>{state=await loadState();});
  assert.equal(state.attempts.length,2);
  assert.equal(state.attempts[1].questionId,q.id);
  await click(find('Terminar sesión'));
  assert.match(body(),/1 corregido hoy/);
  assert.match(body(),/1 pregunta programada/);
  assert.ok(find('Repasar errores de hoy').disabled);
  await click(find('Historial'));
  assert.match(body(),/1 desacierto/);
  assert.match(body(),/0\/4 repasos espaciados acertados/);
  await click(find('Volver a intentar'));
  await click(document.querySelectorAll('.options .option')[(q.answer+1)%q.options.length]);
  await waitFor(()=>find('Dudé entre dos'));
  await click(find('Leí mal'));
  await waitFor(()=>find('Leí mal')?.getAttribute('aria-pressed')==='true');
  state=await loadState();
  assert.equal(state.attempts.length,3);
  assert.equal(state.attempts[2].errorReflection.reason,'misread');
  assert.equal(state.attempts[2].correct,false);
  await click(find('Terminar sesión'));
  await click(find('Leí mal (1)'));
  assert.equal(document.querySelectorAll('.eb-list .eb-row').length,1);
  assert.match(document.querySelector('.eb-row').textContent,/Leí mal/);
 }finally{
  if(root)await act(async()=>root.unmount());
  if(dom)dom.window.close();
  globalThis.fetch=nativeFetch;
  if(navigatorConfig)Object.defineProperty(globalThis,'navigator',navigatorConfig);
  await unlink(outfile).catch(()=>{});
 }
});
