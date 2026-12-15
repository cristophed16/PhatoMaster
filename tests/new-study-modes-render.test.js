import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unlink} from 'node:fs/promises';
import 'fake-indexeddb/auto';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {freshState} from '../src/core/storage.js';

test('home launches standalone Pase de visita, gives a safe transfer empty state and records a fresh mixed simulation',async()=>{
 const file='src/App.new-study-modes-render-test.mjs';
 const dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example/#hemostasia'});
 const originals=new Map();
 const set=(k,value)=>{originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value,writable:true,configurable:true});};
 let root;
 try{
  await build({entryPoints:['src/App.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App}=await import('../'+file);
  set('window',dom.window);set('document',dom.window.document);set('navigator',dom.window.navigator);set('localStorage',dom.window.localStorage);set('IS_REACT_ACT_ENVIRONMENT',true);
  dom.window.scrollTo=()=>{};dom.window.HTMLElement.prototype.scrollIntoView=()=>{};
  const base=JSON.parse(readFileSync('public/pilot.json','utf8')).slice(0,6);
  const questions=base.slice(0,5).map((q,i)=>({...q,id:`test-enam-modes-${i}`,book:'ENAM 2025',chapter:i<3?'3':'5',chapterTitle:i<3?'Pediatría':'Cirugía General',prompt:`Caso ENAM de prueba número ${i}`,images:[],answer:1,provenance:{bank:'ENAM 2025',label:'ENAM ficticio para prueba'}}));
  questions.push({...base[5],id:'crimed-2026-mi-99',book:'CRIMED 2026',chapter:'mi',chapterTitle:'Medicina interna',prompt:'Caso CRIMED excluido',provenance:{bank:'CRIMED 2026'}});
  let backend=freshState(questions),gameRecords=[];
  backend.attempts=[{id:'solved',questionId:questions[0].id,at:new Date().toISOString(),rating:3,correct:true}];
  backend={...backend,enamBankRevision:45,enamPracticeRevision:1};
  set('fetch',async(path,opt)=>{
   if(path==='/api/enam-manifest')return new Response(null,{status:404});
   if(path==='/api/sync-progress'){
    if(opt?.method==='POST'){const {questions,...progress}=JSON.parse(opt.body).data;backend={...backend,...progress};}
    return Response.json({version:1,data:{...backend,questions:[]}});
   }
   if(path==='/api/me')return Response.json({uid:'test-study-modes-render',owner:false});
   if(path==='/pilot.json')return Response.json(base);
   if(path==='/api/sync'){
    if(opt?.method==='POST')backend=JSON.parse(opt.body).data;
    return Response.json({version:1,data:backend});
   }
   if(path==='/api/hemostasis-matches'){
    gameRecords.push(JSON.parse(opt.body));return Response.json({ok:true,duplicate:false});
   }
   throw Error('Unexpected test fetch '+path);
  });
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(App)));
  for(let i=0;i<80&&!document.body.textContent.includes('Sincronizado con tu cuenta');i++)await act(async()=>await new Promise(r=>setTimeout(r,15)));
  assert.match(document.body.textContent,/Sincronizado con tu cuenta/);
  const named=(container,re)=>[...container.querySelectorAll('button')].find(b=>re.test((b.getAttribute('aria-label')||b.textContent).trim()));
  const click=async el=>{assert.ok(el);await act(async()=>el.click());};
  const home=()=>document.querySelector('.pm-study-home');
  const dialog=()=>document.querySelector('[role="dialog"]');
  assert.equal(dom.window.location.hash,'','El enlace antiguo vuelve a Mi espacio');
  assert.ok(home());
  assert.equal(named(document.querySelector('#pm-primary-nav'),/^Hemostasia$/),undefined);
  assert.equal(named(home(),/^Hemostasia/),undefined);
  await click(named(document.querySelector('#pm-primary-nav'),/^Videojuegos$/));
  assert.equal(dom.window.location.hash,'#videojuegos');
  assert.equal(document.querySelector('#pm-primary-nav [aria-current="page"]')?.getAttribute('aria-label'),'Videojuegos');
  assert.match(document.body.textContent,/Hemostasia/);
  await click(named(document,/^Jugar/));
  assert.equal(dom.window.location.hash,'#videojuego-hemostasia');
  assert.equal(document.querySelector('.pm-hemostasis-fullscreen iframe')?.getAttribute('src'),'/games/hemostasia-personal.html');
  assert.equal(document.querySelector('.app')?.getAttribute('data-pm-nav-hidden'),'true');
  const frame=document.querySelector('.pm-hemostasis-fullscreen iframe');
  const result={type:'pathomaster:hemostasis-result',gameId:'8f18a5d1-6e87-4d10-8a11-cd28ea7c7439',score:1234,won:true,level:1,rank:'interno',patient:'sano',seconds:37,volemia:92,maxThrombosis:12,errors:1};
  const send=(data,origin='https://pathomaster.example',source=frame.contentWindow)=>dom.window.dispatchEvent(new dom.window.MessageEvent('message',{origin,source,data}));
  await act(async()=>{send(result);await new Promise(r=>setTimeout(r,0));});
  await act(async()=>{send(result);send(result,'https://attacker.example');send(result,'https://pathomaster.example',dom.window);await new Promise(r=>setTimeout(r,0));});
  assert.equal(gameRecords.length,1);
  assert.deepEqual(gameRecords[0],result);
  await click(named(document,/^Volver a Videojuegos$/));
  assert.equal(dom.window.location.hash,'#videojuegos');
  assert.equal(document.querySelector('.pm-hemostasis-fullscreen iframe'),null);
  await click(named(document.querySelector('#pm-primary-nav'),/^Mi espacio$/));
  await click(named(home(),/^Pase de visita/));
  assert.equal(dom.window.location.hash,'#pase-de-visita');
  assert.ok(named(document,/^Empezar caso:/));
  await click(named(document,/Volver al inicio/));
  // Revancha clínica now lives in the unified «Errores» space.
  await click(named(document.querySelector('#pm-primary-nav'),/^Errores$/));
  await click(named(document,/^Revancha clínica/));
  assert.match(dialog().textContent,/no hay casos nuevos vinculados/);
  assert.ok(named(dialog(),/^Comenzar revancha$/).disabled);
  await click(named(dialog(),/^Cerrar$/));
  await click(named(document.querySelector('#pm-primary-nav'),/^Mi espacio$/));
  await click(named(home(),/^Simulacro ENAM/));
  assert.equal(dom.window.location.hash,'#simulacros-enam');
  for(let i=0;i<60&&!named(document,/^Iniciar simulacro nuevo/);i++)await act(async()=>new Promise(r=>setTimeout(r,10)));
  assert.ok(named(document,/^Iniciar simulacro nuevo/));
  assert.ok(named(document,/^Revisar historial/));
  await click(named(document,/^Revisar historial/));
  assert.match(document.querySelector('.pm-simulation-history').textContent,/Historial de simulacros/);
  assert.match(document.querySelector('.pm-simulation-history').textContent,/Cuando completes un simulacro/);
  await click(named(document,/^Iniciar simulacro nuevo/));
  assert.match(dialog().textContent,/4 de 4 preguntas nuevas disponibles/);
  await click(named(dialog(),/^Comenzar simulacro$/));
  assert.equal(dom.window.location.hash,'#estudio');
  assert.equal(document.querySelector('.app')?.getAttribute('data-pm-simulation-session'),'true');
  const stems=new Set();
  for(let i=0;i<4;i++){
   const study=document.querySelector('.rapid-study');
   assert.ok(study);
   const text=study.querySelector('.case').textContent;
   assert.match(text,/Caso ENAM de prueba número [1-4]/);
   stems.add(text);
   assert.ok(study.querySelector('[role=timer]'));
   assert.doesNotMatch(study.textContent,/Pistas en el título|Caso CRIMED/);
   await click(study.querySelector('.rapid-option'));
  }
  assert.equal(stems.size,4);
  for(let i=0;i<80&&dom.window.location.hash!=='#repaso-rapido';i++)await act(async()=>await new Promise(r=>setTimeout(r,12)));
  assert.equal(dom.window.location.hash,'#repaso-rapido');
  assert.match(document.body.textContent,/Pediatría/);
  assert.match(document.body.textContent,/Cirugía General/);
  for(let i=0;i<100&&!document.body.textContent.includes('Sincronizado con tu cuenta');i++)await act(async()=>await new Promise(r=>setTimeout(r,15)));
  assert.match(document.body.textContent,/Sincronizado con tu cuenta/);
 }finally{
  if(root)await act(async()=>root.unmount());
  for(const [key,descriptor] of originals)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
  dom.window.close();await unlink(file).catch(()=>{});
 }
});
