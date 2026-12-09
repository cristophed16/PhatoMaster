import {readdir,readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

async function walk(directory){
 return (await Promise.all((await readdir(directory,{withFileTypes:true})).map(entry=>
  entry.isDirectory()?walk(directory+'/'+entry.name):directory+'/'+entry.name))).flat();
}

const files=(await walk('dist')).sort().filter(file=>!file.endsWith('/sw.js')&&!file.includes('/garden-music/'));
const isImporter=file=>/^dist\/assets\/(?:pdf-|pdf\.worker\.min-|mammoth\.browser-)/.test(file);
const onDemand=files.filter(isImporter).map(file=>file.slice(4));
const shell=['/',...files.filter(file=>!isImporter(file)).map(file=>file.slice(4))];
const hash=createHash('sha256');
// Include the worker policy as well as the assets so changing either invalidates the cache.
hash.update(await readFile(new URL(import.meta.url)));
for(const file of files)hash.update(await readFile(file));

await writeFile('dist/sw.js',`const CACHE='pathomaster-${hash.digest('hex').slice(0,12)}';
const SHELL=new Set(${JSON.stringify(shell)});
const ON_DEMAND=new Set(${JSON.stringify(onDemand)});
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([...SHELL])).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const previous=(await caches.keys()).filter(key=>key.startsWith('pathomaster-')&&key!==CACHE);
 if(previous.length&&ON_DEMAND.size){
  const current=await caches.open(CACHE);
  // Keep already-cached parsers with identical hashed URLs across updates without another download.
  for(const path of ON_DEMAND){
   for(const key of previous){
    const saved=await (await caches.open(key)).match(path);
    if(saved?.ok&&saved.headers.get('Content-Type')?.toLowerCase().includes('javascript')){
     try{await current.put(path,saved);}catch{}break;
    }
   }
  }
 }
 await Promise.all(previous.map(key=>caches.delete(key)));await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
 if(event.request.mode==='navigate'){
  event.respondWith(fetch(event.request).catch(()=>caches.match('/index.html')));return;
 }
 if(SHELL.has(url.pathname)){event.respondWith(caches.match(event.request).then(response=>response||fetch(event.request)));return;}
 if(ON_DEMAND.has(url.pathname)&&!url.search&&!event.request.headers.has('Range')){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE),hit=await cache.match(event.request);
   if(hit)return hit;
   const response=await fetch(event.request);
   // A host may return index.html for a missing asset. Never persist that as executable code.
   if(response.ok&&response.headers.get('Content-Type')?.toLowerCase().includes('javascript')){
    try{await cache.put(event.request,response.clone());}catch{}
   }
   return response;
  })());
 }
});
`);
console.log('Offline cache generated:',shell.length,'precache;',onDemand.length,'optional parser assets');
