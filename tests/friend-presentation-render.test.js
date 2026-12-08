import test from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {friendView} from '../server/social-profile.js';

test('Amigos shows the shared cover, avatar, frame, and title, and refreshes privacy before opening a profile',async()=>{
 const file='src/components/friends-presentation.render-test.mjs';
 await build({entryPoints:['src/components/Friends.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:Friends}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const prev={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const row={uid:'friend',alias:'Alias del amigo',visible:1,achievements_visible:1,fischer_award:'fischer-64',presentation:JSON.stringify({name:'Amiga de prueba',color:'gold',banner:'aurora',bio:'Bio compartida',rewards:{avatar:'gran-maestro-avatar',frame:'tablero',cover:'fischer-nocturno',title:'gran-maestro'}})};
 globalThis.fetch=async path=>{assert.equal(path,'/api/friends');return Response.json({me:{alias:'Cris'},friends:[friendView(row)]});};
 const el=document.querySelector('#app'),root=createRoot(el);
 try {
  await act(async()=>root.render(React.createElement(Friends,{data:{attempts:[]},challenge:()=>{},openProfile:()=>{}})));
  assert.equal(el.querySelector('.fc-card-cover').dataset.rewardCover,'fischer-nocturno');
  assert.equal(el.querySelector('.fc-friend-card .pm-profile-avatar').dataset.rewardFrame,'tablero');
  assert.ok(el.querySelector('.fc-friend-card [data-premium-owner]'));
  await act(async()=>el.querySelector('[aria-label="Ver perfil de Amiga de prueba"]').click());
  const d=el.querySelector('dialog[open]');
  assert.ok(d);
  assert.equal(d.querySelector('.fc-profile-cover').dataset.rewardCover,'fischer-nocturno');
  assert.match(d.textContent,/Gran maestro de guardia/);
  assert.match(d.textContent,/Bio compartida/);
  await act(async()=>d.querySelector('[aria-label="Cerrar perfil"]').click());
  row.visible=0;
  await act(async()=>el.querySelector('[aria-label="Ver perfil de Amiga de prueba"]').click());
  const hidden=el.querySelector('dialog[open]');
  assert.match(hidden.textContent,/Alias del amigo.*no comparte/s);
  assert.doesNotMatch(hidden.textContent,/Bio compartida|Gran maestro de guardia/);
  assert.equal(el.querySelector('.fc-card-cover,.fc-profile-cover,[data-premium-owner]'),null);
 } finally {
  await act(async()=>root.unmount());dom.window.close();Object.assign(globalThis,prev);await unlink(file);
 }
});
