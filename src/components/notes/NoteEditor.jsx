import React,{useEffect,useRef,useState} from 'react';
import {Bold,Check,ImagePlus,Italic,Link2,List} from 'lucide-react';
import {collabRequest} from '../../core/collabApi.js';
import {writeDraft,clearDraft} from '../../core/noteDrafts.js';
import {NOTE_MAX} from '../../core/noteLimits.js';

const SAVE_DELAY=1200;
// Plain textarea with a few formatting shortcuts: no editor library, nothing to download
// beyond this file, and the note stays readable as text on any device.
export default function NoteEditor({qid,initial,base:startBase,recovered,images,onSaved,onClose}){
 const [lossless,setLossless]=useState(false),[body,setBody]=useState(initial),[status,setStatus]=useState(recovered?'recovered':'idle'),[conflict,setConflict]=useState(null),[uploading,setUploading]=useState(false);
 const area=useRef(null),saved=useRef(recovered?null:initial),base=useRef(startBase),timer=useRef(0),inFlight=useRef(false),latest=useRef(initial),conflicted=useRef(false);
 latest.current=body;
 async function save(force=false){
  clearTimeout(timer.current);
  const text=latest.current;
  if(inFlight.current||(text===saved.current&&!force)||(conflicted.current&&!force))return;
  inFlight.current=true;setStatus('saving');
  try{
   const out=await collabRequest('/api/notes',{method:'POST',feature:'notes',body:{action:'save-note',qid,body:text,base:base.current,...(force&&{force:true})}});
   base.current=out.updated;saved.current=text;clearDraft(qid);conflicted.current=false;setConflict(null);
   setStatus(latest.current===text?'saved':'dirty');onSaved(text.trim()?text:'',out.updated);
  }catch(e){
   if(e.status===409&&e.body?.conflict){conflicted.current=true;setConflict(e.body.conflict);setStatus('conflict');}
   else{writeDraft(qid,text,base.current);setStatus(e.status?'error':'offline');}
  }finally{
   inFlight.current=false;
   if(latest.current!==saved.current&&!conflicted.current)schedule();
  }
 }
 function schedule(){clearTimeout(timer.current);timer.current=setTimeout(()=>save(),SAVE_DELAY);}
 function change(text){setBody(text);latest.current=text;writeDraft(qid,text,base.current);setStatus('dirty');schedule();}
 useEffect(()=>{
  const online=()=>{if(latest.current!==saved.current)save();};
  const hide=()=>{if(document.visibilityState==='hidden'&&latest.current!==saved.current)save();};
  window.addEventListener('online',online);document.addEventListener('visibilitychange',hide);
  if(recovered)schedule();
  area.current?.focus({preventScroll:true});
  return()=>{clearTimeout(timer.current);window.removeEventListener('online',online);document.removeEventListener('visibilitychange',hide);};
 },[]);
 function wrap(before,after=before,placeholder='texto'){
  const el=area.current;if(!el)return;
  const {selectionStart:s,selectionEnd:e,value}=el,chosen=value.slice(s,e)||placeholder;
  change(value.slice(0,s)+before+chosen+after+value.slice(e));
  requestAnimationFrame(()=>{el.focus();el.setSelectionRange(s+before.length,s+before.length+chosen.length);});
 }
 function listify(){
  const el=area.current;if(!el)return;
  const {selectionStart:s,selectionEnd:e,value}=el,start=value.lastIndexOf('\n',s-1)+1;
  const block=value.slice(start,e).split('\n').map(l=>l.startsWith('- ')?l:'- '+l).join('\n');
  change(value.slice(0,start)+block+value.slice(e));
 }
 function link(){
  const url=window.prompt('Enlace bibliográfico (https://…)');
  if(!url)return;
  if(!/^https:\/\/[^\s]+$/.test(url.trim())){window.alert('Usa un enlace que empiece por https://');return;}
  wrap('[',`](${url.trim()})`,'fuente');
 }
 async function addImage(event){
  const file=event.target.files?.[0];event.target.value='';
  if(!file)return;
  setUploading(true);
  try{
   const {uploadNoteImage}=await import('../../core/noteImages.js');
   const id=await uploadNoteImage(qid,file,{lossless});
   const el=area.current,at=el?el.selectionEnd:latest.current.length;
   change(latest.current.slice(0,at)+`\n![](img:${id})\n`+latest.current.slice(at));
  }catch(e){window.alert(e.message||'No se pudo añadir la imagen.');}
  finally{setUploading(false);}
 }
 function keys(event){
  if(!(event.ctrlKey||event.metaKey))return;
  if(event.key==='b'){event.preventDefault();wrap('**');}
  else if(event.key==='i'){event.preventDefault();wrap('*');}
  else if(event.key==='s'){event.preventDefault();save();}
 }
 async function finish(){await save();if(latest.current===saved.current)onClose();}
 const label={idle:'',saving:'Guardando…',saved:'Guardado',dirty:'',error:'No se pudo guardar · borrador en este dispositivo',offline:'Sin conexión · borrador en este dispositivo',recovered:'Borrador recuperado sin guardar',conflict:''}[status];
 return <div className="pm-note-editor">
  <div className="pm-note-toolbar" role="toolbar" aria-label="Formato">
   <button type="button" className="plain pm-icon-button" aria-label="Negrita" title="Negrita (Ctrl+B)" onClick={()=>wrap('**')}><Bold size={15} aria-hidden="true"/></button>
   <button type="button" className="plain pm-icon-button" aria-label="Cursiva" title="Cursiva (Ctrl+I)" onClick={()=>wrap('*')}><Italic size={15} aria-hidden="true"/></button>
   <button type="button" className="plain pm-icon-button" aria-label="Lista" title="Lista" onClick={listify}><List size={15} aria-hidden="true"/></button>
   <button type="button" className="plain pm-icon-button" aria-label="Enlace bibliográfico" title="Enlace bibliográfico" onClick={link}><Link2 size={15} aria-hidden="true"/></button>
   {images&&<label className="pm-icon-button pm-note-file" title="Añadir imagen" aria-label="Añadir imagen"><ImagePlus size={15} aria-hidden="true"/><input type="file" accept="image/*" disabled={uploading} onChange={addImage}/></label>}
   {images&&<button type="button" className="plain pm-icon-button pm-note-hd" aria-pressed={lossless} title={lossless?'Imágenes sin pérdida (PNG)':'Imágenes optimizadas (WebP)'} aria-label="Conservar máxima calidad en imágenes" onClick={()=>setLossless(!lossless)}>HD</button>}
   <span className="pm-note-status" role="status">{uploading?'Optimizando imagen…':label}</span>
   <button type="button" className="plain pm-icon-button" aria-label="Terminar de editar" title="Terminar" onClick={finish}><Check size={16} aria-hidden="true"/></button>
  </div>
  {conflict&&<div className="pm-note-conflict" role="alert">
   <p>Otro dispositivo guardó una versión más reciente.</p>
   <NoteConflictPreview body={conflict.body}/>
   <div><button type="button" className="text-button" onClick={()=>{base.current=conflict.updated;saved.current=conflict.body;clearDraft(qid);setBody(conflict.body);latest.current=conflict.body;conflicted.current=false;setConflict(null);setStatus('saved');onSaved(conflict.body,conflict.updated);}}>Usar esa versión</button>
   <button type="button" className="text-button" onClick={()=>save(true)}>Conservar la mía</button></div>
  </div>}
  <textarea ref={area} className="pm-note-text" value={body} maxLength={NOTE_MAX} rows={Math.min(14,Math.max(4,body.split('\n').length+1))} onChange={e=>change(e.target.value)} onKeyDown={keys} onBlur={()=>{if(latest.current!==saved.current)save();}} aria-label="Tu nota privada" placeholder="Apuntes, mnemotecnias, enlaces… **negrita**, *cursiva*, - listas"/>
 </div>;
}
const NoteConflictPreview=({body})=><pre className="pm-note-conflict-text">{body}</pre>;
