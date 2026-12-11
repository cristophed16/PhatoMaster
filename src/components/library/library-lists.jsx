import React,{useEffect,useMemo,useRef,useState} from 'react';
import {listOf} from '../../core/collabApi.js';
import {plainExcerpt} from '../../core/noteFormat.js';
import {filterLibrary,questionMeta} from '../../core/libraryFilters.js';

const dateText=ms=>ms?new Date(ms).toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'}):'';
// One paginated list (marks, notes, a collection, comments…). Pages load on demand.
export function usePagedList(request,key,{initialPage,discardOnError}={}){
 const seeded=()=>{const page=initialPage?.();return {...listOf(page),cached:Boolean(page),loading:true,error:'',failureCursor:null};};
 const [state,setState]=useState(seeded);
 const active=useRef(null);
 async function load(cursor=null){
  active.current?.abort();
  const controller=new AbortController();
  active.current=controller;
  setState(s=>({...s,loading:true,error:''}));
  try{
   const page=listOf(await request(cursor,controller.signal));
   if(controller.signal.aborted)return;
   setState(s=>({items:cursor?[...s.items,...page.items]:page.items,cursor:page.cursor||null,cached:false,loading:false,error:'',failureCursor:null}));
  }catch(e){if(!controller.signal.aborted)setState(s=>({...s,...(discardOnError?.(e)?{items:[],cursor:null,cached:false}:{}),loading:false,error:e.message,failureCursor:cursor}));}
 }
 useEffect(()=>{
  setState(seeded());
  void load();
  return()=>active.current?.abort();
 },[key]);
 return {...state,more:()=>state.cursor&&load(state.cursor),reload:()=>load(),retry:()=>load(state.failureCursor),setItems:items=>setState(s=>({...s,items}))};
}
export function QuestionRow({q,item,onOpen,extra}){
 const meta=questionMeta(q);
 return <li className="pm-lib-row">
  <button type="button" className="pm-lib-open" disabled={!q} onClick={()=>onOpen(item.qid)}>
   <strong>{q?plainExcerpt(q.prompt,150):'Pregunta no disponible en este dispositivo'}</strong>
   {item.excerpt&&<span className="pm-lib-excerpt">{plainExcerpt(item.excerpt,140)}</span>}
   <small>{[meta?.source,meta?.specialty,dateText(item.updated??item.created)].filter(Boolean).join(' · ')}</small>
  </button>
  {extra}
 </li>;
}
export function PagedQuestions({list,byId,filters,onOpen,empty,rowExtra,renderList,softLoading=false}){
 const [showWait,setShowWait]=useState(false);
 useEffect(()=>{
  setShowWait(false);
  if(!softLoading||!list.loading)return;
  const timer=setTimeout(()=>setShowWait(true),1000);
  return()=>clearTimeout(timer);
 },[softLoading,list.loading]);
 const shown=useMemo(()=>filterLibrary(list.items,byId,filters),[list.items,byId,filters]);
 if(list.error&&!list.items.length)return <p className="pm-lib-empty" role="alert">{list.error}<button type="button" className="text-button" onClick={list.reload}>Reintentar</button></p>;
 if(!list.loading&&!list.items.length)return <p className="pm-lib-empty">{empty}</p>;
 return <>
  {softLoading&&list.loading&&!list.cached&&!list.items.length&&<div className="pm-annotation-skeleton" aria-hidden="true"><span/><span/><span/></div>}
  {softLoading&&list.loading&&list.cached&&!list.items.length&&<p className="pm-lib-empty">{empty}</p>}
  {renderList?renderList(shown):<ul className="pm-lib-list">{shown.map(item=><QuestionRow key={item.qid+(item.id||'')} q={byId.get(item.qid)} item={item} onOpen={onOpen} extra={rowExtra?.(item)}/>)}</ul>}
  {!list.loading&&list.items.length>0&&!shown.length&&<p className="pm-lib-empty">Nada coincide con los filtros en lo cargado.</p>}
  {list.error&&<p className="pm-lib-empty" role="alert">{list.error} <button type="button" className="text-button" onClick={list.retry??list.reload}>Reintentar</button></p>}
  {list.loading&&(!softLoading?<p className="qt-loading" role="status">Cargando…</p>:showWait&&<div className="pm-annotation-wait"><span role="status">{list.cached||list.items.length?'Actualizando…':'Las anotaciones están tardando.'}</span> {!list.cached&&!list.items.length&&<button type="button" className="text-button" onClick={list.reload}>Reintentar</button>}</div>)}
  {list.cursor&&!list.loading&&!list.error&&<button type="button" className="text-button pm-lib-more" onClick={list.more}>Cargar más</button>}
 </>;
}
