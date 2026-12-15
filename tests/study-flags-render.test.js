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
import {ENAM_BANK_REVISION,ENAM_PRACTICE_REVISION} from '../src/core/installEnam.js';

test('a marked lucky answer stays correct and remains available from the sidebar',async()=>{
 const file='src/App.study-flags-render-test.mjs';
 const dom=new JSDOM('<main id="root"></main>',{url:'https://pathomaster.example'});
 const originals=new Map();
 const set=(k,value)=>{originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value,writable:true,configurable:true});};
 let root;
 try{
  await build({entryPoints:['src/App.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App}=await import('../'+file);
  set('window',dom.window);set('document',dom.window.document);set('navigator',dom.window.navigator);set('localStorage',dom.window.localStorage);set('IS_REACT_ACT_ENVIRONMENT',true);
  dom.window.scrollTo=()=>{};dom.window.HTMLElement.prototype.scrollIntoView=()=>{};
  const q={...JSON.parse(fs.readFileSync('public/pilot.json','utf8'))[0],id:'flag-sample-u1',prompt:'Caso que puedo acertar por azar.'};
  let backend={...freshState([q]),enamBankRevision:ENAM_BANK_REVISION,enamPracticeRevision:ENAM_PRACTICE_REVISION};
  set('fetch',async(path,opt)=>{
   if(path==='/api/enam-manifest')return new Response(null,{status:404});
   if(path==='/api/sync-progress'){
    if(opt?.method==='POST'){const {questions,...progress}=JSON.parse(opt.body).data;backend={...backend,...progress};}
    return Response.json({version:1,data:{...backend,questions:[]}});
   }
   if(path==='/api/me')return Response.json({uid:'test-study-flags-render',owner:false});
   if(path==='/pilot.json')return Response.json([q]);
   if(path==='/api/sync'){
    if(opt?.method==='POST')backend=JSON.parse(opt.body).data;
    return Response.json({version:1,data:backend});
   }
   throw Error('Unexpected test fetch '+path);
  });
  const until=async pred=>{for(let i=0;i<100&&!pred();i++)await act(async()=>new Promise(r=>setTimeout(r,15)));assert.ok(pred());};
  const click=async el=>{assert.ok(el);await act(async()=>el.click());};
  const button=(label,within=document)=>[...within.querySelectorAll('button')].find(b=>b.textContent.trim()===label);
  const flag=()=>document.querySelector('main [aria-label="Marcar para repasar"], main [aria-label="Quitar marca de repaso"]');
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(App)));
  await until(()=>document.body.textContent.includes('Sincronizado con tu cuenta'));
  await click([...document.querySelectorAll('.pm-home-simple button')].find(b=>b.textContent.includes('Solo marcar claves')));
  await click(button('Comenzar sesión',document.querySelector('[role="dialog"]')));
  assert.equal(flag().getAttribute('aria-pressed'),'false');
  await click(flag());
  await until(()=>flag()?.getAttribute('aria-pressed')==='true');
  await until(()=>backend.settings?.studyFlags?.[q.id]?.active===true);
  await until(()=>document.body.textContent.includes('Sincronizado con tu cuenta'));
  await click(document.querySelectorAll('.study .option')[q.answer]);
  await until(()=>backend.attempts.length===1&&!!document.querySelector('.study .option.correct'));
  assert.equal(backend.attempts[0].correct,true);
  // Marked questions are reviewed from Mi biblioteca → Marcadas.
  await click(document.querySelector('#pm-primary-nav [aria-label="Mi biblioteca"]'));
  await click(button('Repasar las marcadas (1)'));
  assert.equal(window.location.hash,'#marcadas');
  assert.match(document.querySelector('.pm-marked-list').textContent,/Ya la acertaste/);
  await click(button('Repasar esta pregunta'));
  assert.ok(document.querySelector('[role="dialog"]'));
  await click(button('Repasar 1 pregunta',document.querySelector('[role="dialog"]')));
  assert.equal(window.location.hash,'#estudio');
  assert.match(document.querySelector('.study').textContent,/Caso que puedo acertar por azar/);
  assert.equal(flag().getAttribute('aria-pressed'),'true');
  await click(flag());
  await until(()=>backend.settings?.studyFlags?.[q.id]?.active===false);
  assert.equal(backend.attempts.length,1);
  assert.equal(backend.attempts[0].correct,true);
  await until(()=>document.body.textContent.includes('Sincronizado con tu cuenta'));
 }finally{
  if(root)await act(async()=>root.unmount());
  for(const [key,descriptor] of originals)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
  dom.window.close();await unlink(file).catch(()=>{});
 }
});
