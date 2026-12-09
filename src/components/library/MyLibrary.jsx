import React,{useMemo,useState} from 'react';
import {ArrowLeft,Bookmark,FolderOpen,NotebookPen,Pencil,Search,SlidersHorizontal,Trash2} from 'lucide-react';
import {collabRequest} from '../../core/collabApi.js';
import {featureEnabled} from '../../core/features.js';
import {DATE_RANGES,filterOptions} from '../../core/libraryFilters.js';
import {librarySections} from './library-sections.js';
import QuestionSheet from './QuestionSheet.jsx';
import {PagedQuestions,usePagedList} from './library-lists.jsx';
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
function Marks(props){
 const list=usePagedList(cursor=>notesApi({query:{list:'marks',cursor}}),'marks');
 return <PagedQuestions {...props} list={list} empty="Marca preguntas con el icono de marcador en «Mis notas»."/>;
}
function Notes(props){
 const list=usePagedList(cursor=>notesApi({query:{list:'notes',cursor}}),'notes');
 return <PagedQuestions {...props} list={list} empty="Tus notas privadas aparecerán aquí."/>;
}
function Collections({byId,filters,onOpen,notify}){
 const all=usePagedList(()=>notesApi({query:{list:'collections'}}),'collections');
 const [open,setOpen]=useState(null),[name,setName]=useState(''),[renaming,setRenaming]=useState(null);
 const items=usePagedList(cursor=>open?notesApi({query:{list:'collection',id:open.id,cursor}}):Promise.resolve({items:[]}),open?.id||'none');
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
  {all.error&&<p className="pm-lib-empty" role="alert">{all.error}</p>}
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
export default function MyLibrary({data,onPractice,notify,replies=0,onRepliesRead}){
 const byId=useMemo(()=>new Map(data.questions.map(q=>[q.id,q])),[data.questions]);
 const sections=useMemo(()=>[...BASE_SECTIONS,...librarySections()],[]);
 const everyQuestion=useMemo(()=>data.questions.map(q=>({qid:q.id})),[data.questions]);
 const [section,setSection]=useState('marks'),[sheet,setSheet]=useState(null);
 const [filters,setFilters]=useState({text:'',specialty:'',topic:'',source:'',range:'all'});
 if(!featureEnabled('library'))return <section className="panel"><h1>Mi biblioteca</h1><p className="muted">Esta sección no está disponible ahora. Tu estudio no se ve afectado.</p></section>;
 if(sheet&&byId.get(sheet))return <QuestionSheet question={byId.get(sheet)} onBack={()=>setSheet(null)} onPractice={()=>onPractice(sheet)}/>;
 const current=sections.find(s=>s.id===section)||sections[0];
 return <section className="pm-library">
  <div className="page-heading"><h1>Mi biblioteca</h1></div>
  <div className="pm-lib-sections" role="tablist" aria-label="Secciones de Mi biblioteca">
   {sections.map(s=><button key={s.id} type="button" role="tab" aria-selected={s.id===current.id} aria-label={s.label} title={s.label} className="pm-lib-section" onClick={()=>setSection(s.id)}><s.Icon size={15} aria-hidden="true"/><span>{s.label}</span>{s.id==='replies'&&replies>0&&<small className="pm-lib-badge">{replies}</small>}</button>)}
  </div>
  <Filters items={everyQuestion} byId={byId} value={filters} onChange={setFilters}/>
  <div className="pm-lib-body"><current.Component key={current.id} byId={byId} filters={filters} onOpen={setSheet} notify={notify} onRepliesRead={onRepliesRead}/></div>
 </section>;
}
