import test from 'node:test';
import assert from 'node:assert/strict';
import {gzipSync} from 'node:zlib';
import {randomBytes} from 'node:crypto';
import {enamRequest} from '../server/enam.js';
import {readFileSync} from 'node:fs';
import {unlink} from 'node:fs/promises';
import 'fake-indexeddb/auto';
import React,{act} from 'react';
import {createRoot} from 'react-dom/client';
import {JSDOM} from 'jsdom';
import {build} from 'esbuild';
import {ENAM_BANK_REVISION,ENAM_PRACTICE_REVISION} from '../src/core/installEnam.js';
import {freshState} from '../src/core/storage.js';

test('a new device opens ENAM in Biblioteca before a private backup fails',async()=>{
 const file='src/App.enam-cross-device-test.mjs';
 const dom=new JSDOM('<div id="root"></div>',{url:'https://pathomaster.example/#biblioteca'});
 const originals=new Map();
 const set=(k,value)=>{originals.set(k,Object.getOwnPropertyDescriptor(globalThis,k));Object.defineProperty(globalThis,k,{value,writable:true,configurable:true});};
 const q={id:'enam-11111111111111111111111111111111',book:'ENAM 2025',chapter:'3',chapterTitle:'Pediatría',prompt:'Caso pediátrico para verificar la biblioteca',options:['A','B','C','D'],answer:2,provenance:{label:'Tomo 1 · p.129',bank:'ENAM 2025',page:129}};
 const image='data:image/png;base64,'+randomBytes(1120000).toString('base64');
 q.images=[image];
 const practice={...q,images:[],id:'enam-22222222222222222222222222222222',prompt:'Caso de práctica para verificar la biblioteca',provenance:{...q.provenance,officialExam:false}};
 const pilot=JSON.parse(readFileSync('public/pilot.json','utf8'));
 const seed={...freshState(pilot),baseline:null};const requests=[];let root,finish;
 const syncResponse=new Promise(resolve=>{finish=resolve;});
 const body=gzipSync(JSON.stringify({format:'pathomaster-enam',version:ENAM_BANK_REVISION,questions:[q]}));
 assert.ok(body.length>1024*1024);
 const secret=randomBytes(32),iv=randomBytes(12);
 const key=await crypto.subtle.importKey('raw',secret,'AES-GCM',false,['encrypt']);
 const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,body);
 const ciphertext=Buffer.concat([iv,Buffer.from(sealed)]).toString('base64');
 const runtime={ENAM_BANK_KEY_REV45:secret.toString('base64')};
 let part1Attempts=0;
 const settle=async condition=>{
  for(let i=0;i<60&&!condition();i++)await act(async()=>new Promise(r=>setTimeout(r,10)));
  assert.ok(condition());
 };
 try{
  await build({stdin:{contents:"export {default} from './src/App.jsx';export {loadState} from './src/core/storage.js';",resolveDir:process.cwd()},outfile:file,bundle:true,format:'esm',packages:'external',loader:{'.css':'empty'},logLevel:'silent'});
  const {default:App,loadState}=await import('../'+file);
  set('window',dom.window);set('document',dom.window.document);set('navigator',dom.window.navigator);set('localStorage',dom.window.localStorage);set('IS_REACT_ACT_ENVIRONMENT',true);
  dom.window.scrollTo=()=>{};
  set('fetch',async(path,opt)=>{
   requests.push(path);
   if(path==='/api/me')return Response.json({uid:'fresh-device-fixture',owner:false});
   if(path==='/pilot.json')return Response.json(pilot);
   if(path==='/api/sync-progress')return Response.json({version:'progress',data:seed});
   if(path==='/api/sync')return syncResponse;
   if(path.startsWith('/api/enam-bank')){
    if(path.endsWith('=1')&&++part1Attempts===1)throw new TypeError('Test network interruption');
    return enamRequest(new Request('https://pathomaster.example'+path),runtime,{uid:'fresh-device-fixture'},ciphertext);
   }
   if(path==='/api/enam-practice')return Response.json({format:'pathomaster-enam-practice',version:ENAM_PRACTICE_REVISION,questions:[practice]});
   return Response.json({}, {status:404});
  });
  root=createRoot(document.querySelector('#root'));
  await act(async()=>root.render(React.createElement(App)));
  await settle(()=>requests.includes('/api/sync')&&requests.includes('/api/enam-practice')&&document.querySelector('#shelf-enam-heading')?.textContent==='Banco ENAM');
  const explore=[...document.querySelectorAll('button')].find(el=>el.textContent==='Explorar ENAM');
  assert.ok(explore);
  await act(async()=>explore.click());
  assert.match(document.querySelector('#enam-shelves').textContent,/Pediatría/);
  await act(async()=>finish(Response.json({error:'Copia privada no disponible'},{status:503})));
  await settle(()=>document.body.textContent.includes('biblioteca pendiente'));
  const stored=await loadState();
  assert.deepEqual(stored.questions.map(x=>x.id),[...pilot.map(x=>x.id),q.id,practice.id]);
  assert.deepEqual(stored.attempts,[]);
  assert.deepEqual(stored.cards,{});
  assert.deepEqual(stored.questions.at(-2).images,[image]);
  assert.equal(part1Attempts,2);
  assert.equal(requests.filter(path=>path.endsWith('part=0')).length,1);
  assert.equal(requests.filter(path=>path.endsWith('part=2')).length,1);
  assert.equal((await enamRequest(new Request('https://pathomaster.example/api/enam-bank?part=0'),runtime,{},ciphertext)).status,401);
  assert.deepEqual((await (await enamRequest(new Request('https://pathomaster.example/api/enam-bank'),runtime,{uid:'fixture'},ciphertext)).json()).questions[0].images,[image]);
 }finally{
  if(root)await act(async()=>root.unmount());
  for(const [k,d] of originals)if(d)Object.defineProperty(globalThis,k,d);else delete globalThis[k];
  dom.window.close();await unlink(file).catch(()=>{});
 }
});
