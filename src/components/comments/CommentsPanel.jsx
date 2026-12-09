import React,{useEffect,useRef,useState} from 'react';
import {Bell,BellOff,Bookmark,Flag,MessageCircle,Pencil,Send,ThumbsUp,Trash2} from 'lucide-react';
import {collabRequest,listOf} from '../../core/collabApi.js';
import {ProfileBadge} from '../MyProfile.jsx';
import NoteViewer from '../notes/NoteViewer.jsx';
import './comments.css';

const api=options=>collabRequest('/api/comments',{feature:'comments',...options});
export const KINDS=[['doubt','Duda clínica'],['reasoning','Razonamiento diagnóstico'],['pearl','Perla clínica'],['mnemonic','Mnemotecnia'],['evidence','Evidencia científica'],['error','Posible error en la pregunta']];
const kindLabel=Object.fromEntries(KINDS);
const SORTS=[['relevance','Relevantes'],['new','Recientes'],['old','Antiguos']];
const REASONS=[['incorrect','Científicamente incorrecto'],['inappropriate','Inapropiado'],['spam','Spam']];
export function ago(ms){
 const s=Math.max(0,(Date.now()-ms)/1000);
 if(s<60)return 'ahora';if(s<3600)return `hace ${Math.floor(s/60)} min`;if(s<86400)return `hace ${Math.floor(s/3600)} h`;
 if(s<86400*30)return `hace ${Math.floor(s/86400)} d`;
 return new Date(ms).toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'});
}
const DRAFT=qid=>'pm-comment-draft:'+qid;

