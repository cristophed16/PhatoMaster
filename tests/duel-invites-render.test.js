import {test} from 'node:test';
import assert from 'node:assert/strict';
import {unlink} from 'node:fs/promises';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';

test('an incoming challenge triggers a dismissible popup and stays in Amigos until accepted',async()=>{
 const file='src/components/duel-invites.render-test.mjs';
 await build({stdin:{contents:"export {default as FriendsHub} from './FriendsHub.jsx'; export {useDuelInvites,DuelInvitePopup} from './DuelInvites.jsx';",resolveDir:'src/components'},outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {FriendsHub,DuelInvitePopup,useDuelInvites}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const previous={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 let inbox=[];
 const incoming={id:'duel-1',role:'guest',state:'pending',opponent:'Alex',lives:5,duration:600,starts:null,version:0,serverNow:1000};
 const own={...incoming,id:'duel-2',role:'host',opponent:'Beto'};
 const finished={...incoming,id:'duel-3',state:'finished',opponent:'Carlos'};
 globalThis.fetch=async(path,opts)=>{
  if(path==='/api/duels?scope=invites'||path==='/api/duels?scope=active')return Response.json({duels:inbox});
  if(path==='/api/duels?scope=history')return Response.json({duels:[],nextCursor:null});
  if(path==='/api/duels?catalog=1')return Response.json({topics:[{id:'mixto',label:'Mixto',count:100}]});
  if(path==='/api/friends')return Response.json({me:{alias:'Cris'},friends:[]});
  assert.equal(path,'/api/duels?id=duel-1');
  assert.notEqual(opts.method,'POST','Opening should not accept the challenge automatically');
  return Response.json(incoming);
 };
 function Screen(){
  const invites=useDuelInvites(true),[dismissed,dismiss]=React.useState(''),[selected,open]=React.useState('');
  return React.createElement(React.Fragment,null,React.createElement(DuelInvitePopup,{invite:selected?null:invites.find(i=>i.id!==dismissed),onOpen:open,onDismiss:dismiss}),React.createElement(FriendsHub,{data:{attempts:[]},showDuels:Boolean(selected),go:()=>open(''),invites,requestedDuel:selected,openInvite:open}));
 }
 const el=document.querySelector('#app'),root=createRoot(el);
 try{
  await act(async()=>root.render(React.createElement(Screen)));
  assert.doesNotMatch(el.textContent,/Nuevo reto|Retos recibidos/);
  inbox=[incoming,own,finished];
  await act(async()=>window.dispatchEvent(new window.Event('focus')));
  assert.match(el.querySelector('.duel-invite-popup').textContent,/Alex te retó a un duelo de 10 min · 5 vidas/);
  assert.match(el.querySelector('.duel-invite-list').textContent,/Alex/);
  assert.doesNotMatch(el.textContent,/Beto|Carlos/);
  await act(async()=>el.querySelector('[aria-label="Ocultar el aviso"]').click());
  assert.equal(el.querySelector('.duel-invite-popup'),null);
  assert.ok(el.querySelector('.duel-invite-list'));
  await act(async()=>el.querySelector('[aria-label="Ver reto de Alex"]').click());
  assert.match(el.textContent,/Duelo con Alex/);
  assert.match(el.textContent,/Aceptar y empezar/);
 }finally{
  await act(async()=>root.unmount());dom.window.close();Object.assign(globalThis,previous);
  await unlink(file);
 }
});
