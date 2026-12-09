import React,{Suspense,lazy,useEffect,useRef,useState} from 'react';
import {Bookmark,FolderPlus,Pencil,Trash2} from 'lucide-react';
import {collabRequest} from '../../core/collabApi.js';
import {readDraft,clearDraft} from '../../core/noteDrafts.js';
import {featureEnabled} from '../../core/features.js';
import NoteViewer from './NoteViewer.jsx';
import './notes.css';

// The editor is its own chunk: reading a note never downloads it.
const NoteEditor=lazy(()=>import('./NoteEditor.jsx'));
const api=(options)=>collabRequest('/api/notes',{feature:'notes',...options});

function Collections({qid,state,setState,notify}){
 const [name,setName]=useState(''),[busy,setBusy]=useState(false);
 async function toggle(id,inside){
  const before=state.in;
  setState(s=>({...s,in:inside?s.in.filter(x=>x!==id):[...s.in,id]}));
  try{await api({method:'POST',body:{action:inside?'remove-item':'add-item',id,qid}});}
  catch(e){setState(s=>({...s,in:before}));notify(e.message);}
 }
 async function create(event){
  event.preventDefault();if(!name.trim()||busy)return;setBusy(true);
  try{const made=await api({method:'POST',body:{action:'create-collection',name}});await api({method:'POST',body:{action:'add-item',id:made.id,qid}});setState(s=>({...s,collections:[...s.collections,{id:made.id,name:made.name}],in:[...s.in,made.id]}));setName('');}
  catch(e){notify(e.message);}finally{setBusy(false);}
 }
 return <div className="pm-note-collections">
  {state.collections.length>0&&<ul>{state.collections.map(c=>{const inside=state.in.includes(c.id);return <li key={c.id}><label><input type="checkbox" checked={inside} onChange={()=>toggle(c.id,inside)}/>{c.name}</label></li>;})}</ul>}
  <form onSubmit={create}><input aria-label="Nueva colección" placeholder="Nueva colección" maxLength={60} value={name} onChange={e=>setName(e.target.value)}/><button type="submit" className="plain pm-icon-button" disabled={!name.trim()||busy} aria-label="Crear colección" title="Crear colección"><FolderPlus size={16} aria-hidden="true"/></button></form>
 </div>;
}

export default function NotesPanel({question}){
 const qid=question.id;
 const [state,setState]=useState(null),[error,setError]=useState(''),[editing,setEditing]=useState(false),[folders,setFolders]=useState(false),[message,setMessage]=useState('');
 const draft=useRef(readDraft(qid));
 useEffect(()=>{
  const abort=new AbortController();
  api({query:{qid},signal:abort.signal}).then(raw=>{
   const data={...raw,note:raw?.note&&typeof raw.note.body==='string'?raw.note:null,marked:Boolean(raw?.marked),in:Array.isArray(raw?.in)?raw.in:[],collections:Array.isArray(raw?.collections)?raw.collections:[]};
   setState(data);
   const local=draft.current;
   if(local&&local.body!==(data.note?.body||''))setEditing(true);
   else if(local)clearDraft(qid);
  }).catch(e=>{if(!abort.signal.aborted){setError(e.message);if(draft.current)setEditing(true);}});
  return()=>abort.abort();
 },[qid]);
 const notify=text=>{setMessage(text);setTimeout(()=>setMessage(m=>m===text?'':m),4000);};
 async function toggleMark(){
  const marked=!state.marked;setState(s=>({...s,marked}));
  try{await api({method:'POST',body:{action:marked?'mark':'unmark',qid}});}
  catch(e){setState(s=>({...s,marked:!marked}));notify(e.message);}
 }
 async function remove(){
  if(!window.confirm('¿Eliminar esta nota? La pregunta y tu progreso no cambian.'))return;
  try{await api({method:'POST',body:{action:'delete-note',qid}});clearDraft(qid);setState(s=>({...s,note:null}));}
  catch(e){notify(e.message);}
 }
 if(!state&&!error)return <p className="qt-loading" role="status">Cargando tus notas…</p>;
 const note=state?.note;
 const imagesOn=!!state?.images&&featureEnabled('noteImages');
 return <div className="pm-notes">
  {state&&<div className="pm-notes-tools">
   <button type="button" className="plain pm-icon-button" aria-pressed={state.marked} aria-label={state.marked?'Quitar de preguntas marcadas':'Marcar pregunta'} title={state.marked?'Marcada':'Marcar pregunta'} onClick={toggleMark}><Bookmark size={16} aria-hidden="true" fill={state.marked?'currentColor':'none'}/></button>
   <button type="button" className="plain pm-icon-button" aria-expanded={folders} aria-label="Colecciones" title="Colecciones" onClick={()=>setFolders(!folders)}><FolderPlus size={16} aria-hidden="true"/>{state.in.length>0&&<small>{state.in.length}</small>}</button>
   {note&&!editing&&<><button type="button" className="plain pm-icon-button" aria-label="Editar nota" title="Editar" onClick={()=>setEditing(true)}><Pencil size={15} aria-hidden="true"/></button><button type="button" className="plain pm-icon-button" aria-label="Eliminar nota" title="Eliminar" onClick={remove}><Trash2 size={15} aria-hidden="true"/></button></>}
   <span className="pm-notes-private">Solo tú la ves</span>
  </div>}
  {folders&&state&&<Collections qid={qid} state={state} setState={setState} notify={notify}/>}
  {error&&!editing&&<p className="pm-notes-error" role="alert">{error}</p>}
  {editing?<Suspense fallback={<p className="qt-loading" role="status">Abriendo editor…</p>}>
    <NoteEditor qid={qid} initial={draft.current?.body??note?.body??''} base={note?.updated??draft.current?.base??0} recovered={!!draft.current&&draft.current.body!==(note?.body||'')} images={imagesOn}
     onSaved={(body,updated)=>{draft.current=null;setState(s=>s&&({...s,note:body?{body,updated}:null}));}}
     onClose={()=>{draft.current=null;setEditing(false);}}/>
   </Suspense>
   :note?<NoteViewer body={note.body} images={!!state?.images}/>
   :state&&<button type="button" className="text-button pm-notes-start" onClick={()=>setEditing(true)}><Pencil size={14} aria-hidden="true"/>Escribir una nota</button>}
  {message&&<p className="pm-notes-message" role="status">{message}</p>}
 </div>;
}
