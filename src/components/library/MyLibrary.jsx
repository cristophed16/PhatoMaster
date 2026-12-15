import React,{useEffect,useMemo,useState} from 'react';
import {ArrowLeft,Bookmark,FolderOpen,NotebookPen,Pencil,Search,SlidersHorizontal,Trash2} from 'lucide-react';
import {clearAnnotationCache,readAnnotationCache,writeAnnotationCache} from '../../core/annotationCache.js';
import {collabOwner,collabRequest} from '../../core/collabApi.js';
import {featureEnabled} from '../../core/features.js';
import {markedQuestions} from '../../core/studyFlags.js';
import {DATE_RANGES,filterLibrary,filterOptions} from '../../core/libraryFilters.js';
import QuestionSheet from './QuestionSheet.jsx';
import {PagedQuestions,usePagedList} from './library-lists.jsx';
import PostItList from './PostItList.jsx';
import './my-library.css';

const notesApi=options=>collabRequest('/api/notes',{feature:'library',...options});

function Filters({items,byId,value,onChange}){
 const options=useMemo(()=>filterOptions(items,byId),[items,byId]);
 const active=['specialty','topic','source'].filter(k=>value[k]).length+(value.range!=='all'?1:0);
 const [open,setOpen]=useState(false);
 const set=patch=>onChange({...value,...patch});
 return <div className="pm-lib-filters">
  <label className="pm-lib-search"><Search size={15} aria-hidden="true"/><input type="search" aria-label="Buscar en Mi biblioteca" placeholder="Buscar" value={value.text} onChange={e=>set({text:e.target.value})}/></label>
  <button type="button" className="plain pm-icon-button" aria-expanded={open} aria-label="Filtros" title="Filtros" onClick={()=>setOpen(!open)}><SlidersHorizontal size={16} aria-hidden="true"/>{active>0&&<small>{active}</small>}</button>
  {open&&<div className="pm-lib-filter-set">
   {[['specialty','Especialidad'],['topic','Tema'],['source','Fuente']].map(([k,label])=><select key={k} aria-label={label} value={value[k]} onChange={e=>set({[k]:e.target.value})}><option value="">{label}</option>{options[k].map(o=><option key={o}>{o}</option>)}</select>)}
   <select aria-label="Fecha" value={value.range} onChange={e=>set({range:e.target.value})}>{DATE_RANGES.map(([k,label])=><option key={k} value={k}>{label}</option>)}</select>
  </div>}
 </div>;
}
function Marks({markItems,byId,filters,onOpen,onReviewMarked}){
 const [limit,setLimit]=useState(30);
 const filtered=useMemo(()=>filterLibrary(markItems,byId,filters),[markItems,byId,filters]);
 const list={items:filtered.slice(0,limit),cursor:filtered.length>limit?'local':null,more:()=>setLimit(n=>n+30)};
 return <>{onReviewMarked&&markItems.length>0&&<button type="button" className="pm-lib-review-marked" onClick={onReviewMarked}>Repasar las marcadas ({markItems.length})</button>}
  <PagedQuestions byId={byId} onOpen={onOpen} list={list} empty={markItems.length?'Ninguna marcada coincide con los filtros.':'Marca preguntas con la banderita de repaso.'}/></>;
}
const sharedQuestionId=/^(?:enam-[a-f0-9]{32}|crimed-2026-(?:mi|pe|ci|go|pb|tr)-[0-9]{2})$/u;
function Notes(props){
 return <AccountNotes key={collabOwner()} {...props}/>;
}
function AccountNotes(props){
 const owner=collabOwner();
 const list=usePagedList(async(cursor,signal)=>{
  try{
   const page=await notesApi({query:{list:'notes',cursor},signal});
   if(!Array.isArray(page?.items))throw Error('No se pudo leer la lista. Inténtalo de nuevo.');
   if(!cursor&&!signal.aborted&&owner===collabOwner())writeAnnotationCache(owner,page);
   return page;
  }catch(e){
   if(e.status===401||e.status===409||e.body?.error==='collab-off')clearAnnotationCache();
   throw e;
  }
 },owner,{initialPage:()=>readAnnotationCache(owner),discardOnError:e=>e.status===401||e.status===409||e.body?.error==='collab-off'});
 const [lookedUp,setLookedUp]=useState({});
 const unresolved=useMemo(()=>list.items.filter(({qid,specialty})=>{
  const q=props.byId.get(qid);
  return !specialty&&!Object.hasOwn(lookedUp,qid)&&sharedQuestionId.test(qid)&&(!q||q.external);
 }).slice(0,30).map(({qid})=>qid).join(','),[list.items,props.byId,lookedUp]);
 useEffect(()=>{
  if(!owner||!unresolved)return;
  const controller=new AbortController();
  const requested=Object.fromEntries(unresolved.split(',').map(qid=>[qid,null]));
  notesApi({query:{list:'note-specialties',ids:unresolved},signal:controller.signal}).then(
   page=>{
    if(controller.signal.aborted||owner!==collabOwner())return;
    for(const row of Array.isArray(page.items)?page.items:[]){
     if(Object.hasOwn(requested,row.qid)&&typeof row.specialty==='string'&&row.specialty.length<=100)requested[row.qid]=row.specialty;
    }
    setLookedUp(prev=>({...prev,...requested}));
   },
   ()=>{if(!controller.signal.aborted&&owner===collabOwner())setLookedUp(prev=>({...prev,...requested}));}
  );
  return()=>controller.abort();
 },[owner,unresolved]);
 const annotated=useMemo(()=>list.items.map(item=>lookedUp[item.qid]&&!item.specialty?{...item,specialty:lookedUp[item.qid]}:item),[list.items,lookedUp]);
 return <PagedQuestions {...props} list={{...list,items:annotated}} renderList={items=><PostItList items={items} byId={props.byId} onOpen={props.onOpen} owner={owner} cached={list.cached}/>} softLoading empty="Tus notas privadas aparecerán aquí."/>;
}
function Collections({byId,filters,onOpen,notify}){
 const all=usePagedList((_,signal)=>notesApi({query:{list:'collections'},signal}),'collections');
 const [open,setOpen]=useState(null),[name,setName]=useState(''),[renaming,setRenaming]=useState(null);
 const items=usePagedList((cursor,signal)=>open?notesApi({query:{list:'collection',id:open.id,cursor},signal}):Promise.resolve({items:[]}),open?.id||'none');
 async function act(body,after){try{await notesApi({method:'POST',body});after?.();all.reload();}catch(e){notify(e.message);}}
 if(open)return <>
  <button type="button" className="text-button pm-lib-back" onClick={()=>setOpen(null)}><ArrowLeft size={15} aria-hidden="true"/>{open.name}</button>
  <PagedQuestions list={items} byId={byId} filters={filters} onOpen={onOpen} empty="Añade preguntas desde «Mis notas» con el icono de carpeta."
   rowExtra={item=><button type="button" className="plain pm-icon-button" aria-label="Quitar de la colección" title="Quitar de la colección" onClick={()=>act({action:'remove-item',id:open.id,qid:item.qid},()=>items.setItems(items.items.filter(i=>i.qid!==item.qid)))}><Trash2 size={14} aria-hidden="true"/></button>}/>
 </>;
 return <>
  <form className="pm-lib-new" onSubmit={e=>{e.preventDefault();if(name.trim())act({action:'create-collection',name},()=>setName(''));}}>
   <input aria-label="Nueva colección" placeholder="Nueva colección" maxLength={60} value={name} onChange={e=>setName(e.target.value)}/>
   <button type="submit" className="plain pm-icon-button" disabled={!name.trim()} aria-label="Crear colección" title="Crear colección"><FolderOpen size={16} aria-hidden="true"/></button>
  </form>
  {all.error&&<p className="pm-lib-empty" role="alert">{all.error} <button type="button" className="text-button" onClick={all.reload}>Reintentar</button></p>}
  {!all.loading&&!all.items.length&&!all.error&&<p className="pm-lib-empty">Crea carpetas temáticas; una pregunta puede estar en varias.</p>}
  <ul className="pm-lib-list">{all.items.map(c=><li key={c.id} className="pm-lib-row">
   {renaming===c.id?<form className="pm-lib-rename" onSubmit={e=>{e.preventDefault();const value=new FormData(e.currentTarget).get('name');act({action:'rename-collection',id:c.id,name:value},()=>setRenaming(null));}}><input name="name" aria-label="Nuevo nombre" defaultValue={c.name} maxLength={60} autoFocus onKeyDown={e=>e.key==='Escape'&&setRenaming(null)}/></form>
    :<button type="button" className="pm-lib-open" onClick={()=>setOpen(c)}><strong>{c.name}</strong><small>{c.count} {c.count===1?'pregunta':'preguntas'}</small></button>}
   <button type="button" className="plain pm-icon-button" aria-label={'Renombrar '+c.name} title="Renombrar" onClick={()=>setRenaming(c.id)}><Pencil size={14} aria-hidden="true"/></button>
   <button type="button" className="plain pm-icon-button" aria-label={'Eliminar '+c.name} title="Eliminar colección" onClick={()=>window.confirm(`¿Eliminar «${c.name}»? Las preguntas, notas y tu progreso se conservan.`)&&act({action:'delete-collection',id:c.id})}><Trash2 size={14} aria-hidden="true"/></button>
  </li>)}</ul>
  {all.loading&&<p className="qt-loading" role="status">Cargando…</p>}
 </>;
}
const BASE_SECTIONS=[
 {id:'marks',label:'Marcadas',Icon:Bookmark,Component:Marks},
 {id:'notes',label:'Anotaciones',Icon:NotebookPen,Component:Notes},
 {id:'collections',label:'Colecciones',Icon:FolderOpen,Component:Collections},
];
export default function MyLibrary({data,onPractice,notify,onStudyFlag,onReviewMarked}){
 const marked=useMemo(()=>markedQuestions(data),[data.questions,data.settings?.studyFlags,data.settings?.studyFlagSnapshots]);
 const byId=useMemo(()=>new Map([...marked,...data.questions].map(q=>[q.id,q])),[data.questions,marked]);
 const markItems=useMemo(()=>[...marked].reverse().map(q=>({qid:q.id,created:data.settings.studyFlags[q.id].at})),[marked,data.settings?.studyFlags]);
 const sections=BASE_SECTIONS;
 const everyQuestion=useMemo(()=>[...byId.keys()].map(qid=>({qid})),[byId]);
 const [section,setSection]=useState('marks'),[sheet,setSheet]=useState(null);
 const [filters,setFilters]=useState({text:'',specialty:'',topic:'',source:'',range:'all'});
 if(!featureEnabled('library'))return <section className="panel"><h1>Mi biblioteca</h1><p className="muted">Esta sección no está disponible ahora. Tu estudio no se ve afectado.</p></section>;
 if(sheet&&byId.get(sheet))return <QuestionSheet question={byId.get(sheet)} flags={data.settings?.studyFlags} onStudyFlag={onStudyFlag} onBack={()=>setSheet(null)} onPractice={()=>onPractice(sheet)}/>;
 const current=sections.find(s=>s.id===section)||sections[0];
 return <section className="pm-library">
  <div className="page-heading"><h1>Mi biblioteca</h1></div>
  <div className="pm-lib-sections" role="tablist" aria-label="Secciones de Mi biblioteca">
   {sections.map(s=><button key={s.id} type="button" role="tab" aria-selected={s.id===current.id} aria-label={s.label} title={s.label} className="pm-lib-section" onClick={()=>setSection(s.id)}><s.Icon size={15} aria-hidden="true"/><span>{s.label}</span></button>)}
  </div>
  <Filters items={everyQuestion} byId={byId} value={filters} onChange={setFilters}/>
  <div className="pm-lib-body"><current.Component key={current.id} byId={byId} filters={filters} onOpen={setSheet} notify={notify} markItems={markItems} onReviewMarked={onReviewMarked}/></div>
 </section>;
}
