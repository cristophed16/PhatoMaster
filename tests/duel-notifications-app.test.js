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

test('global solo and group invitations let players pause and resume the same study question',async()=>{
 const file='src/App.duel-notifications-test.mjs';
 const dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example',pretendToBeVisual:true});
 const originals=new Map();
 const set=(k,value)=>{originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value,writable:true,configurable:true});};
 const nativeClock=Date.now;let time=nativeClock(),root,solos=[],groups=[],requested=[];
 const guest='fixture-guest',id='fixture-grupo';
 const group={id,state:'lobby',role:'guest',status:'invited',duration:300,lives:3,host:'Lucía',topic:'Tema grupal ficticio',players:[{uid:'a',alias:'Lucía',status:'ready'},{uid:guest,alias:'Jugador',status:'invited'},{uid:'b',alias:'Álex',status:'invited'}]};
 const solo={id:'fixture-solo',state:'pending',role:'guest',opponent:'Álex',opponentUid:'b',duration:300,lives:3,starts:null,ends:null,totalQuestions:12,review:[],version:0,comparison:true,self:{errors:0,correct:0}};
 try{
  await build({entryPoints:['src/App.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App}=await import('../'+file);
  set('window',dom.window);set('document',dom.window.document);set('navigator',dom.window.navigator);set('localStorage',dom.window.localStorage);set('IS_REACT_ACT_ENVIRONMENT',true);
  dom.window.scrollTo=()=>{};
  const questions=JSON.parse(readFileSync('public/pilot.json','utf8')).slice(0,4);
  const data=freshState(questions);
  set('fetch',async(path,opt)=>{
   if(path==='/api/me')return Response.json({uid:guest,owner:false});
   if(path==='/pilot.json')return Response.json(questions);
   if(path==='/api/sync')return Response.json({version:1,data});
   if(path==='/api/duels?catalog=1')return Response.json({topics:[{id:'mixto',label:'Mixto',count:12}]});
   if(path==='/api/friends')return Response.json({me:{alias:'Jugador'},friends:[]});
   if(path==='/api/duels?scope=invites'||path==='/api/duels?scope=active')return Response.json({duels:solos});
   if(path==='/api/duels?scope=history')return Response.json({duels:[],nextCursor:null});
   if(path.startsWith('/api/duels?id='))return Response.json({...solo,serverNow:time});
   if(path==='/api/group-duels?scope=invites'||path==='/api/group-duels?scope=active')return Response.json({rooms:groups});
   if(path==='/api/group-duels?scope=history')return Response.json({rooms:[],nextCursor:null});
   const detail={...group,serverNow:time,version:0,totalQuestions:12};
   if(path==='/api/group-duels?id='+id)return Response.json(detail);
   if(path==='/api/group-duels'&&opt?.method==='POST'){
    requested.push(JSON.parse(opt.body));groups=[{...group,status:'ready'}];
    return Response.json({...detail,status:'ready',version:1,players:detail.players.map(p=>p.uid===guest?{...p,status:'ready'}:p)});
   }
   return new Response(null,{status:404});
  });
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(App)));
  for(let i=0;i<80&&!document.querySelector('.pm-study-home');i++)await act(async()=>await new Promise(r=>setTimeout(r,15)));
  assert.ok(document.querySelector('.pm-study-home'));
  const button=(ctx,re)=>[...ctx.querySelectorAll('button')].find(b=>re.test(b.textContent.trim()));
  const click=async el=>{assert.ok(el);await act(async()=>el.click());};
  const refresh=async()=>act(async()=>window.dispatchEvent(new window.Event('focus')));
  const popup=()=>document.querySelector('.duel-invite-popup');
  Date.now=()=>time;
  const home=document.querySelector('.pm-study-home');
  await click(button(home,/^Otras formas de estudiar/));
  await click(button(home,/^Solo marcar claves/));
  await click(button(document.querySelector('[role=dialog]'),/^Comenzar sesión$/));
  const study=document.querySelector('.study');
  assert.ok(study,'the selected study mode opens a question session');
  const stem=study.querySelector('.case').textContent;
  assert.match(study.textContent,/Solo marcar claves · 1 de 4/);
  groups=[group,{...group,id:'not-me',role:'host'}];
  await refresh();
  assert.match(popup().textContent,/Lucía.*duelo grupal/);
  assert.equal(dom.window.location.hash,'#estudio');
  await click(button(popup(),/^Pausar y ver reto$/));
  assert.deepEqual(requested,[]);
  assert.match(document.querySelector('.pg-room').textContent,/Tema grupal ficticio/);
  await click(button(document,/^Estoy listo$/));
  assert.deepEqual(requested,[{action:'accept',id}]);
  time+=36000;
  await click(button(document,/^Retomar estudio$/));
  assert.equal(document.querySelector('.study .case').textContent,stem);
  assert.match(document.querySelector('.study').textContent,/Solo marcar claves · 1 de 4/);
  solos=[solo];
  await refresh();
  assert.match(popup().textContent,/Álex/);
  await click(button(popup(),/^Pausar y ver reto$/));
  assert.match(document.body.textContent,/Aceptar y empezar/);
  assert.equal(popup(),null);
  await click(button(document,/^Retomar estudio$/));
  assert.equal(document.querySelector('.study .case').textContent,stem);
  assert.equal(requested.length,1);
 } finally {
  Date.now=nativeClock;
  if(root)await act(async()=>root.unmount());
  // Let already-started startup sync promises settle before restoring jsdom globals.
  await act(async()=>await new Promise(resolve=>setTimeout(resolve,0)));
  for(const [k,d] of originals)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];
  dom.window.close();await unlink(file).catch(()=>{});
 }
});
