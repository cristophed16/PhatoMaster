import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import 'fake-indexeddb/auto';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {freshState} from '../src/core/storage.js';
import {clinicalTransferGroups} from '../src/content/clinical-transfer.js';
import {ENAM_SIMULATION} from '../src/core/studyModes.js';

test('Inicio launches a different clinical case and a no-hints ENAM simulation, with exact weakest-specialty review',async()=>{
 const outfile='src/App.study-modes-render-test.mjs';
 const dom=new JSDOM('<main id="root"></main>',{url:'https://pathomaster.example'});
 const props=new Map();
 const set=(k,value)=>{props.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value,writable:true,configurable:true});};
 let root;
 try{
  await build({entryPoints:['src/App.jsx'],outfile,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App}=await import('../'+outfile);
  set('window',dom.window);set('document',dom.window.document);set('navigator',dom.window.navigator);set('localStorage',dom.window.localStorage);set('IS_REACT_ACT_ENVIRONMENT',true);
  window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
  const [first,alternate]=clinicalTransferGroups.find(([label])=>label==='Apendicitis aguda')[1];
  const make=(id,chapter,chapterTitle,prompt,bank='ENAM 2025')=>({id,book:bank,chapter,chapterTitle,topic:chapterTitle,concept:chapterTitle,
   number:1,prompt,options:['Primera clave','Segunda opción','Tercera opción','Cuarta opción'],answer:0,images:[],
   originalExplanation:'Comentario de prueba.',addedExplanation:'',distractors:['Uno','Dos','Tres','Cuatro'],provenance:{kind:'bibliographic',bank,label:'Fuente de prueba'}});
  const missed=make(first,'5','Cirugía general','Caso original: escolar con dolor periumbilical, vómitos y fiebre. Al examen tiene defensa abdominal de predominio derecho. ¿Qué le ocurre?');
  const revenge=make(alternate,'5','Cirugía general','Caso alternativo: adulto que presenta anorexia y dolor continuo en el hipogastrio. Durante el examen, el dolor se reproduce al extender la cadera. ¿Qué sospechas?');
  const ped=make('enam-pediatria','3','Pediatría','Caso nuevo pediátrico: un escolar consulta por un hallazgo inesperado. ¿Qué opción corresponde?');
  const medicine=make('enam-medicina','17','Cardiología','Caso nuevo cardiológico: el electrocardiograma confirma un hallazgo inesperado. ¿Qué conducta corresponde?');
  const other=make('other-1','4','Otra biblioteca','Este caso no debe entrar al simulacro.','Robbins');
  const qs=[missed,revenge,ped,medicine,other];
  let backend=freshState(qs);backend.attempts=[{id:'missed',questionId:first,at:new Date(Date.now()-20000).toISOString(),selected:2,correct:false,written:null,rating:1}];
  backend={...backend,enamBankRevision:45,enamPracticeRevision:1};
  set('fetch',async(path,opt)=>{
   if(path==='/api/enam-manifest')return new Response(null,{status:404});
   if(path==='/api/sync-progress'){
    if(opt?.method==='POST'){const {questions,...progress}=JSON.parse(opt.body).data;backend={...backend,...progress};}
    return Response.json({version:1,data:{...backend,questions:[]}});
   }
   if(path==='/api/me')return Response.json({uid:'test-study-modes-render',owner:false,alias:'Lucía de prueba'});
   if(path==='/pilot.json')return Response.json(qs);
   if(path==='/api/sync'){
    if(opt?.method==='POST')backend=JSON.parse(opt.body).data;
    return Response.json({version:1,data:backend});
   }
   return Response.json({error:'No aplica a prueba'},{status:404});
  });
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(App)));
  for(let i=0;i<70&&!document.body.textContent.includes('Sincronizado con tu cuenta');i++)await act(async()=>new Promise(r=>setTimeout(r,15)));
  assert.match(document.body.textContent,/Sincronizado con tu cuenta/);
  const $=s=>document.querySelector(s);
  const body=()=>document.body.textContent;
  const click=async(el)=>{assert.ok(el,'Falta el control');await act(async()=>el.click());};
  const until=async(fn)=>{for(let i=0;i<70&&!fn();i++)await act(async()=>new Promise(r=>setTimeout(r,15)));assert.ok(fn());};
  const btn=(s,part)=>[...document.querySelectorAll(s)].find(b=>b.textContent.includes(part));
  const sidebar=$('#pm-navigation');
  assert.deepEqual([...sidebar.querySelectorAll('.sidebar-label')].map(x=>x.textContent),['Estudiar','Videojuegos','Mi material','Mi progreso']);
  assert.equal(sidebar.querySelector('.pm-profile-entry strong').textContent,'Lucía de prueba');
  assert.match($('main h1').textContent,/Tu espacio de estudio/);
  assert.ok(sidebar.querySelector('[aria-label="Amigos"]'));
  assert.equal(sidebar.querySelector('[aria-label="Importar material"]'),null);
  await click(sidebar.querySelector('[aria-label="Biblioteca"]'));
  await click($('main [aria-label="Añadir material"]'));
  assert.equal(dom.window.location.hash,'#importar');
  assert.equal(sidebar.querySelector('[aria-current="page"]').getAttribute('aria-label'),'Biblioteca');
  await click($('button[aria-label="Atrás en PathoMaster"]'));
  await until(()=>dom.window.location.hash==='#biblioteca');

  await click(sidebar.querySelector('[aria-label="Ocultar menú lateral"]'));
  assert.equal($('.app').dataset.pmNavHidden,'true');
  assert.equal($('.app').dataset.pmNavCompact,undefined);
  const showSidebar=$('[aria-label="Mostrar menú lateral"]');
  assert.equal(document.activeElement,showSidebar);
  await click(showSidebar);
  assert.equal($('.app').dataset.pmNavHidden,undefined);
  assert.equal(document.activeElement,sidebar.querySelector('[aria-label="Ocultar menú lateral"]'));
  const progressEntry=btn('.pm-nav-group button','Mi progreso');
  assert.match(progressEntry.closest('.pm-nav-group').textContent,/Mi progreso/);
  await click(btn('.pm-mobile-tabs button','Progreso'));
  assert.match($('main h1').textContent,/Jardín del progreso/);
  assert.equal(btn('.pm-mobile-tabs button','Progreso').getAttribute('aria-current'),'page');
  await click($('details.pg-analytics summary'));
  await click(btn('.pg-rapid-history button','Historial de repasos rápidos'));
  assert.equal(dom.window.location.hash,'#repaso-rapido');
  assert.equal($('#pm-primary-nav [aria-current="page"]').getAttribute('aria-label'),'Mi progreso');
  await click(btn('.pm-mobile-tabs button','Inicio'));
  await click(btn('.pm-desk-challenge-paths button','Revancha clínica'));
  assert.match($('[role="dialog"]').textContent,/Hay 1 caso nuevo/);
  await click(btn('[role="dialog"] button','Comenzar revancha'));
  assert.match($('.study').textContent,/Caso alternativo/);
  assert.doesNotMatch($('.study').textContent,/Caso original/);
  await click($('.study .option'));
  await until(()=>btn('.study button','Terminar sesión'));
  await click(btn('.study button','Terminar sesión'));
  assert.match($('.session-garden').textContent,/Recompensas del repaso/);
  assert.doesNotMatch($('.session-garden').textContent,/Otras plantas por cuidar|riego urgente|regar ahora/i);
  await click(btn('.rapid-done-actions button','Aceptar'));
  await click(btn('.pm-desk-challenge-paths button','Simulacro ENAM'));
  await until(()=>$('.pm-simulation-new'));
  await click($('.pm-simulation-new'));
  assert.match($('[role="dialog"]').textContent,/2 de 2 preguntas nuevas/);
  await click(btn('[role="dialog"] button','Comenzar simulacro'));
  assert.ok($('.rapid-study [role="timer"]'));
  assert.equal($('.rapid-clue-toggle'),null);
  assert.doesNotMatch($('.rapid-study').textContent,/Caso original|Caso alternativo|Otra biblioteca|Comentario del libro/);
  for(let i=0;i<2;i++){
   const p=$('.case').textContent;
   assert.match(p,/Caso nuevo/);
   await click(document.querySelectorAll('.rapid-option')[p.includes('pediátrico')?1:0]);
  }
  await until(()=>body().includes('Resultado del simulacro ENAM'));
  assert.match(body(),/Resultado del simulacro ENAM/);
  assert.match($('.enam-sim-breakdown').textContent,/Donde más puntos perdiste: Pediatría/);
  assert.match($('.enam-sim-breakdown').textContent,/Cardiología/);
  await click(btn('.rapid-results > button','Historial de repasos'));
  assert.equal(dom.window.location.hash,'#simulacros-enam');
  await click($('.pm-simulation-history-toggle'));
  await until(()=>$('.pm-simulation-history'));
  assert.match($('.pm-simulation-history').textContent,/Historial de simulacros/);
  assert.match($('.pm-simulation-runs').textContent,/Simulacro ENAM/);
  await click($('.pm-simulation-runs button'));
  assert.equal(dom.window.location.hash,'#repaso-rapido');
  assert.match($('main h1').textContent,/Resultado del simulacro ENAM/);
  await click(btn('.enam-sim-breakdown button','Repasar errores de Pediatría'));
  await click(btn('[role="dialog"] button','Repasar 1 desacierto'));
  assert.match($('.study').textContent,/Caso nuevo pediátrico/);
  assert.doesNotMatch($('.study').textContent,/Caso nuevo cardiológico/);
  for(let i=0;i<20&&!backend.rapidRuns?.length;i++)await act(async()=>new Promise(r=>setTimeout(r,15)));
  assert.equal(backend.rapidRuns[0].scope,ENAM_SIMULATION);
  assert.equal(backend.rapidRuns[0].answers.length,2);
 }finally{
  if(root)await act(async()=>root.unmount());
  for(const [k,d] of props)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];
  dom.window.close();
  await unlink(outfile).catch(()=>{});
 }
});
