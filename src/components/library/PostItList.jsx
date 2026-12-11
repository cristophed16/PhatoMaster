import React,{useEffect,useState} from 'react';
import {ArrowUpRight,Palette} from 'lucide-react';
import {collabOwner,collabRequest} from '../../core/collabApi.js';
import {libraryItemMeta} from '../../core/libraryFilters.js';
import NoteViewer from '../notes/NoteViewer.jsx';
import '../notes/notes.css';

const colors=[['yellow','Amarillo'],['mint','Menta'],['blue','Azul'],['rose','Rosa'],['lavender','Lavanda']];
const validColor=color=>colors.some(([name])=>name===color);
const storageKey=owner=>'pm-post-it-colors-v1:'+owner;
function storedColors(owner){
 if(!owner)return {};
 try{
  const rows=Object.entries(JSON.parse(globalThis.localStorage?.getItem(storageKey(owner))??'{}'));
  return Object.fromEntries(rows.filter(([qid,color])=>qid.length<=256&&validColor(color)).slice(-5000));
 }catch{return {};}
}
function ExpandedNote({qid,owner}){
 const [state,setState]=useState(null),[retry,setRetry]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  collabRequest('/api/notes',{query:{qid},feature:'library',signal:controller.signal}).then(
   page=>{if(!controller.signal.aborted&&owner===collabOwner())setState(page);},
   error=>{if(!controller.signal.aborted&&owner===collabOwner())setState({error:error.message});});
  return()=>controller.abort();
 },[qid,owner,retry]);
 if(!state)return <p role="status">Cargando nota…</p>;
 if(state.error)return <p role="alert">{state.error} <button type="button" className="text-button" onClick={()=>{setState(null);setRetry(n=>n+1);}}>Reintentar</button></p>;
 if(!state.note)return <p>Esta nota ya no está disponible.</p>;
 return <NoteViewer body={state.note.body} images={!!state.images}/>;
}

export default function PostItList(props){
 return <AccountPostIts key={props.owner} {...props}/>;
}
function AccountPostIts({items,byId,onOpen,owner,cached}){
 const [tones,setTones]=useState(()=>storedColors(owner)),[expanded,setExpanded]=useState(null);
 function choose(qid,color){
  if(!validColor(color)||owner!==collabOwner())return;
  const next={...tones,[qid]:color};
  if(owner)try{globalThis.localStorage?.setItem(storageKey(owner),JSON.stringify(next));}catch{}
  setTones(next);
 }
 return <ul className="pm-postits" aria-label="Anotaciones privadas">{items.map(item=>{
  const q=byId.get(item.qid),candidate=libraryItemMeta(item,byId)?.specialty;
  const specialty=/^(?:Duelo(?:\b|$)|Banco de Duelos)/iu.test(candidate||'')?null:candidate;
  const current=Object.hasOwn(tones,item.qid)?tones[item.qid]:'yellow';
  const showFull=expanded===item.qid;
  const raw=item.excerpt??'';
  const text=raw.replace(/!\[[^\]\n]*\]\(img:[^)]*\)/g,'[Imagen]');
  const more=item.truncated||raw.includes('](img:')||(cached&&raw.length>=179);
  return <li className="pm-postit" key={item.qid} data-tone={current}>
   {q&&<button type="button" className="pm-postit-origin" onClick={()=>onOpen(item.qid)} aria-label={specialty?'Abrir pregunta de '+specialty:'Abrir pregunta de origen'}/>}
   <label className="pm-postit-colors" title="Color del post-it"><Palette size={16} aria-hidden="true"/><select aria-label="Color del post-it" value={current} onChange={e=>choose(item.qid,e.target.value)}>
    {colors.map(([value,label])=><option key={value} value={value}>{label}</option>)}
   </select></label>
   {showFull?<div className="pm-postit-full"><ExpandedNote qid={item.qid} owner={owner}/></div>
    :<NoteViewer body={text+(item.truncated?'…':'')} images={false} className="pm-note-view pm-lib-excerpt pm-postit-text"/>}
   {more&&<button type="button" className="pm-postit-more text-button" aria-expanded={showFull} onClick={()=>setExpanded(showFull?null:item.qid)}>{showFull?'Ver menos':'Leer nota completa'}</button>}
   <div className="pm-postit-footer"><span>{specialty||'Especialidad no disponible'}</span>
    {q?<ArrowUpRight size={15} aria-hidden="true"/>:<span className="pm-postit-unavailable">Sin pregunta disponible</span>}
   </div>
  </li>;
 })}</ul>;
}
