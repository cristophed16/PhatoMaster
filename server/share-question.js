// This module is shared by the form and Worker. Never serialize an account or its state.
export const snapshotLimit=16*1024*1024;
export const inviteDays=7;
export const validInvite=token=>typeof token==='string'&&/^[0-9a-f]{64}$/.test(token);
const raster=/^data:image\/(png|jpeg|webp|gif);base64,[a-zA-Z0-9+/=\r\n]+$/;
function required(value,limit,label){
 if(typeof value!=='string'||!value.trim()||value.length>limit)throw Error('Revisa '+label+' de un capítulo seleccionado.');
 return value;
}
const text=(value,limit)=>typeof value==='string'?value.slice(0,limit):'';
export function sharedQuestion(q){
 if(!q||!Array.isArray(q.options)||q.options.length<2||q.options.length>10||!Number.isInteger(q.answer)||q.answer<0||q.answer>=q.options.length)
  throw Error('Una pregunta seleccionada no tiene alternativas o clave válidas.');
 if(!Array.isArray(q.images)||q.images.length>15||q.images.some(src=>typeof src!=='string'||src.length>6*1024*1024||!raster.test(src)))
  throw Error('Hay una imagen que no se puede compartir. Revisa el capítulo seleccionado.');
 return {
  id:required(q.id,160,'el identificador'),number:Number.isInteger(q.number)?q.number:0,
  book:required(q.book,300,'el nombre del libro'),chapter:required(q.chapter,64,'el capítulo'),
  chapterTitle:text(q.chapterTitle,300),topic:text(q.topic,200),concept:text(q.concept,240),
  prompt:required(q.prompt,24000,'el enunciado'),options:q.options.map(o=>required(o,8000,'las alternativas')),
  answer:q.answer,images:[...q.images],
  originalExplanation:text(q.originalExplanation,48000),
  addedExplanation:'',distractors:q.options.map((_,i)=>text(q.distractors?.[i],12000)),
  provenance:{kind:'bibliographic',label:'Biblioteca compartida'},
 };
}
export const shareHash=token=>validInvite(token)?'#invitacion-biblioteca='+token:'';
export function tokenFromHash(hash){const token=String(hash||'').match(/^#invitacion-biblioteca=([0-9a-f]{64})$/)?.[1];return token||'';}
