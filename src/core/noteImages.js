import {IMAGE_FULL_MAX,IMAGE_INPUT_MAX} from './noteLimits.js';
// Loaded only when someone adds an image to a private note.
// Decoding and encoding run off the main thread where the browser allows it
// (createImageBitmap + OffscreenCanvas.convertToBlob), so the page stays responsive.
const FULL_EDGE=2400,THUMB_EDGE=360;
function fit(width,height,edge){const scale=Math.min(1,edge/Math.max(width,height));return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];}
async function encode(bitmap,edge,type,quality){
 const [w,h]=fit(bitmap.width,bitmap.height,edge);
 if(typeof OffscreenCanvas!=='undefined'){
  const canvas=new OffscreenCanvas(w,h),ctx=canvas.getContext('2d');
  ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,w,h);
  return canvas.convertToBlob({type,quality});
 }
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d');ctx.imageSmoothingQuality='high';ctx.drawImage(bitmap,0,0,w,h);
 return new Promise((ok,fail)=>canvas.toBlob(b=>b?ok(b):fail(new Error('No se pudo procesar la imagen.')),type,quality));
}
// Full: WebP at high quality (or PNG when detail must be lossless), never larger than 2400 px.
// Thumbnail: small WebP shown in the note; the full image loads only when enlarged.
export async function compressNoteImage(file,{lossless=false}={}){
 if(!file?.type?.startsWith('image/'))throw new Error('Elige un archivo de imagen.');
 if(file.size>IMAGE_INPUT_MAX)throw new Error('La imagen supera 40 MB.');
 const bitmap=await createImageBitmap(file,{imageOrientation:'from-image'});
 try{
  let full=await encode(bitmap,FULL_EDGE,lossless?'image/png':'image/webp',lossless?undefined:.9);
  if(full.type!=='image/png'&&full.type!=='image/webp')full=await encode(bitmap,FULL_EDGE,'image/png');
  if(full.size>IMAGE_FULL_MAX)full=await encode(bitmap,FULL_EDGE,'image/webp',.82);
  if(full.size>IMAGE_FULL_MAX)throw new Error('La imagen sigue siendo demasiado grande tras optimizarla.');
  const thumb=await encode(bitmap,THUMB_EDGE,'image/webp',.75);
  return {full,thumb};
 }finally{bitmap.close?.();}
}
async function put(query,blob){
 const r=await fetch('/api/notes/image?'+new URLSearchParams(query),{method:'PUT',headers:{'Content-Type':blob.type},body:blob});
 const data=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(data.error&&data.error!=='images-off'?data.error:'Las imágenes en notas aún no están disponibles.');
 return data;
}
export async function uploadNoteImage(qid,file,options){
 const {full,thumb}=await compressNoteImage(file,options);
 const {id}=await put({qid,role:'full'},full);
 if(thumb.type==='image/webp')await put({qid,role:'thumb',id},thumb).catch(()=>{});
 return id;
}
