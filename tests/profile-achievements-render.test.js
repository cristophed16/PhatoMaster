import {test} from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {achievementsFor,FISCHER_BADGE} from '../server/social-profile-shape.js';

test('profile shows only earned badges by default and separates locked badges in ordered, keyboard-accessible tabs',async()=>{
 const file='src/components/profile.achievements-render-test.mjs';
 await build({entryPoints:['src/components/MyProfile.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:MyProfile}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const prev={window:globalThis.window,document:globalThis.document,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const el=document.querySelector('#app'),root=createRoot(el);
 const active=()=>el.querySelector('[role="tabpanel"]:not([hidden])');
 const tab=id=>el.querySelector('#pm-award-tab-'+id);
 try{
  const items=[...achievementsFor({attempts:80,explored:26,correct:55}),FISCHER_BADGE];
  await act(async()=>root.render(React.createElement(MyProfile,{screen:'awards',value:{},achievements:items})));
  assert.equal(tab('unlocked').getAttribute('aria-selected'),'true');
  assert.equal(active().querySelectorAll('li[data-earned="false"]').length,0);
  assert.equal(active().querySelectorAll('li[data-earned="true"]').length,4);
  assert.equal(active().querySelectorAll('.pm-secret-badge').length,1);
  assert.ok(active().querySelector('.pm-secret-piece svg[data-fischer-king]'));
  assert.equal(active().querySelectorAll('li[data-earned="true"] button[aria-haspopup=dialog]').length,0);
  assert.equal(active().querySelector('[aria-label="Previsualizar recompensa: Primer paso"]'),null);
  assert.deepEqual([...active().querySelectorAll('.pm-profile-award-group>h3')].map(x=>x.textContent),['Práctica','Exploración','Aciertos']);
  await act(async()=>tab('unlocked').dispatchEvent(new dom.window.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true})));
  assert.equal(document.activeElement,tab('locked'));
  assert.equal(tab('locked').getAttribute('aria-selected'),'true');
  assert.equal(active().querySelectorAll('li[data-earned="true"],.pm-secret-badge').length,0);
  assert.equal(active().querySelectorAll('li[data-earned="false"]').length,8);
  assert.doesNotMatch(active().textContent,/días de estudio/);
  for(const card of active().querySelectorAll('li[data-earned="false"]')){
   assert.equal(!!card.querySelector('button[aria-haspopup=dialog]'),!!card.querySelector('.pm-reward-hint'));
  }
  assert.equal(active().querySelector('[aria-label="Previsualizar recompensa: Constancia clínica"]'),null);
  assert.deepEqual([...active().querySelectorAll('.pm-profile-award-group:first-of-type h4')].slice(0,2).map(x=>x.textContent),['Constancia clínica','Medio millar']);
  await act(async()=>tab('unlocked').click());
  assert.equal(active().querySelectorAll('li[data-earned="false"]').length,0);
  const pendingFischer={...FISCHER_BADGE,unlocked:false,current:17};
  await act(async()=>root.render(React.createElement(MyProfile,{screen:'awards',value:{},achievements:[...achievementsFor({}),pendingFischer]})));
  assert.doesNotMatch(active().textContent,/Odio la medicina/);
  assert.match(active().textContent,/Todavía no has desbloqueado ningún logro/);
  await act(async()=>[...active().querySelectorAll('button')].find(x=>x.textContent==='Ver logros pendientes').click());
  assert.equal(active().id,'pm-award-panel-locked');
  assert.match(active().querySelector('.pm-secret-badge').textContent,/Odio la medicina.*64 duelos.*más de 1\.500 puntos.*17 de 64 victorias válidas/s);
  assert.equal(active().querySelector('.pm-special-progress progress').value,17);
  assert.equal(active().querySelector('.pm-secret-badge button.pm-profile-pin'),null);
  const previewAction=active().querySelector('.pm-secret-badge button[aria-haspopup=dialog]');
  assert.equal(previewAction.textContent.trim(),'Previsualizar recompensa');
  assert.equal(el.querySelector('.pm-rewards-header button[aria-haspopup=dialog]'),null);
  assert.ok(!el.querySelector('.pm-profile > .pm-profile-preview .pm-profile-avatar'));
  assert.equal(el.querySelector('button[type=submit]'),null);
  await act(async()=>previewAction.click());
  let dialog=el.querySelector('dialog[open]');
  assert.ok(dialog);
  assert.match(dialog.textContent,/PREVISUALIZANDO/);
  assert.match(dialog.textContent,/Recompensa no desbloqueada/);
  assert.match(dialog.textContent,/Gran maestro de guardia/);
  assert.ok(dialog.querySelector('[data-reward-frame=tablero] svg[data-fischer-king]'));
  assert.ok(dialog.querySelector('.pm-profile-banner[data-reward-cover=fischer-nocturno]'));
  assert.equal(dialog.querySelector('[data-reward-frame=tablero] .pm-fischer-crest'),null);
  assert.equal(dialog.querySelectorAll('.pm-profile-preview [data-reward-frame=tablero] svg[data-fischer-king]').length,1);
  const king=dialog.querySelector('[data-reward-frame=tablero] [data-fischer-crown=top]');
  assert.ok(king);assert.match(king.getAttribute('transform'),/^translate\(0 -\d+\)$/);
  assert.deepEqual([...dialog.querySelectorAll('button')].map(button=>button.getAttribute('aria-label')),
   ['Cerrar previsualización','Detener animación de portada']);
  await act(async()=>dialog.querySelector('[aria-label="Detener animación de portada"]').click());
  assert.ok(dialog.querySelector('.pm-cover-reveal-art[data-motion-off]'));
  await act(async()=>dialog.querySelector('[aria-label="Reproducir animación de portada"]').click());
  assert.equal(dialog.querySelector('.pm-cover-reveal-art[data-motion-off]'),null);
  assert.equal(el.querySelector('button[type=submit]'),null);
  assert.ok(!el.querySelector('.pm-profile > .pm-profile-preview .pm-profile-avatar'));
  await act(async()=>dialog.querySelector('[aria-label="Cerrar previsualización"]').click());
  assert.equal(el.querySelector('dialog'),null);
  await act(async()=>root.render(React.createElement(MyProfile,{screen:'shop',achievements:[...achievementsFor({}),pendingFischer]})));
  await act(async()=>el.querySelector('.pm-rewards-header button[aria-haspopup=dialog]').click());
  dialog=el.querySelector('dialog[open]');
  await act(async()=>dialog.dispatchEvent(new dom.window.Event('cancel',{bubbles:false,cancelable:true})));
  assert.equal(el.querySelector('dialog'),null);
  assert.equal(el.querySelector('button[type=submit]'),null);
  const libraryRewards=[['century','antigua','Biblioteca antigua'],['master-3','atlas','Atlas anatómico'],['rapid-five','guardia','Guardia de noche']];
  const all=achievementsFor({});
  await act(async()=>root.render(React.createElement(MyProfile,{screen:'shop',value:{name:'Nombre privado'},achievements:all})));
  const profileBefore=el.querySelector('button[type=submit]');
  for(const [badge,theme,label] of libraryRewards){
   const button=el.querySelector('.pm-rewards [aria-label="Previsualizar: '+label+'"]');
   assert.ok(button, badge);
   await act(async()=>button.click());
   dialog=el.querySelector('dialog[open]');
   const sample=dialog.querySelector('[data-shelf-theme='+theme+']');
   assert.ok(sample);
   assert.match(sample.textContent,/Banco ENAM.*Cardiología.*Pediatría/s);
   assert.equal(sample.querySelectorAll('button').length,0);
   assert.equal(sample.querySelector('.shelf-edition-plaque'),null);
   assert.equal(sample.querySelectorAll('.shelf-cover').length,3);
   assert.equal(dialog.querySelector('.pm-profile-preview'),null);
   assert.match(dialog.textContent,/PREVISUALIZANDO/);
   assert.doesNotMatch(dialog.textContent,/Nombre privado/);
   assert.equal(dialog.querySelectorAll('button').length,1);
   await act(async()=>dialog.querySelector('button').click());
  }
  assert.equal(el.querySelector('button[type=submit]'),profileBefore);
 }finally{
  await act(async()=>root.unmount());
  Object.assign(globalThis,prev);dom.window.close();
  await unlink(file);
 }
});

test('new achievement counts guide profile to awards, and only the opened achievement clears',async()=>{
 const file='src/components/profile.achievement-notices-render-test.mjs';
 await build({entryPoints:['src/components/MyProfile.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:MyProfile}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const prev={window:globalThis.window,document:globalThis.document,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const el=document.querySelector('#app'),root=createRoot(el),seen=[];
 const awards=[{id:'step',label:'Paso firme',description:'Acierta diez preguntas diferentes.',unlocked:true},{id:'next',label:'Pase de sala',description:'Completa dos casos.',unlocked:true}];
 function Fixture(){
  const [screen,setScreen]=React.useState('overview'),[newAchievements,setNew]=React.useState(awards);
  return React.createElement(MyProfile,{screen,value:{},achievements:awards,newAchievements,navigate:page=>setScreen(page==='profile-awards'?'awards':'overview'),onReadAchievement:id=>{seen.push(id);setNew(old=>old.filter(a=>a.id!==id));}});
 }
 try{
  await act(async()=>root.render(React.createElement(Fixture)));
  const all=el.querySelector('[aria-label="Logros: 2 nuevos"]');
  assert.equal(all.querySelector('.pm-achievement-notice-count').textContent,'2');
  await act(async()=>all.click());
  assert.deepEqual(seen,[]);
  const panel=el.querySelector('.pm-award-notices');
  assert.equal(panel.querySelector('.pm-achievement-notice-count').textContent,'2');
  await act(async()=>panel.querySelector('li button').click());
  assert.deepEqual(seen,['step']);
  assert.equal(panel.querySelector('.pm-achievement-notice-count').textContent,'1');
  assert.match(panel.querySelector('.pm-award-notice-detail').textContent,/Acierta diez preguntas diferentes/);
  assert.equal(document.activeElement.textContent,'Paso firme');
  assert.match(panel.querySelector('li button').textContent,/Pase de sala/);
  await act(async()=>panel.querySelector('li button').click());
  assert.deepEqual(seen,['step','next']);
  assert.equal(panel.querySelector('.pm-achievement-notice-count'),null);
 }finally{await act(async()=>root.unmount());Object.assign(globalThis,prev);dom.window.close();await unlink(file);}
});
