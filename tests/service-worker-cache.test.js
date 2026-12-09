import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import {runInNewContext} from 'node:vm';
import {fileURLToPath} from 'node:url';

test('offline shell excludes heavy parsers and caches only real versioned parser responses on use',async()=>{
 const cwd=await mkdtemp(join(tmpdir(),'pathomaster-sw-'));
 const entries=['index.html','pilot.json','assets/index-entry.js','assets/pdf-parser.js','assets/pdf.worker.min-test.mjs',
  'assets/mammoth.browser-importer.js','garden-music/sample.m4a','clinical-media/practice.webp'];
 try{
  for(const path of entries){
   const target=join(cwd,'dist',path);
   await mkdir(join(target,'..'),{recursive:true});await writeFile(target,'mock');
  }
  execFileSync(process.execPath,[fileURLToPath(new URL('../scripts/service-worker.mjs',import.meta.url))],{cwd});
  const script=await readFile(join(cwd,'dist/sw.js'),'utf8');
  const listeners={},items=new Map(),requests=[];
  let network=true;
  const cache={
   async addAll(paths){for(const path of paths)items.set(path,new Response('shell'));},
   async match(request){return items.get(new URL(request.url).pathname)?.clone();},
   async put(request,response){items.set(new URL(request.url).pathname,response);}
  };
  runInNewContext(script,{
   URL,self:{location:{origin:'https://pathomaster.test'},addEventListener:(name,fn)=>listeners[name]=fn,skipWaiting(){}},
   caches:{open:async()=>cache,match:cache.match},
   async fetch(req){
    requests.push(req.url);
    if(!network)throw new Error('offline');
    return new Response('network',{headers:{'Content-Type':req.url.includes('mammoth')?'text/html':'application/javascript'}});
   }
  });
  await new Promise((resolve,reject)=>listeners.install({waitUntil:p=>p.then(resolve,reject)}));
  assert.deepEqual([...items.keys()].sort(),['/','/assets/index-entry.js','/clinical-media/practice.webp','/index.html','/pilot.json']);
  const request=(path,init)=>new Request('https://pathomaster.test'+path,init);
  const handle=req=>{let response;listeners.fetch({request:req,respondWith:x=>response=x});return response;};
  assert.equal(handle(request('/api/sync')),undefined);
  assert.equal(handle(request('/assets/pdf-parser.js',{headers:{Range:'bytes=0-4'}})),undefined);
  assert.equal(handle(request('/assets/pdf-parser.js?v=1')),undefined);
  assert.equal(handle(new Request('https://elsewhere.test/assets/pdf-parser.js')),undefined);
  assert.equal(await (await handle(request('/assets/pdf-parser.js'))).text(),'network');
  assert.equal(await (await handle(request('/assets/mammoth.browser-importer.js'))).text(),'network');
  network=false;
  assert.equal(await (await handle(request('/assets/pdf-parser.js'))).text(),'network');
  await assert.rejects(handle(request('/assets/mammoth.browser-importer.js')),/offline/);
  assert.equal(requests.length,3);
 }finally{await rm(cwd,{recursive:true,force:true});}
});
