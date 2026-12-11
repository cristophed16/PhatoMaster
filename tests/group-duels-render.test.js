import {test} from 'node:test';
import assert from 'node:assert/strict';
import {unlink,readFile} from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import {build} from 'esbuild';
import {JSDOM} from 'jsdom';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {groupDuelRequest} from '../server/group-duels.js';

test('Amigos opens a group room, lets a guest accept, and reveals group comparison at the end',async()=>{
 const file='src/components/group-duel.render-test.mjs';
 await build({entryPoints:['src/components/FriendsHub.jsx'],outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
 const {default:FriendsHub}=await import('../'+file);
 const dom=new JSDOM('<div id="app"></div>',{url:'https://example.org',pretendToBeVisual:true});
 const prev={window:globalThis.window,document:globalThis.document,fetch:globalThis.fetch,IS_REACT_ACT_ENVIRONMENT:globalThis.IS_REACT_ACT_ENVIRONMENT};
 Object.assign(globalThis,{window:dom.window,document:dom.window.document,IS_REACT_ACT_ENVIRONMENT:true});
 const base=Date.now(),db=new DatabaseSync(':memory:');let time=base,uid='a';
 for(const name of ['0000_friends','0002_duels','0009_duel_history_indexes'])db.exec(await readFile('drizzle/'+name+'.sql','utf8'));
 db.exec("ALTER TABLE duels ADD COLUMN host_hint TEXT; ALTER TABLE duels ADD COLUMN guest_hint TEXT");
 db.exec("INSERT INTO profiles(uid,alias) VALUES('a','Cris'),('b','Ana'),('c','Leo');INSERT INTO friendships VALUES('a','b'),('a','c')");
 const DB={prepare(q){return {bind(...args){const s=db.prepare(q);return {run:()=>({meta:s.run(...args)}),first:()=>s.get(...args),all:()=>({results:s.all(...args)})};}}}};
 const group=(path,init,actor=uid)=>groupDuelRequest(new Request('https://example.org'+path,{...init,headers:{...init?.headers,Origin:'https://example.org'}}),{DB},actor,time);
 const post=(action,params,actor)=>group('/api/group-duels',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...params})},actor);
 globalThis.fetch=async(path,init)=>{
  if(path.startsWith('/api/group-duels'))return group(path,init);
  if(path==='/api/friends')return Response.json({me:{alias:'Cris'},friends:[{uid:'b',alias:'Ana'},{uid:'c',alias:'Leo'}]});
  if(path==='/api/duels?catalog=1')return Response.json({topics:[{id:'mixto',label:'Mixto',count:100}]});
  if(path==='/api/duels?scope=invites'||path==='/api/duels?scope=active'||path==='/api/duels?scope=history')return Response.json({duels:[]});
  throw Error('Ruta no prueba: '+path);
 };
 const el=dom.window.document.querySelector('#app'),root=createRoot(el);
 const buttons=()=>[...el.querySelectorAll('button')];
 const findButton=str=>buttons().find(b=>b.textContent.trim()===str);
 const click=async str=>act(async()=>{const b=findButton(str);assert.ok(b,str);assert.equal(b.disabled,false,str);b.click();});
 const focus=async()=>act(async()=>window.dispatchEvent(new window.Event('focus')));
 const captured=[];
 const screen=({initial={page:'friends',id:''},account})=>{
  const [loc,setLoc]=React.useState(initial);
  const go=(page,id='')=>setLoc({page,id});
  return React.createElement(FriendsHub,{accountId:account,data:{attempts:[]},showDuels:loc.page==='duels',requestedDuel:loc.id,go,ownProfile:{},onDuelMistakes:(room,uid,group)=>captured.push([room,uid,group])});
 };
 try{
  await act(async()=>root.render(React.createElement(screen,{key:'host',account:'a'})));
  await click('Duelos grupales');
  assert.equal(el.querySelector('#pg-create').textContent,' Crear duelo grupal');
  assert.equal(findButton('Enviar reto grupal').disabled,true);
  assert.match(el.textContent,/Selecciona al menos 2 amigos/);
  for(const input of el.querySelectorAll('input[type=checkbox]'))await act(async()=>input.click());
  assert.equal(el.querySelectorAll('.pg-friend-list [data-selected]').length,2);
  await click('Enviar reto a 2 amigos');
  const {id}=db.prepare('SELECT id FROM group_duels').get();
  assert.match(el.textContent,/1\/3 listos/);
  assert.equal(findButton('Empezar con 1').disabled,true);

  uid='b';
  await act(async()=>root.render(React.createElement(screen,{key:'guest',account:'b'})));
  assert.match(el.textContent,/Retos grupales recibidos/);
  await click('CrisMixto · todas las áreasVer sala');
  await click('Estoy listo');
  assert.match(el.textContent,/2\/3 listos/);
  assert.equal((await post('accept',{id},'c')).status,200);

  uid='a';
  await act(async()=>root.render(React.createElement(screen,{key:'host-back',account:'a',initial:{page:'duels',id:'grupo-'+id}})));
  await click('Empezar con 3');
  assert.match(el.textContent,/Prepárate\. Juegan 3/);
  time=base+5100;
  await focus();
  assert.equal(el.querySelectorAll('.pg-question button').length,4);
  assert.doesNotMatch(el.textContent,/Comparar respuestas/);
  await act(async()=>el.querySelector('.pg-question button').click());
  time=base+305100;
  await focus();
  assert.match(el.textContent,/Comparar respuestas/);
  assert.equal(captured.length,1);assert.equal(captured[0][0].state,'finished');assert.deepEqual(captured[0].slice(1),['a',true]);
  assert.equal(el.querySelectorAll('.pg-ranking li').length,3);
  assert.equal(el.querySelectorAll('.pg-picks li').length,3);
  await click('Terminar duelo');
  assert.match(el.querySelector('dialog[open]').textContent,/Sin monedas en este duelo/);
  await click('Ver resultado');
  assert.equal(el.querySelector('dialog'),null);
  assert.equal(el.querySelectorAll('.pg-ranking li').length,3);
  await click('Volver a salas');
  await click('Salir');
  assert.equal(el.querySelector('.pg-room'),null);
  assert.ok(findButton('Enviar reto grupal'));

 }finally{
  await act(async()=>root.unmount());dom.window.close();Object.assign(globalThis,prev);db.close();await unlink(file);
 }
});
