import React,{useEffect,useId,useMemo,useRef,useState} from 'react';
import {ChartNoAxesColumnIncreasing,List,Pencil,Plus,Search,Share2,X} from 'lucide-react';
import {categoriesIn,isEnam,matchesEnamFilter} from '../core/enam.js';
import {answeredQuestionIds,groups,retrievability} from '../core/scheduler.js';
import {EnamCover,LibraryEditionSettings,VolumeCoverText,libraryTypeface} from './LibraryAppearance.jsx';
import {rewardFor} from '../../server/social-profile-shape.js';

const PAGE_SIZE=24;
const normalize=(value='')=>String(value).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es');
const quantity=(n,singular,plural)=>n+' '+(n===1?singular:plural);
const onFilter=(q,filter)=>filter==='all'||matchesEnamFilter(q,filter)||q.book+'::'+q.chapter===filter;
const coverage=(questions,answered)=>{
 const total=questions.length,done=questions.reduce((n,q)=>n+(answered.has(q.id)?1:0),0);
 return {total,done,pct:total?Math.floor(done/total*100):0,complete:total>0&&done===total};
};
const toneFor=(g)=>isEnam(g.questions[0])?'enam':['ink','plum','pine','clay'][Array.from(g.book||g.title).reduce((n,s)=>n+s.codePointAt(0),0)%4];

