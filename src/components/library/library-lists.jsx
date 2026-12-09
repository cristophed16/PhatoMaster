import React,{useEffect,useMemo,useRef,useState} from 'react';
import {listOf} from '../../core/collabApi.js';
import {plainExcerpt} from '../../core/noteFormat.js';
import {filterLibrary,questionMeta} from '../../core/libraryFilters.js';

const dateText=ms=>ms?new Date(ms).toLocaleDateString('es-PE',{day:'numeric',month:'short',year:'numeric'}):'';
// One paginated list (marks, notes, a collection, comments…). Pages load on demand.
export function usePagedList(request,key){
 const [state,setState]=useState({items:[],cursor:null,loading:true,error:''});
 const live=useRef(0);
 async function load(cursor=null){
  const ticket=++live.current;
  setState(s=>({...s,loading:true,error:''}));
  try{
   const page=listOf(await request(cursor));
   if(ticket!==live.current)return;
   setState(s=>({items:cursor?[...s.items,...page.items]:page.items,cursor:page.cursor||null,loading:false,error:''}));
  }catch(e){if(ticket===live.current)setState(s=>({...s,loading:false,error:e.message}));}
 }
 useEffect(()=>{setState({items:[],cursor:null,loading:true,error:''});load();},[key]);
 return {...state,more:()=>state.cursor&&load(state.cursor),reload:()=>load(),setItems:items=>setState(s=>({...s,items}))};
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
export function PagedQuestions({list,byId,filters,onOpen,empty,rowExtra}){
 const shown=useMemo(()=>filterLibrary(list.items,byId,filters),[list.items,byId,filters]);
 if(list.error&&!list.items.length)return <p className="pm-lib-empty" role="alert">{list.error}<button type="button" className="text-button" onClick={list.reload}>Reintentar</button></p>;
 if(!list.loading&&!list.items.length)return <p className="pm-lib-empty">{empty}</p>;
 return <>
  <ul className="pm-lib-list">{shown.map(item=><QuestionRow key={item.qid+(item.id||'')} q={byId.get(item.qid)} item={item} onOpen={onOpen} extra={rowExtra?.(item)}/>)}</ul>
  {!list.loading&&list.items.length>0&&!shown.length&&<p className="pm-lib-empty">Nada coincide con los filtros en lo cargado.</p>}
  {list.loading&&<p className="qt-loading" role="status">Cargando…</p>}
  {list.cursor&&!list.loading&&<button type="button" className="text-button pm-lib-more" onClick={list.more}>Cargar más</button>}
 </>;
}