function Composer({qid,parent,initial='',initialKind=null,onDone,onCancel,autoFocus=false,editId}){
 const [body,setBody]=useState(()=>initial||(!parent&&!editId&&sessionStorage.getItem(DRAFT(qid)))||''),[kind,setKind]=useState(initialKind),[open,setOpen]=useState(!!(initial||parent||autoFocus)),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const area=useRef(null);
 useEffect(()=>{if(autoFocus)area.current?.focus();},[]);
 function change(text){setBody(text);if(!parent&&!editId)try{sessionStorage.setItem(DRAFT(qid),text);}catch{}}
 async function send(event){
  event.preventDefault();if(busy||body.trim().length<2)return;setBusy(true);setError('');
  try{
   const out=await api({method:'POST',body:editId?{action:'edit',id:editId,body,kind}:{action:'post',qid,body,kind:parent?null:kind,parent:parent||undefined}});
   if(!parent&&!editId)try{sessionStorage.removeItem(DRAFT(qid));}catch{}
   setBody('');setKind(null);setOpen(false);onDone(out.comment);
  }catch(e){setError(e.message);}finally{setBusy(false);}
 }
 return <form className={'pm-cmt-composer'+(open?' open':'')} onSubmit={send}>
  <textarea ref={area} rows={open?3:1} maxLength={4000} value={body} onFocus={()=>setOpen(true)} onChange={e=>change(e.target.value)}
   onKeyDown={e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter')send(e);if(e.key==='Escape'&&onCancel)onCancel();}}
   aria-label={editId?'Editar comentario':parent?'Tu respuesta':'Tu comentario público'} placeholder={parent?'Responder…':'Aporta a la discusión…'}/>
  {open&&<div className="pm-cmt-composer-row">
   {!parent&&<div className="pm-cmt-kinds" role="group" aria-label="Tipo de aporte (opcional)">{KINDS.map(([k,label])=><button key={k} type="button" aria-pressed={kind===k} onClick={()=>setKind(kind===k?null:k)}>{label}</button>)}</div>}
   <span className="pm-cmt-hint">Texto y enlaces https</span>
   {onCancel&&<button type="button" className="text-button" onClick={onCancel}>Cancelar</button>}
   <button type="submit" className="plain pm-icon-button pm-cmt-send" disabled={busy||body.trim().length<2} aria-label={editId?'Guardar cambios':'Publicar'} title={editId?'Guardar (Ctrl+Enter)':'Publicar (Ctrl+Enter)'}><Send size={16} aria-hidden="true"/></button>
  </div>}
  {error&&<p className="pm-cmt-error" role="alert">{error}</p>}
 </form>;
}

function AuthorCard({author}){
 const [card,setCard]=useState(null),[open,setOpen]=useState(false);
 async function toggle(){
  setOpen(!open);
  if(!card)try{setCard(await api({query:{author:author.key}}));}catch{setCard({comments:null});}
 }
 return <span className="pm-cmt-author">
  <button type="button" className="pm-cmt-name" aria-expanded={open} onClick={toggle}>{author.name}</button>
  {open&&<span className="pm-cmt-card" role="note">
   <ProfileBadge value={author}/><strong>{author.name}</strong>
   {card&&card.comments!=null&&<small>{card.comments} {card.comments===1?'aporte':'aportes'} · {card.helpful} {card.helpful===1?'útil':'útiles'}{card.friend?' · Amigo':''}</small>}
  </span>}
 </span>;
}

function Comment({c,qid,onChange,onRemove,isReply=false}){
 const [editing,setEditing]=useState(false),[replying,setReplying]=useState(false),[replies,setReplies]=useState(null),[reporting,setReporting]=useState(false),[error,setError]=useState('');
 async function act(body,apply){
  setError('');
  try{const out=await api({method:'POST',body:{...body,id:c.id}});apply?.(out);}catch(e){setError(e.message);}
 }
 async function loadReplies(cursor){
  try{const page=listOf(await api({query:{replies:c.id,cursor}}));setReplies(r=>({items:[...(cursor&&r?r.items:[]),...page.items],cursor:page.cursor}));}catch(e){setError(e.message);}
 }
 if(c.removed)return <li className="pm-cmt pm-cmt-removed"><p>Comentario eliminado</p>{renderReplies()}</li>;
 function renderReplies(){
  return <>{replies?<ul className="pm-cmt-replies">{replies.items.map(r=><Comment key={r.id} c={r} qid={qid} isReply onChange={u=>setReplies(s=>({...s,items:s.items.map(x=>x.id===u.id?u:x)}))} onRemove={id=>setReplies(s=>({...s,items:s.items.filter(x=>x.id!==id)}))}/>)}{replies.cursor&&<li><button type="button" className="text-button" onClick={()=>loadReplies(replies.cursor)}>Más respuestas</button></li>}</ul>
   :c.replies>0&&<button type="button" className="text-button pm-cmt-more" onClick={()=>loadReplies()}>Ver {c.replies} {c.replies===1?'respuesta':'respuestas'}</button>}</>;
 }
 return <li className="pm-cmt">
  <div className="pm-cmt-head">
   {c.author&&<ProfileBadge value={c.author}/>}
   {c.author&&<AuthorCard author={c.author}/>}
   <small>{ago(c.created)}{c.edited?' · editado':''}</small>
   {c.kind&&<span className="pm-cmt-kind">{kindLabel[c.kind]}</span>}
  </div>
  {editing?<Composer qid={qid} editId={c.id} initial={c.body} initialKind={c.kind} parent={isReply?c.parent:undefined} onDone={u=>{setEditing(false);onChange(u);}} onCancel={()=>setEditing(false)} autoFocus/>
   :c.hidden&&!c.mine&&!c.body?<p className="pm-cmt-hidden">Oculto tras varios reportes.</p>
   :<NoteViewer body={c.body} images={false} className="pm-cmt-body"/>}
  {!editing&&<div className="pm-cmt-actions">
   <button type="button" className="plain pm-icon-button" disabled={c.mine} aria-pressed={c.voted} aria-label={`Útil (${c.helpful})`} title={c.mine?'Tu comentario':'Marcar como útil'} onClick={()=>act({action:'vote'},o=>onChange({...c,voted:o.voted,helpful:o.helpful}))}><ThumbsUp size={14} aria-hidden="true"/>{c.helpful>0&&<small>{c.helpful}</small>}</button>
   {!isReply&&<button type="button" className="plain pm-icon-button" aria-expanded={replying} aria-label="Responder" title="Responder" onClick={()=>setReplying(!replying)}><MessageCircle size={14} aria-hidden="true"/></button>}
   {!c.mine&&<button type="button" className="plain pm-icon-button" aria-pressed={c.saved} aria-label={c.saved?'Quitar de guardados':'Guardar aporte'} title={c.saved?'Guardado':'Guardar aporte'} onClick={()=>act({action:'save'},o=>onChange({...c,saved:o.saved}))}><Bookmark size={14} aria-hidden="true" fill={c.saved?'currentColor':'none'}/></button>}
   {c.mine&&<><button type="button" className="plain pm-icon-button" aria-label="Editar" title="Editar" onClick={()=>setEditing(true)}><Pencil size={14} aria-hidden="true"/></button>
    <button type="button" className="plain pm-icon-button" aria-label="Eliminar" title="Eliminar" onClick={()=>window.confirm('¿Eliminar tu comentario?')&&act({action:'delete'},()=>onRemove(c.id))}><Trash2 size={14} aria-hidden="true"/></button></>}
   {!c.mine&&!c.reported&&<button type="button" className="plain pm-icon-button pm-cmt-flag" aria-expanded={reporting} aria-label="Reportar" title="Reportar" onClick={()=>setReporting(!reporting)}><Flag size={13} aria-hidden="true"/></button>}
  </div>}
  {reporting&&<div className="pm-cmt-report" role="group" aria-label="Motivo del reporte">{REASONS.map(([k,label])=><button key={k} type="button" className="text-button" onClick={()=>act({action:'report',reason:k},()=>{setReporting(false);onChange({...c,reported:true});})}>{label}</button>)}</div>}
  {error&&<p className="pm-cmt-error" role="alert">{error}</p>}
  {replying&&<Composer qid={qid} parent={c.id} autoFocus onCancel={()=>setReplying(false)} onDone={r=>{setReplying(false);onChange({...c,replies:c.replies+1});setReplies(s=>({items:[...(s?.items||[]),r],cursor:s?.cursor||null}));}}/>}
  {renderReplies()}
 </li>;
}

// Community discussion of a universal question. Loaded only when its tab opens.
export default function CommentsPanel({question}){
 const qid=question.id;
 const [sort,setSort]=useState('relevance'),[page,setPage]=useState({items:[],cursor:null,loading:true,error:'',following:false});
 async function load(cursor=null){
  setPage(p=>({...p,loading:true,error:''}));
  try{const out=listOf(await api({query:{qid,sort,cursor}}));setPage(p=>({items:cursor?[...p.items,...out.items]:out.items,cursor:out.cursor,loading:false,error:'',following:out.following??p.following}));}
  catch(e){setPage(p=>({...p,loading:false,error:e.body?.error==='duel-active'?'Los comentarios de esta pregunta se abren al terminar tu duelo.':e.message}));}
 }
 useEffect(()=>{load();},[qid,sort]);
 async function follow(){
  const next=!page.following;setPage(p=>({...p,following:next}));
  try{await api({method:'POST',body:{action:next?'follow':'unfollow',qid}});}catch{setPage(p=>({...p,following:!next}));}
 }
 const update=c=>setPage(p=>({...p,items:p.items.map(x=>x.id===c.id?c:x)}));
 const remove=id=>setPage(p=>({...p,items:p.items.filter(x=>x.id!==id)}));
 return <div className="pm-cmts">
  <div className="pm-cmts-top">
   <span className="pm-cmts-label">Aportes de la comunidad · no son contenido académico oficial</span>
   <div className="pm-cmts-sort" role="group" aria-label="Ordenar">{SORTS.map(([k,label])=><button key={k} type="button" aria-pressed={sort===k} onClick={()=>setSort(k)}>{label}</button>)}</div>
   <button type="button" className="plain pm-icon-button" aria-pressed={page.following} aria-label={page.following?'Dejar de seguir la discusión':'Seguir la discusión'} title={page.following?'Siguiendo':'Seguir la discusión'} onClick={follow}>{page.following?<Bell size={15} aria-hidden="true" fill="currentColor"/>:<BellOff size={15} aria-hidden="true"/>}</button>
  </div>
  {!page.error&&<Composer qid={qid} onDone={c=>setPage(p=>({...p,following:true,items:[c,...p.items]}))}/>}
  {page.error&&<p className="pm-cmt-error" role="alert">{page.error}</p>}
  {!page.loading&&!page.error&&!page.items.length&&<p className="pm-cmts-empty">Aún no hay aportes. Comparte una duda, una perla o una fuente.</p>}
  <ul className="pm-cmt-list">{page.items.map(c=><Comment key={c.id} c={c} qid={qid} onChange={update} onRemove={remove}/>)}</ul>
  {page.loading&&<p className="qt-loading" role="status">Cargando comentarios…</p>}
  {page.cursor&&!page.loading&&<button type="button" className="text-button pm-cmt-more" onClick={()=>load(page.cursor)}>Cargar más</button>}
 </div>;
}
