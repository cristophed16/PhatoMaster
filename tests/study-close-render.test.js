import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unlink} from 'node:fs/promises';
import 'fake-indexeddb/auto';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {freshState,loadDraft,loadState,saveDraft,saveState,selectProfile,hasPendingProgress} from '../src/core/storage.js';
import {createLibraryLearningState,librarySessionSnapshot,recordInitialChoice} from '../src/core/libraryLearning.js';
import {gardenWallet} from '../src/core/gardenNursery.js';

for(const kind of ['study','garden','switch'])test(kind==='switch'?'El Jardín deja retomar, cancelar o cambiar de planta conservando las respuestas':kind==='garden'?'Finalizar un refuerzo acredita monedas aparte de las estrellas':'La tarjeta no tiene Guardar y cerrar y Pausar sesión conserva el acierto',async()=>{
 const garden=kind!=='study',switchPlot=kind==='switch';
 const file='src/App.study-close-render-test.mjs',uid='test-save-close-'+kind;
 const dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example/#estudio'}),originals=new Map();
 const set=(k,value)=>{originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value,writable:true,configurable:true});};
 let root,releaseProgress;
 const progressGate=new Promise(resolve=>{releaseProgress=resolve;});
 let holdProgress=false;
 try{
  await build({entryPoints:['src/App.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App}=await import('../'+file);
  for(const [k,v] of Object.entries({window:dom.window,document:dom.window.document,navigator:dom.window.navigator,localStorage:dom.window.localStorage,IS_REACT_ACT_ENVIRONMENT:true}))set(k,v);
  window.scrollTo=()=>{};window.HTMLElement.prototype.scrollIntoView=()=>{};
  window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  window.HTMLDialogElement.prototype.close=function(){this.open=false;};
  const base=JSON.parse(readFileSync('public/pilot.json','utf8')).slice(0,switchPlot?11:garden?12:5);
  const questions=base.map((q,i)=>({...q,id:'close-q'+i,images:[],...(garden?{book:'ENAM 2025',chapter:'2',chapterTitle:'Segunda parcela'}:{})}));
  const firstQuestion=switchPlot?{...questions[0],id:'first-plot',chapter:'1',chapterTitle:'Primera parcela'}:null;
  if(firstQuestion)questions.push(firstQuestion);
  const prior=garden?questions.filter((q,i)=>(switchPlot?i<9||q.id==='first-plot':i<5)).map((q,i)=>({id:'old-'+i,questionId:q.id,correct:true,rating:3,retrospectiveConfidence:'hesitant',gardenGrowth:true,at:new Date(Date.now()-30*864e5).toISOString()})):[];
  if(switchPlot)for(const [i,times] of [[0,3],[1,2],[2,1]])for(let j=0;j<times;j++){
   prior.push({id:'miss-'+i+'-'+j,questionId:questions[i].id,correct:false,rating:1,at:new Date(Date.now()-31*864e5+j*1000).toISOString()});
  }
  const initial=garden&&!switchPlot?questions.slice(0,4).map((q,i)=>({id:'new-'+i,questionId:q.id,correct:true,rating:3,gardenGrowth:false,at:new Date(Date.now()-10000+i).toISOString()})):[];
  const learning=initial.reduce((state,a,i)=>recordInitialChoice(state,a.questionId,a.id,questions[i].answer,true,questions[i].answer),createLibraryLearningState('close-fixture'));
  const session={queue:switchPlot?[firstQuestion.id]:questions.slice(0,5).map(q=>q.id),index:garden&&!switchPlot?4:0,mode:'exam',fromLibrary:true,gardenStudy:garden,...(garden&&!switchPlot?{gardenReview:{key:'enam::ENAM 2025::2',bank:'enam',title:'Segunda parcela',size:5}}:{}),learning,stage:'options',attemptId:'close-attempt',selected:null,completedAttemptIds:[],seconds:0};
  selectProfile(uid,false);
  const fresh=freshState(questions);
  let backend=await saveState({...fresh,enamBankRevision:45,enamPracticeRevision:1,attempts:[...prior,...initial],settings:{...fresh.settings,libraryStudySession:librarySessionSnapshot(session,1)}});
  const startBalance=gardenWallet(backend).balance;
  await saveDraft(session);
  set('fetch',async(path,opt)=>{
   if(path==='/api/enam-manifest')return new Response(null,{status:404});
   if(path==='/api/sync-progress'){
    if(holdProgress)await progressGate;
    if(opt?.method==='POST'){const {questions,...progress}=JSON.parse(opt.body).data;backend={...backend,...progress};}
    return Response.json({version:1,data:{...backend,questions:[]}});
   }
   if(path==='/api/me')return Response.json({uid,owner:false});
   if(path==='/pilot.json')return Response.json(base);
   if(path==='/api/sync'){if(opt?.method==='POST')backend=JSON.parse(opt.body).data;return Response.json({version:1,data:backend});}
   return new Response(null,{status:404});
  });
  root=createRoot(document.querySelector('#root'));
  const until=async fn=>{for(let i=0;i<100&&!fn();i++)await act(()=>new Promise(r=>setTimeout(r,15)));assert.ok(fn());};
  const card=()=>document.querySelector('.question');
  const byLabel=(context,pattern)=>[...context.querySelectorAll('button')].find(b=>pattern.test(b.textContent.trim()));
  await act(async()=>root.render(React.createElement(App)));
  await until(()=>card()&&document.body.textContent.includes('Sincronizado con tu cuenta'));
  if(switchPlot){
   await act(async()=>byLabel(document,/Pausar sesión/).click());
   await until(()=>window.location.hash==='#progreso');
   const secondPlot=()=>document.querySelector('[aria-label="Ver motivos de refuerzo en Segunda parcela"]');
   await until(secondPlot);
   const dialog=()=>document.querySelector('[role="dialog"]');
   assert.equal(document.querySelector('[aria-label="Ver motivos de refuerzo en Primera parcela"]'),null);
   await act(async()=>secondPlot().click());
   assert.equal(secondPlot(),null);
   assert.ok(document.querySelector('.pg-detail .pg-plot-drop[aria-expanded=true]'));
   assert.equal(document.querySelector('.pg-need-reasons').hidden,false);
   assert.doesNotMatch(document.querySelector('.pg-detail').textContent,/La alerta se actualiza/);
   const book=()=>document.querySelector('[aria-label="Estudiar 2 preguntas del ENAM en Segunda parcela"]');
   assert.equal(book().textContent.trim(),'2');
   await act(async()=>book().click());
   assert.match(dialog().textContent,/Iniciar otro refuerzo cierra la sesión pausada/);
   assert.match(dialog().querySelector('.pm-garden-switch-resume').textContent,/Retomar sesión pausadaPrimera parcela/);
   assert.match(dialog().querySelector('.pm-garden-switch-start').textContent,/Iniciar refuerzo \(2\)Segunda parcela/);
   await act(async()=>byLabel(dialog(),/^Cancelar$/).click());
   assert.equal(dialog(),null);
   assert.equal((await loadState()).settings.libraryStudySession.id,'close-fixture');
   await act(async()=>book().click());
   await act(async()=>dialog().querySelector('.pm-garden-switch-resume').click());
   await until(()=>window.location.hash==='#estudio'&&card());
   assert.equal((await loadState()).settings.libraryStudySession.id,'close-fixture');
   assert.deepEqual((await loadDraft()).queue,[firstQuestion.id]);
   await act(async()=>byLabel(document,/Pausar sesión/).click());
   await until(()=>window.location.hash==='#progreso');
   if(secondPlot())await act(async()=>secondPlot().click());
   await act(async()=>book().click());
   await act(async()=>dialog().querySelector('.pm-garden-switch-start').click());
   await until(()=>window.location.hash==='#estudio'&&card());
   const stored=await loadState();
   assert.notEqual(stored.settings.libraryStudySession.id,'close-fixture');
   assert.equal(stored.settings.libraryStudySession.session.queue.length,2);
   const queue=stored.settings.libraryStudySession.session.queue;
   assert.deepEqual(queue.slice(0,2).toSorted(),['close-q10','close-q9']);
   assert.equal(stored.attempts.length,prior.length);
   await until(()=>backend?.settings?.libraryStudySession?.id===stored.settings.libraryStudySession.id);
   return;
  }
  assert.equal(byLabel(card(),/^Guardar y cerrar$/i),undefined);
  const option=()=>card().querySelectorAll('button.option')[questions[session.index].answer];
  if(garden){
   const latest=await loadState();
   await saveState({...latest,settings:{...latest.settings,fixtureParallelSave:true}});
  }
  if(!garden)holdProgress=true;
  await act(async()=>option().click());
  await until(()=>document.body.textContent.includes('¿Qué tan seguro estabas'));
  assert.equal(byLabel(card(),/^Guardar y cerrar$/i),undefined);
  if(!garden){
   await act(async()=>byLabel(document,/Pausar sesión/).click());
   const warning=()=>document.querySelector('dialog.pm-sync-exit[open]');
   await until(warning);
   assert.equal(window.location.hash,'#estudio');
   assert.equal(await hasPendingProgress(),true);
   assert.match(warning().textContent,/Sincronización pendiente/);
   assert.equal(document.activeElement.textContent,'Esperar');
   await act(async()=>byLabel(warning(),/^Esperar$/).click());
   await until(()=>warning()?.textContent.includes('Esperando confirmación'));
   assert.equal(window.location.hash,'#estudio');
   await act(async()=>{holdProgress=false;releaseProgress();});
   await until(()=>warning()?.textContent.includes('Progreso sincronizado'));
   await act(async()=>byLabel(warning(),/^Salir$/).click());
   await until(()=>window.location.hash!=='#estudio');
   const saved=await loadState();
   assert.equal(saved.attempts.length,1);
   assert.equal(saved.attempts[0].correct,true);
   assert.equal(Object.keys(saved.cards).length,1);
   assert.equal(saved.settings.libraryStudySession.closed,false);
   await until(()=>backend?.attempts?.length===1);
   return;
  }
  await act(async()=>byLabel(document,/^Seguro$/).click());
  await until(()=>window.location.hash==='#practica-completada');
  assert.ok(document.querySelector('[aria-label="3 de 3 estrellas"]'));
  const saved=await loadState();
  assert.equal(saved.attempts.length,10);
  assert.equal(saved.settings.fixtureParallelSave,true);
  assert.equal(saved.attempts.filter(a=>a.gardenReinforcement).length,5);
  assert.equal(gardenWallet(saved).balance-startBalance,8);
  assert.match(document.body.textContent,/5 monedas ganadas/);
  assert.equal(saved.settings.libraryStudySession.closed,true);
  assert.equal(await loadDraft(),undefined);
  await until(()=>backend?.settings?.libraryStudySession?.closed===true);
  const continueButton=()=>document.querySelector('[aria-label="Continuar en Segunda parcela"]');
  assert.ok(continueButton());
  await act(async()=>continueButton().click());
  await until(()=>window.location.hash==='#estudio'&&card());
  const next=await loadState();
  const round=next.settings.libraryStudySession.session;
  assert.equal(round.gardenReview.title,'Segunda parcela');
  assert.equal(round.queue.length,5);
  assert.ok(round.queue.every(id=>questions.slice(5).some(q=>q.id===id)));
  await until(()=>backend?.settings?.libraryStudySession?.id===next.settings.libraryStudySession.id);
 }finally{
  releaseProgress();
  if(root)await act(async()=>{await new Promise(resolve=>setTimeout(resolve,50));root.unmount();});
  for(const [key,descriptor] of originals)if(descriptor)Object.defineProperty(globalThis,key,descriptor);else delete globalThis[key];
  dom.window.close();await unlink(file).catch(()=>{});
 }
});