export default function Library({data,configure,go,commit,commitAppearance,notify,share,theme}){
 const themeLabel=rewardFor('library',theme)?.label;
 const presentation=themeLabel?data.settings.libraryPresentation?.[theme]:null;
 const layout=presentation?.layout==='catalog'?'catalog':'shelf';
 const type=libraryTypeface(presentation?.type);
 const plate=typeof presentation?.label==='string'?presentation.label.slice(0,36):'';
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[selected,setSelected]=useState(null),[r,setR]=useState(null);
 const [indexOpen,setIndexOpen]=useState(false),[requestedPage,setRequestedPage]=useState(1);
 const [appearanceSaving,setAppearanceSaving]=useState(false);
 const [editing,setEditing]=useState(null),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const resultHeading=useRef(null),searchInput=useRef(null),index=useRef(null),editInput=useRef(null),returnTo=useRef(null),detailClose=useRef(null),dialogEl=useRef(null);
 const allGroups=useMemo(()=>groups(data),[data.questions]);
 const categories=useMemo(()=>categoriesIn(data),[data.questions]);
 const enamGroups=allGroups.filter(g=>isEnam(g.questions[0]));
 const otherGroups=allGroups.filter(g=>!isEnam(g.questions[0]));
 const answered=useMemo(()=>answeredQuestionIds(data),[data.attempts,data.rapidRuns,data.cards]);
 const enamProgress=coverage(enamGroups.flatMap(g=>g.questions),answered);
 const currentGroup=allGroups.find(g=>g.key===filter);
 const showEnam=categFilter(filter)||Boolean(currentGroup&&isEnam(currentGroup.questions[0]));
 const currentCategory=categories.find(c=>c.key===filter);
 const categoryProgress=currentCategory?coverage(enamGroups.flatMap(g=>g.questions).filter(q=>onFilter(q,currentCategory.key)),answered):null;
 const shelves=otherGroups.filter(g=>filter==='all'||g.key===filter).reduce((m,g)=>{
  if(!m.has(g.book))m.set(g.book,[]);m.get(g.book).push(g);return m;
 },new Map());
 const qs=useMemo(()=>{
  const terms=normalize(search.trim()).split(/\s+/).filter(Boolean);
  return data.questions.filter(q=>onFilter(q,filter)&&(!terms.length||terms.every(t=>normalize([q.prompt,q.topic,q.concept,q.book,q.chapterTitle].filter(Boolean).join(' ')).includes(t))));
 },[data.questions,filter,search]);
 const pageCount=Math.max(1,Math.ceil(qs.length/PAGE_SIZE)),resultPage=Math.min(pageCount,requestedPage);
 const indexedGroups=useMemo(()=>{
  const refs=new Map(allGroups.map(g=>[g.key,g]));
  const grouped=new Map();
  for(const q of qs){
   const k=q.book+'::'+q.chapter;
   if(!grouped.has(k))grouped.set(k,{key:k,group:refs.get(k),rows:[]});
   grouped.get(k).rows.push(q);
  }
  let position=0;
  const start=(resultPage-1)*PAGE_SIZE,end=start+PAGE_SIZE,result=[];
  for(const item of grouped.values()){
   const rows=item.rows.slice(Math.max(0,start-position),Math.max(0,end-position));
   if(rows.length)result.push({...item,rows});
   position+=item.rows.length;
   if(position>=end)break;
  }
  return result;
 },[allGroups,qs,resultPage]);
 function chooseFilter(key){setRequestedPage(1);setFilter(key);}
 function chooseSearch(value){setRequestedPage(1);setSearch(value);}
 function turnResultPage(value){setRequestedPage(value);resultHeading.current?.focus();}
 const focusedQuestion=selected?data.questions.find(q=>q.id===selected):null;
 const dialog=Boolean(editing||focusedQuestion);
 useEffect(()=>{
  let valid=true;setR(null);
  const c=focusedQuestion&&data.cards[focusedQuestion.id];
  if(c)retrievability(c,new Date(),data.settings.retention).then(value=>{if(valid)setR(value);}).catch(()=>{});
  return()=>{valid=false;};
 },[selected,data.cards,data.settings.retention]);
 useEffect(()=>{
  if(!dialog)return;
  if(editing)editInput.current?.focus();else detailClose.current?.focus();
  const keydown=e=>{
   if(e.key==='Escape'&&!saving){e.preventDefault();closeDialog();return;}
   if(e.key!=='Tab')return;
   const controls=[...(dialogEl.current?.querySelectorAll('button:not(:disabled),input:not(:disabled),a[href]')||[])];
   if(!controls.length)return;
   const active=document.activeElement,first=controls[0],last=controls.at(-1);
   if(!dialogEl.current.contains(active)||(e.shiftKey?active===first:active===last)){e.preventDefault();(e.shiftKey?last:first).focus();}
  };
  window.addEventListener('keydown',keydown);
  return()=>window.removeEventListener('keydown',keydown);
 },[dialog,!!editing,saving]);
 function closeDialog(){
  if(saving)return;
  setError('');setEditing(null);setSelected(null);
  queueMicrotask(()=>{const button=returnTo.current;(button?.isConnected?button:searchInput.current)?.focus();});
 }
 function edit(g,button){
  returnTo.current=button;setError('');
  setEditing({ids:g.questions.map(q=>q.id),book:g.book,chapter:g.chapter,title:g.title});
 }
 async function saveMetadata(e){
  e.preventDefault();if(saving)return;setSaving(true);setError('');
  const patch={book:editing.book.trim(),chapter:editing.chapter.trim(),chapterTitle:editing.title.trim()};
  try{
   const ids=new Set(editing.ids);
   await commit({...data,questions:data.questions.map(q=>ids.has(q.id)?{...q,...patch}:q)});
   chooseFilter('all');setEditing(null);notify('Datos del capítulo actualizados.');
   queueMicrotask(()=>searchInput.current?.focus());
  }catch(e){setError(e.message||'No se pudieron guardar los cambios.');}
  finally{setSaving(false);}
 }
 async function saveAppearance(view,font){
  if(appearanceSaving||!themeLabel)return;
  const next={label:plate,layout:view==='catalog'?'catalog':'shelf',type:libraryTypeface(font)};
  setAppearanceSaving(true);
  try{
   await commitAppearance(theme,next);
   notify('Vista de los libros guardada.');return true;
  }catch(error){notify(error.message||'No se pudo guardar la apariencia.');return false;}
  finally{setAppearanceSaving(false);}
 }
 function seeQuestions(next){
  chooseFilter(next);setIndexOpen(true);
  index.current?.querySelector('summary')?.focus({preventScroll:true});index.current?.scrollIntoView?.({block:'start'});
 }
 function card(g){
  const enam=isEnam(g.questions[0]),progress=coverage(g.questions,answered),mode=enam?'exam':'written';
  return <article className="shelf-volume" key={g.key}>
   <CoverProgress className="shelf-volume-top" label={g.title} progress={progress}>
    <button className="shelf-cover" data-tone={toneFor(g)} type="button" aria-label={'Ver preguntas de '+g.title} onClick={()=>seeQuestions(g.key)}>
     <VolumeCoverText edition={enam?'ENAM':'Capítulo '+g.chapter} title={g.title} theme={themeLabel?theme:undefined}/>
    </button>
    <button className="shelf-icon shelf-pencil" type="button" aria-label={'Editar datos del capítulo: '+g.title} title="Editar datos del capítulo" onClick={e=>edit(g,e.currentTarget)}><Pencil size={15} aria-hidden="true"/></button>
   </CoverProgress>
   <div className="shelf-volume-bottom"><span>{quantity(g.questions.length,'pregunta','preguntas')}</span><button type="button" className="shelf-study" aria-label={(progress.complete?'Repetir ':'Estudiar ')+g.title} onClick={()=>progress.complete?configure(g.key,mode,true):configure(g.key,mode)}>{progress.complete?'Repetir':'Estudiar'}</button></div>
  </article>;
 }
 return <div className="shelf-library" data-shelf-theme={themeLabel?theme:undefined} data-shelf-layout={layout} data-shelf-type={themeLabel?type:undefined}>
  <header className="shelf-heading">
   <h1>Biblioteca</h1>
   <div className="shelf-header-actions">
    {share&&<button type="button" className="shelf-icon" aria-label="Compartir biblioteca" title="Compartir biblioteca" onClick={share}><Share2 size={18} aria-hidden="true"/></button>}
    <button type="button" className="shelf-icon" aria-label="Añadir material" title="Añadir material" onClick={()=>go('import')}><Plus size={21} aria-hidden="true"/></button>
    {themeLabel&&<LibraryEditionSettings key={theme} layout={layout} type={type} saving={appearanceSaving} onSave={saveAppearance}/>}
   </div>
  </header>

  <details className="shelf-section shelf-index pm-shelf-search-index" ref={index} open={indexOpen} onToggle={e=>setIndexOpen(e.currentTarget.open)}>
   <summary><Search size={18} aria-hidden="true"/>Buscar preguntas</summary>
   {indexOpen&&<section className="shelf-index-body" aria-label="Índice de preguntas">

   <div className="shelf-filters"><div className="shelf-search"><Search size={19} aria-hidden="true"/><input ref={searchInput} type="search" aria-label="Buscar pregunta o concepto" placeholder="Buscar pregunta, tema o concepto…" value={search} onChange={e=>chooseSearch(e.target.value)}/>
    {search&&<button type="button" className="shelf-icon" aria-label="Limpiar búsqueda" title="Limpiar búsqueda" onClick={()=>{chooseSearch('');searchInput.current?.focus();}}><X size={17} aria-hidden="true"/></button>}</div>
    <select aria-label="Filtrar categoría o capítulo" value={filter} onChange={e=>chooseFilter(e.target.value)}><option value="all">Toda la biblioteca</option>
     {enamGroups.length>0&&<optgroup label="Categorías ENAM"><option value="enam:all">Todo ENAM</option>{categories.map(c=><option key={c.key} value={c.key}>{c.title}</option>)}</optgroup>}
     {allGroups.length>0&&<optgroup label="Capítulos y especialidades">{allGroups.map(g=><option key={g.key} value={g.key}>{isEnam(g.questions[0])?g.title:g.chapter+'. '+g.title}</option>)}</optgroup>}
    </select></div>
   <p ref={resultHeading} tabIndex={-1} role="status" className="pm-index-count">{qs.length>0?`${(resultPage-1)*PAGE_SIZE+1}–${Math.min(resultPage*PAGE_SIZE,qs.length)} de ${quantity(qs.length,'pregunta','preguntas')}`:'Sin resultados'}</p>
   {indexedGroups.map(({key,group,rows})=><section className="pm-index-group" key={key} aria-label={group?.title||'Capítulo'}>
    <h3>{group?.title||rows[0].chapterTitle||'Capítulo'} <small>{rows[0].book}</small></h3>
    <ul className="shelf-questions">{rows.map(q=><li key={q.id}><button type="button" className="shelf-question" onClick={e=>{returnTo.current=e.currentTarget;setSelected(q.id);}}><span className="shelf-ref">{q.chapter}.{q.number}</span><span><strong>{q.prompt.slice(0,145)}{q.prompt.length>145?'…':''}</strong><small>{[q.topic,q.images?.length?'Con imagen':null,q.provenance?.label,answered.has(q.id)?'Respondida':'Nueva'].filter(Boolean).join(' · ')}</small></span><List size={17} aria-hidden="true"/></button></li>)}</ul>
   </section>)}
   {!qs.length&&<div className="shelf-empty pm-index-empty"><span>No hay preguntas que coincidan.</span>{(search||filter!=='all')?<button type="button" onClick={()=>{chooseSearch('');chooseFilter('all');searchInput.current?.focus();}}>Quitar filtros</button>:<button type="button" onClick={()=>go('import')}>Añadir material</button>}</div>}
   {pageCount>1&&<nav className="pm-index-pages" aria-label="Páginas de preguntas">
    <button type="button" disabled={resultPage===1} onClick={()=>turnResultPage(resultPage-1)}>Anterior</button>
    <label>Página <select value={resultPage} aria-label="Ir a página" onChange={e=>turnResultPage(Number(e.target.value))}>{Array.from({length:pageCount},(_,i)=><option key={i+1} value={i+1}>{i+1}</option>)}</select> de {pageCount}</label>
    <button type="button" disabled={resultPage===pageCount} onClick={()=>turnResultPage(resultPage+1)}>Siguiente</button>
   </nav>}
   </section>}
  </details>


  {enamGroups.length>0&&<section className="shelf-enam" aria-labelledby="shelf-enam-heading">
   <CoverProgress className="shelf-enam-progress" label="Banco ENAM" progress={enamProgress} cover={EnamCover}/>
   <div className="shelf-enam-meta"><h2 id="shelf-enam-heading">Banco ENAM</h2><p>{quantity(enamGroups.reduce((n,g)=>n+g.questions.length,0),'pregunta','preguntas')}{categories.length?' · '+quantity(categories.length,'categoría','categorías'):''}</p>
    <div className="shelf-enam-actions"><button type="button" className="primary" onClick={()=>enamProgress.complete?configure('enam:all','exam',true):configure('enam:all','exam')}>{enamProgress.complete?'Repetir todo ENAM':'Practicar todo ENAM'}</button>
     <button type="button" aria-expanded={showEnam} aria-controls={showEnam?'enam-shelves':undefined} onClick={()=>chooseFilter(showEnam?'all':'enam:all')}>{showEnam?'Ver toda la biblioteca':'Explorar ENAM'}</button></div>
   </div>
  </section>}
  {showEnam&&<section id="enam-shelves" className="shelf-section" aria-labelledby="enam-shelves-title">
   <div className="shelf-section-title"><h2 id="enam-shelves-title">{currentCategory?.title||'Especialidades ENAM'}</h2>
    {categoryProgress&&<span>{categoryProgress.pct} % respondido{categoryProgress.complete?' · Completado':''}</span>}
    {categoryProgress?.complete&&<button type="button" className="shelf-study" onClick={()=>configure(currentCategory.key,'exam',true)}>Repetir categoría</button>}
   </div>
   {categories.length>0&&<div className="shelf-tags" aria-label="Categorías ENAM"><button type="button" aria-pressed={filter==='enam:all'} onClick={()=>chooseFilter('enam:all')}>Todas</button>{categories.map(c=><button type="button" key={c.key} aria-pressed={filter===c.key} onClick={()=>chooseFilter(c.key)}><span>{c.title}</span> <small>{c.count}</small></button>)}</div>}
   <div className="shelf-volumes">{enamGroups.filter(g=>onFilter(g.questions[0],filter)).map(card)}</div>
  </section>}
  {shelves.size>0&&<section className="shelf-section shelf-books" aria-label="Libros y capítulos">
   {filter!=='all'&&<button type="button" className="text-button" onClick={()=>chooseFilter('all')}>Ver todos</button>}
   {[...shelves].map(([book,volumes])=><div className="shelf-row" key={book}>
    <h2>{book}</h2><div className="shelf-volumes">{volumes.map(card)}</div>
   </div>)}
  </section>}
  {enamGroups.length===0&&otherGroups.length===0&&<div className="shelf-empty pm-index-empty"><span>Tu estante está vacío.</span><button type="button" onClick={()=>go('import')}>Añadir material</button></div>}


  {editing&&<div className="modal-backdrop"><form className="modal shelf-modal" ref={dialogEl} role="dialog" aria-modal="true" aria-labelledby="shelf-edit-title" onSubmit={saveMetadata}>
   <div className="shelf-modal-top"><h2 id="shelf-edit-title">Editar datos del capítulo</h2><button type="button" className="shelf-icon" aria-label="Cerrar edición" disabled={saving} onClick={closeDialog}><X size={19} aria-hidden="true"/></button></div>
   {[[ 'book','Libro o fuente'],['chapter','Número de capítulo'],['title','Nombre del capítulo']].map(([k,label])=><label key={k}>{label}<input ref={k==='book'?editInput:null} required value={editing[k]} onChange={e=>setEditing({...editing,[k]:e.target.value})}/></label>)}
   <p>Se actualizarán los datos de {quantity(editing.ids.length,'pregunta','preguntas')}. El progreso se conserva.</p>
   {error&&<p role="alert">{error}</p>}
   <div className="shelf-modal-actions"><button type="button" disabled={saving} onClick={closeDialog}>Cancelar</button><button className="primary" disabled={saving||!editing.book.trim()||!editing.chapter.trim()||!editing.title.trim()}>{saving?'Guardando…':'Guardar cambios'}</button></div>
  </form></div>}
  {focusedQuestion&&<div className="modal-backdrop" onClick={closeDialog}><section className="modal question-detail shelf-modal" ref={dialogEl} onClick={e=>e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Detalle de pregunta">
   <div className="shelf-modal-top"><h2>{focusedQuestion.concept||focusedQuestion.topic||'Detalle de pregunta'}</h2><button ref={detailClose} type="button" className="shelf-icon" aria-label="Cerrar detalle" title="Cerrar detalle" onClick={closeDialog}><X size={19} aria-hidden="true"/></button></div>
   <p>{focusedQuestion.prompt}</p><p className="small muted">Fuente: {focusedQuestion.provenance?.sourceFile||focusedQuestion.provenance?.label||focusedQuestion.book||'Importación del usuario'}</p>
   {data.cards[focusedQuestion.id]?<dl><dt>Dificultad</dt><dd>{data.cards[focusedQuestion.id].difficulty.toFixed(2)}</dd><dt>Estabilidad</dt><dd>{data.cards[focusedQuestion.id].stability.toFixed(2)} días</dd><dt>Recuperabilidad estimada ahora</dt><dd>{Number.isFinite(r)?Math.round(r*100)+'%':'—'}</dd></dl>:<p>Aún no tiene estado de memoria FSRS.</p>}
   <p className="notice">Esta ficha puede dar pistas del concepto. Para recuperación sin pistas, inicia una sesión.</p>
  </section></div>}
 </div>;
}

function CoverProgress({className,label,progress,children,cover:Cover}){
 const id=useId(),frame=useRef(null);
 const [hover,setHover]=useState(false),[focus,setFocus]=useState(false),[pinned,setPinned]=useState(false);
 const visible=hover||focus||pinned;
 function close(){setPinned(false);setFocus(false);setHover(false);}
 useEffect(()=>{
  if(!pinned)return;
  const outside=e=>{if(!frame.current?.contains(e.target))close();};
  document.addEventListener('pointerdown',outside);
  return()=>document.removeEventListener('pointerdown',outside);
 },[pinned]);
 const trigger=<button type="button" className="shelf-preview-trigger" aria-label={'Avance de '+label+': '+progress.pct+' % respondido'}
   aria-expanded={visible} aria-controls={id} onClick={()=>{if(pinned)close();else setPinned(true);}}>
   <ChartNoAxesColumnIncreasing size={14} aria-hidden="true"/><span>{progress.pct}&nbsp;%</span>
  </button>;
 return <div className={className+' shelf-preview-host'} ref={frame} data-preview={visible?'open':undefined}
  onPointerEnter={e=>{if(e.pointerType==='mouse')setHover(true);}} onPointerLeave={()=>setHover(false)}
  onFocus={e=>{if(e.target.matches(':focus-visible'))setFocus(true);}}
  onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false);}}
  onKeyDown={e=>{if(e.key==='Escape'&&visible){e.stopPropagation();close();}}}>
  {Cover?<Cover>{trigger}</Cover>:<>{children}{trigger}</>}
  <div className="shelf-preview-panel" id={id} hidden={!visible}>
   <div className="shelf-preview-title"><strong>{progress.pct} % respondido</strong>{progress.complete&&<span>Completado</span>}</div>
   <div className="shelf-preview-bar" role="progressbar" aria-label={'Preguntas respondidas de '+label} aria-valuenow={progress.pct} aria-valuetext={progress.done+' de '+progress.total+' preguntas respondidas'}><span style={{width:progress.pct+'%'}}/></div>
   <small>{progress.done} de {progress.total} preguntas</small>
  </div>
 </div>;
}

const categFilter=value=>value.startsWith('enam:');
