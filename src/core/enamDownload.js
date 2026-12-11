const PART_MAX=512*1024;
const PART_COUNT_MAX=32;
async function getPart(index,send,path){
 let failure;
 for(let attempt=0;attempt<2;attempt++){
  try{
   const signal=typeof AbortSignal.timeout==='function'?AbortSignal.timeout(25_000):undefined;
   const response=await send(path+'?part='+index,{cache:'no-store',signal});
   if(!response.ok){
    const e=Object.assign(Error('No se pudo descargar el ENAM.'),{permanent:response.status<500&&response.status!==429});
    throw e;
   }
   if(index===0&&response.headers.get('Content-Type')?.startsWith('application/json'))return {legacy:await response.json()};
   const count=Number(response.headers.get('X-Pathomaster-Catalog-Parts'));
   if(response.headers.get('X-Pathomaster-Catalog-Part')!==String(index)||!Number.isInteger(count)||count<1||count>PART_COUNT_MAX||index>=count)throw Error('Parte del ENAM inválida.');
   const bytes=await response.arrayBuffer();
   if(!bytes.byteLength||bytes.byteLength>PART_MAX||(index<count-1&&bytes.byteLength!==PART_MAX))throw Error('Parte del ENAM incompleta.');
   return {count,bytes,revision:response.headers.get('X-Pathomaster-Catalog-Revision')};
  }catch(error){failure=error;if(error.permanent)break;}
 }
 throw failure;
}
export async function downloadEnamCatalog(send=fetch,onProgress=()=>{},path='/api/enam-bank'){
 if(typeof DecompressionStream!=='function'){const r=await send(path,{cache:'no-store'});if(!r.ok)throw Error('No se pudo descargar el ENAM.');return r.json();}
 const first=await getPart(0,send,path);
 if(first.legacy)return first.legacy;
 const {count}=first,parts=[first.bytes];let next=1,received=1,failed;
 onProgress(received,count);
 async function read(){
  while(!failed&&next<count){
   const i=next++;
   try{
    const part=await getPart(i,send,path);
    if(part.count!==count||part.revision!==first.revision)throw Error('El catálogo cambió durante la descarga.');
    parts[i]=part.bytes;onProgress(++received,count);
   }catch(e){failed=e;}
  }
 }
 await Promise.all([read(),read()]);
 if(failed)throw failed;
 return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
