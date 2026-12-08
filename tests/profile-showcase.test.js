import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {createRoot} from 'react-dom/client';

test('the profile showcase displays earned medals only, honors featured order, and opens the collection',async()=>{
 const out='src/components/profile.showcase-test.mjs';
 const previous={window:globalThis.window,document:globalThis.document,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.invalid'});let root;
 try{
  await build({entryPoints:['src/components/ProfileShowcase.jsx'],outfile:out,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:ProfileShowcase,showcaseMedals}=await import('../'+out);
  const first={id:'first',label:'Primer paso',series:'practice',tier:'Inicial',level:1,unlocked:true};
  const third={id:'third',label:'Constancia clínica',series:'practice',tier:'Bronce',level:3,unlocked:true};
  const century={id:'century',label:'Centena clínica',series:'explore',tier:'Oro',level:7,unlocked:true};
  const perfect={id:'perfect-1',label:'Primera ronda perfecta',series:'perfect',tier:'Inicial',level:1,unlocked:true};
  const fischer={id:'fischer-64',label:'Odio la medicina',series:'duels',tier:'Especial',level:10,unlocked:false};
  const achievements=[first,third,century,perfect,fischer];
  assert.deepEqual(showcaseMedals(achievements,['fischer-64','first']).map(a=>a.id),['first']);
  assert.deepEqual(showcaseMedals(achievements,['third','century','first']).map(a=>a.id),['third','century','first']);
  assert.deepEqual(showcaseMedals(achievements,[]).map(a=>a.id),['century','third','perfect-1']);
  const fischerHtml=renderToStaticMarkup(React.createElement(ProfileShowcase,{achievements:[{...fischer,unlocked:true}]}));
  assert.match(fischerHtml,/data-fischer-king/);
  assert.match(fischerHtml,/Odio la medicina/);
  for(const [id,file] of [['master-3','terreno-conocido'],['master-4','criterio-amplio'],['recover-3','vuelta-al-caso'],['correct-2','buen-ojo-clinico']]){
   const medal={id,label:file,unlocked:true,tier:'Bronce',level:3};
   const html=renderToStaticMarkup(React.createElement(ProfileShowcase,{achievements:[medal]}));
   assert.ok(html.includes('data-achievement-art="'+id+'"'));
   assert.ok(html.includes('/achievement-icons/'+file+'.svg'));
   const locked=renderToStaticMarkup(React.createElement(ProfileShowcase,{achievements:[{...medal,unlocked:false}],featured:[id]}));
   assert.doesNotMatch(locked,/data-achievement-art/);
  }
  const emptyHtml=renderToStaticMarkup(React.createElement(ProfileShowcase,{achievements:[fischer]}));
  assert.doesNotMatch(emptyHtml,/Odio la medicina|<li/);
  assert.match(emptyHtml,/Aún no hay logros desbloqueados/);
  Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
  const host=document.querySelector('#root');root=createRoot(host);
  let opened=0;
  await act(async()=>root.render(React.createElement(ProfileShowcase,{achievements,featured:['first'],onShowAll:()=>opened++})));
  assert.equal(host.querySelector('h2').textContent,'Vitrina de logros');
  assert.deepEqual([...host.querySelectorAll('li strong')].map(el=>el.textContent),['Primer paso']);
  assert.equal(host.querySelector('[data-award="fischer-64"]'),null);
  await act(async()=>host.querySelector('button').click());assert.equal(opened,1);
 }finally{
  if(root)await act(async()=>root.unmount());
  Object.assign(globalThis,previous);dom.window.close();await unlink(out).catch(()=>{});
 }
});

test('an accepted friend sees the chosen display first, can reveal other earned medals, and sees nothing private',async()=>{
 const out='src/components/friend.showcase-test.mjs';
 const saved={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 const dom=new JSDOM('<div id="root"></div>',{url:'https://example.invalid'});
 let root;
 try{
  await build({entryPoints:['src/components/Friends.jsx'],outfile:out,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:Friends}=await import('../'+out);
  const visible={uid:'visible',alias:'Ana',social:{name:'Ana',featured:['perfect-1']},achievements:[{id:'habit',label:'Ritmo',series:'streak',tier:'Inicial'},{id:'perfect-1',label:'Primera ronda perfecta',series:'perfect',tier:'Inicial'}]};
  const hidden={uid:'hidden',alias:'Leo',social:{name:'Leo',featured:[]},achievements:null};
  Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true,fetch:async()=>Response.json({me:{alias:'Cris'},friends:[visible,hidden]})});
  dom.window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  dom.window.HTMLDialogElement.prototype.close=function(){this.open=false;};
  const host=document.querySelector('#root');root=createRoot(host);
  await act(async()=>root.render(React.createElement(Friends,{data:{attempts:[]}})));
  const click=async button=>{assert.ok(button);await act(async()=>button.click());};
  await click(host.querySelector('[aria-label="Ver perfil de Ana"]'));
  assert.deepEqual([...host.querySelectorAll('.pm-showcase-tile')].map(el=>el.dataset.award),['perfect-1']);
  assert.equal(host.querySelector('#fc-other-badges').hidden,true);
  await click(host.querySelector('[aria-controls="fc-other-badges"]'));
  assert.equal(host.querySelector('#fc-other-badges').hidden,false);
  assert.match(host.querySelector('#fc-other-badges').textContent,/Ritmo/);
  await click(host.querySelector('[aria-label="Cerrar perfil"]'));
  await click(host.querySelector('[aria-label="Ver perfil de Leo"]'));
  assert.equal(host.querySelector('.pm-showcase'),null);
 }finally{
  if(root)await act(async()=>root.unmount());
  Object.assign(globalThis,saved);dom.window.close();await unlink(out).catch(()=>{});
 }
});
