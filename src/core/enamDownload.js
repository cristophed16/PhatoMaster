const PART_MAX=512*1024;
const PART_COUNT_MAX=32;
async function getPart(index,send){
 let failure;
 for(let attempt=0;attempt<2;attempt++){
  try{
   const signal=typeof AbortSignal.timeout==='function'?AbortSignal.timeout(25_000):undefined;
   const response=await send('/api/enam-bank?part='+index,{cache:'no-store',signal});
   if(!response.ok){
    const e=Object.assign(Error('No se pudo descargar el ENAM.'),{permanent:response.status<500&&response.status!==429});
    throw e;
   }
   if(index===0&&response.headers.get('Content-Type')?.startsWith('application/json'))return {legacy:await response.json()};
   const count=Number(response.headers.get('X-Pathomaster-Catalog-Parts'));
   if(response.headers.get('X-Pathomaster-Catalog-Part')!==String(index)||!Number.isInteger(count)||count<1||count>PART_COUNT_MAX||index>=count)throw Error('Parte del ENAM inválida.');
   const bytes=await response.arrayBuffer();
   if(!bytes.byteLength||bytes.byteLength>PART_MAX||(index<count-1&&bytes.byteLength!==PART_MAX))throw Error('Parte del ENAM incompleta.');
   return {count,bytes};
  }catch(error){failure=error;if(error.permanent)break;}
 }
 throw failure;
}
export async function downloadEnamCatalog(send=fetch,onProgress=()=>{}){
 if(typeof DecompressionStream!=='function')return (await send('/api/enam-bank',{cache:'no-store'})).json();
 const first=await getPart(0,send);
 if(first.legacy)return first.legacy;
 const {count}=first,parts=[first.bytes];let next=1,received=1,failed;
 onProgress(received,count);
 async function read(){
  while(!failed&&next<count){
   const i=next++;
   try{
    const part=await getPart(i,send);
    if(part.count!==count)throw Error('El catálogo cambió durante la descarga.');
    parts[i]=part.bytes;onProgress(++received,count);
   }catch(e){failed=e;}
  }
 }
 await Promise.all([read(),read()]);
 if(failed)throw failed;
 return new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).json();
}
