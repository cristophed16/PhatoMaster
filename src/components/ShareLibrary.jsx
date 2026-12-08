import React,{useEffect,useMemo,useState} from 'react';
import {BookOpen,Check,Copy,Link,ShieldCheck} from 'lucide-react';
import {isEnam} from '../core/enam.js';
import {isCrimed} from '../core/crimed.js';
import {sharingRequest} from '../core/library-share-client.js';
import {sharedQuestion,validInvite,tokenFromHash} from '../../server/share-question.js';
import './share-library.css';

const date=time=>new Date(time).toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'});
export default function ShareLibrary({data}){
 const sources=useMemo(()=>{
  const result=new Map();
  for(const q of data.questions.filter(q=>!isEnam(q)&&!isCrimed(q))){
   if(!result.has(q.book))result.set(q.book,[]);
   result.get(q.book).push(q);
  }
  return [...result];
 },[data.questions]);
 const [excluded,setExcluded]=useState(new Set()),[confirm,setConfirm]=useState(false),[busy,setBusy]=useState(false);
 const [link,setLink]=useState(null),[links,setLinks]=useState(null),[notice,setNotice]=useState(''),[error,setError]=useState(''),[remove,setRemove]=useState('');
 const selected=sources.filter(([title])=>!excluded.has(title)).flatMap(([,qs])=>qs);
 async function refresh(){try{setLinks((await sharingRequest()).links||[]);}catch(e){setError(e.message);}}
 useEffect(()=>{void refresh();},[]);
 function toggle(title){
  setExcluded(prev=>{const next=new Set(prev);next.has(title)?next.delete(title):next.add(title);return next;});
  setConfirm(false);
 }
 async function create(e){
  e.preventDefault();if(!confirm||busy)return;
  setBusy(true);setError('');setNotice('');
  try{
   const r=await sharingRequest({action:'create',confirm:true,questions:selected.map(sharedQuestion)});
   if(!validInvite(tokenFromHash(r.hash)))throw Error('No se pudo verificar el enlace que devolvió la app.');
   setLink({id:r.id,url:window.location.origin+'/'+r.hash,expires:r.expires});setConfirm(false);await refresh();
  }catch(e){setError(e.message);}
  finally{setBusy(false);}
 }
 async function revoke(id){
  setBusy(true);setNotice('');setError('');
  try{
   await sharingRequest({action:'revoke',id});
   setLink(l=>l?.id===id?null:l);setRemove('');setNotice('Enlace retirado. No admite nuevas descargas.');await refresh();
  }catch(e){setError(e.message);}
  finally{setBusy(false);}
 }
 async function copy(){
  if(!link)return;
  try{await navigator.clipboard.writeText(link.url);setNotice('Enlace copiado.');}
  catch{document.getElementById('pm-share-link')?.select();}
 }
 return <div className="pm-share-view">
  <header className="page-heading"><span className="eyebrow">INVITACIONES</span><h1>Compartir biblioteca</h1><p>Crea un enlace para que otras personas estudien con una copia de tus materiales.</p></header>
  <aside className="pm-share-privacy" aria-label="Privacidad del enlace"><ShieldCheck size={21} aria-hidden="true"/><div><strong>Solo compartes material de estudio</strong><p>Tu progreso, tus notas privadas y tus respuestas no se comparten.</p></div></aside>
  <form className="panel pm-share-card" onSubmit={create}>
   <div className="pm-share-summary"><BookOpen size={23} aria-hidden="true"/><div><h2>Material de estudio</h2><p>ENAM y CRIMED incluidos. Elige qué otros libros quieres añadir.</p></div></div>
   {sources.length>0&&<fieldset className="pm-share-books" disabled={busy}><legend>Tus otros libros</legend>{sources.map(([title,qs])=><label key={title}><input type="checkbox" checked={!excluded.has(title)} onChange={()=>toggle(title)}/><span>{title}</span><small>{qs.length} {qs.length===1?'pregunta':'preguntas'}</small></label>)}</fieldset>}
   <label className="pm-share-confirm"><input type="checkbox" checked={confirm} onChange={e=>setConfirm(e.target.checked)} disabled={busy}/><span>Confirmo que puedo compartir los materiales seleccionados y que no contienen datos privados de pacientes.</span></label>
   <p className="small muted">Cualquier persona con el enlace puede obtener una copia si inicia sesión. El enlace vence en 7 días. Retirarlo no borra copias que ya se descargaron.</p>
   <button type="submit" className="primary pm-share-create" disabled={!confirm||busy}><Link size={17} aria-hidden="true"/><span>{busy?'Preparando…':'Crear enlace de invitación'}</span></button>
   {error&&<p role="alert" className="notice">{error}</p>}
  </form>
  {link&&<section className="panel pm-share-card" aria-label="Tu enlace de invitación"><h2>Tu enlace de invitación</h2><div className="pm-share-copy">
   <input id="pm-share-link" aria-label="Enlace de invitación" readOnly value={link.url} onFocus={e=>e.target.select()}/><button type="button" onClick={copy}><Copy size={16} aria-hidden="true"/><span>Copiar</span></button></div><p className="small muted">Vence el {date(link.expires)}. Cópialo antes de salir de esta pantalla.</p></section>}
  {notice&&<p role="status" className="notice">{notice}</p>}
  {!!links?.length&&<section className="panel pm-share-card"><h2>Invitaciones activas</h2><ul className="pm-share-active">{links.map(row=><li key={row.id}><span>Vence el {date(row.expires)} · {row.count} preguntas de otros libros</span>
   {remove===row.id?<div className="pm-share-actions"><button type="button" onClick={()=>revoke(row.id)} disabled={busy}>Confirmar retiro</button> <button type="button" onClick={()=>setRemove('')} disabled={busy}>Cancelar</button></div>:<button type="button" onClick={()=>setRemove(row.id)} disabled={busy}>Retirar enlace</button>}
  </li>)}</ul></section>}
 </div>;
}

export function AcceptSharedLibrary({accept,cancel}){
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 async function run(){
  if(busy)return;setBusy(true);setError('');
  try{await accept();}catch(e){setError(e.message);setBusy(false);}
 }
 return <div className="boot pm-shared-invite"><ShieldCheck size={40} aria-hidden="true"/><h1>Te invitaron a una biblioteca</h1>
  <p>Agrega ENAM, CRIMED y los materiales seleccionados a tu espacio de estudio. Tus respuestas y tu progreso serán tuyos.</p>
  <button type="button" className="primary" disabled={busy} onClick={run}><Check size={17} aria-hidden="true"/><span>{busy?'Preparando biblioteca…':'Abrir biblioteca compartida'}</span></button>
  <button type="button" className="text-button" disabled={busy} onClick={cancel}>Ahora no</button>
  {error&&<p role="alert" className="notice">{error}</p>}
 </div>;
}
