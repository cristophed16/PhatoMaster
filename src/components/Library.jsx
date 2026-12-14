import {studyableQuestions} from '../core/studyableQuestions.js';
import React,{useEffect,useId,useMemo,useRef,useState} from 'react';
import {ArrowDown,ArrowDownUp,ArrowUp,BookOpen,ChartNoAxesColumnIncreasing,List,Pencil,Plus,Search,Share2,Trash2,X} from 'lucide-react';
import {categoriesIn,isEnam,matchesEnamFilter} from '../core/enam.js';
import {CRIMED_BANK,isCrimed} from '../core/crimed.js';
import {answeredQuestionIds,groups,retrievability} from '../core/scheduler.js';
import {gardenPlotKey} from '../core/gardenCare.js';
import {retainGardenBookRewards} from '../core/gardenNursery.js';
import {EnamCover,LibraryEditionSettings,VolumeCoverText,libraryTypeface} from './LibraryAppearance.jsx';
import {rewardFor} from '../../server/social-profile-shape.js';

const normalize=(value='')=>String(value).normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('es');
const quantity=(n,singular,plural)=>n+' '+(n===1?singular:plural);
const onFilter=(q,filter)=>filter==='all'||matchesEnamFilter(q,filter)||q.book+'::'+q.chapter===filter;
const coverage=(questions,answered)=>{
 const total=questions.length,done=questions.reduce((n,q)=>n+(answered.has(q.id)?1:0),0);
 return {total,done,pct:total?Math.floor(done/total*100):0,complete:total>0&&done===total};
};
const toneFor=(g)=>isEnam(g.questions[0])?'enam':['ink','plum','pine','clay'][Array.from(g.book||g.title).reduce((n,s)=>n+s.codePointAt(0),0)%4];

export default function Library({data,fullData=data,configure,go,commit,commitAppearance,notify,share,theme,crimedCount=null,enamDownload,retryEnam}){
 const themeLabel=rewardFor('library',theme)?.label;
 const presentation=themeLabel?data.settings.libraryPresentation?.[theme]:null;
 const layout=presentation?.layout==='catalog'?'catalog':'shelf';
 const type=libraryTypeface(presentation?.type);
 const plate=typeof presentation?.label==='string'?presentation.label.slice(0,36):'';
 const [search,setSearch]=useState(''),[filter,setFilter]=useState('all'),[selected,setSelected]=useState(null),[r,setR]=useState(null);
 const [indexOpen,setIndexOpen]=useState(false);
 const [appearanceSaving,setAppearanceSaving]=useState(false);
 const [organizing,setOrganizing]=useState(false),[organizeDraft,setOrganizeDraft]=useState([]),[confirmBook,setConfirmBook]=useState(null),[organizeSaving,setOrganizeSaving]=useState(false);
 const [editing,setEditing]=useState(null),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const searchInput=useRef(null),index=useRef(null),editInput=useRef(null),returnTo=useRef(null),detailClose=useRef(null),dialogEl=useRef(null),organizerDialog=useRef(null);
 const available=useMemo(()=>studyableQuestions(data.questions),[data.questions]);
 const allGroups=useMemo(()=>groups({questions:available}),[available]);
 const categories=useMemo(()=>categoriesIn({questions:available}),[available]);
 const enamGroups=allGroups.filter(g=>isEnam(g.questions[0]));
 const otherGroups=allGroups.filter(g=>!isEnam(g.questions[0]));
 const answered=useMemo(()=>answeredQuestionIds(data),[data.attempts,data.rapidRuns,data.cards]);
 const enamProgress=coverage(enamGroups.flatMap(g=>g.questions),answered);
 const currentGroup=allGroups.find(g=>g.key===filter);
 const showEnam=categFilter(filter)||Boolean(currentGroup&&isEnam(currentGroup.questions[0]));
 const currentCategory=categories.find(c=>c.key===filter);
 const categoryProgress=currentCategory?coverage(enamGroups.flatMap(g=>g.questions).filter(q=>onFilter(q,currentCategory.key)),answered):null;
 const bookNames=[...new Set(otherGroups.filter(g=>!isCrimed(g.questions[0])).map(g=>g.book))];
 const storedOrder=Array.isArray(data.settings.libraryShelfOrder)?data.settings.libraryShelfOrder:[];
 const shelfOrder=[...bookNames].sort((a,b)=>{
  const ai=storedOrder.indexOf(a),bi=storedOrder.indexOf(b);
  if(ai<0&&bi<0)return bookNames.indexOf(a)-bookNames.indexOf(b);
  if(ai<0)return 1;if(bi<0)return -1;return ai-bi;
 });
 const shelves=otherGroups.filter(g=>!isCrimed(g.questions[0])&&(filter==='all'||g.key===filter)).reduce((m,g)=>{
  if(!m.has(g.book))m.set(g.book,[]);m.get(g.book).push(g);return m;
 },new Map());
 const orderedShelves=new Map([...shelves].sort(([a],[b])=>shelfOrder.indexOf(a)-shelfOrder.indexOf(b)));
 const qs=useMemo(()=>{
  const terms=normalize(search.trim()).split(/\s+/).filter(Boolean);
  return available.filter(q=>onFilter(q,filter)&&(!terms.length||terms.every(t=>normalize([q.prompt,q.topic,q.concept,q.book,q.chapterTitle].filter(Boolean).join(' ')).includes(t))));
 },[available,filter,search]);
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
 useEffect(()=>{
  if(!organizing)return;
  const el=organizerDialog.current;
  const first=el?.querySelector('.shelf-delete-confirm:not(:disabled),.shelf-organizer-list button:not(:disabled),.shelf-modal-actions button:not(:disabled),button:not(:disabled)');
  first?.focus();
  const keydown=e=>{
   if(e.key==='Escape'&&!organizeSaving){e.preventDefault();if(confirmBook)setConfirmBook(null);else setOrganizing(false);return;}
   if(e.key!=='Tab')return;
   const controls=[...(el?.querySelectorAll('button:not(:disabled)')||[])];
   if(!controls.length)return;
   const active=document.activeElement,first=controls[0],last=controls.at(-1);
   if(!el.contains(active)||(e.shiftKey?active===first:active===last)){e.preventDefault();(e.shiftKey?last:first).focus();}
  };
  window.addEventListener('keydown',keydown);
  return()=>window.removeEventListener('keydown',keydown);
 },[organizing,confirmBook,organizeSaving]);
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
   setFilter('all');setEditing(null);notify('Datos del capítulo actualizados.');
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
 function openOrganizer(){setOrganizeDraft([...shelfOrder,...(fullData.questions.some(isCrimed)?[CRIMED_BANK]:[])]);setConfirmBook(null);setOrganizing(true);}
 function moveBook(index,step){
  setOrganizeDraft(order=>{const next=[...order],target=index+step;if(target<0||target>=next.length)return order;[next[index],next[target]]=[next[target],next[index]];return next;});
 }
 async function saveBookOrder(){
  if(organizeSaving)return;setOrganizeSaving(true);
  try{await commit({...data,settings:{...data.settings,libraryShelfOrder:organizeDraft.filter(book=>book!==CRIMED_BANK)}});setOrganizing(false);notify('Estanterías reordenadas.');}
  catch(e){notify(e.message||'No se pudo guardar el orden.');}
  finally{setOrganizeSaving(false);}
 }
 async function deleteBook(){
  if(organizeSaving||!confirmBook)return;setOrganizeSaving(true);
  const source=fullData,deletingCrimed=confirmBook===CRIMED_BANK;
  const ids=new Set(source.questions.filter(q=>deletingCrimed?isCrimed(q):q.book===confirmBook&&!isEnam(q)&&!isCrimed(q)).map(q=>q.id));
  const plotKeys=new Set(source.questions.filter(q=>ids.has(q.id)).map(gardenPlotKey));
  try{
   let next=retainGardenBookRewards(source,ids);
   const garden=next.settings.garden||{},potted=Object.fromEntries(Object.entries(garden.potted||{}).filter(([key])=>!plotKeys.has(key)));
   const studyFlags=Object.fromEntries(Object.entries(next.settings.studyFlags||{}).filter(([id])=>!ids.has(id)));
   const studyFlagSnapshots=Object.fromEntries(Object.entries(next.settings.studyFlagSnapshots||{}).filter(([id])=>!ids.has(id)));
   next={...next,
    questions:next.questions.filter(q=>!ids.has(q.id)),
    attempts:next.attempts.filter(a=>!ids.has(a.questionId)),
    cards:Object.fromEntries(Object.entries(next.cards).filter(([id])=>!ids.has(id))),
    rapidRuns:(next.rapidRuns||[]).map(run=>{
     const answers=(run.answers||[]).filter(answer=>!ids.has(answer.questionId));
     if(!answers.length)return null;
     if(answers.length===run.answers?.length)return run;
     const {progress,...rest}=run;
     return {...rest,answers};
    }).filter(Boolean),
    settings:{...next.settings,...(deletingCrimed?{crimedBankDisabled:true}:{}),studyFlags,studyFlagSnapshots,garden:{...garden,potted},libraryShelfOrder:organizeDraft.filter(book=>book!==confirmBook&&book!==CRIMED_BANK)}
   };
   await commit(next);
   setConfirmBook(null);setOrganizeDraft(order=>order.filter(book=>book!==confirmBook));setFilter('all');
   notify(deletingCrimed?'Banco CRIMED eliminado. Las monedas ganadas se conservan; no hubo penalización.':'Libro eliminado. Las monedas ganadas se conservan; no hubo penalización.');
  }catch(e){notify(e.message||'No se pudo eliminar el libro.');}
  finally{setOrganizeSaving(false);}
 }
 function seeQuestions(next){
  setFilter(next);setIndexOpen(true);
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
   <div className="shelf-volume-bottom"><span className="shelf-progress-ring" style={{'--shelf-progress':progress.pct+'%'}} aria-label={progress.pct+'% respondido'}><b>{progress.pct}</b></span><span>{quantity(g.questions.length,'pregunta','preguntas')}</span><button type="button" className="shelf-study" aria-label={enam?'Estudiar '+g.title:(progress.complete?'Repetir ':progress.done?'Seguir ':'Empezar ')+g.title} onClick={()=>progress.complete?configure(g.key,mode,true):configure(g.key,mode)}>{progress.complete?'Repetir':progress.done?'Seguir':'Empezar'}</button></div>
  </article>;
 }
 return <div className="shelf-library" data-shelf-theme={themeLabel?theme:undefined} data-shelf-layout={layout} data-shelf-type={themeLabel?type:undefined}>
  <header className="shelf-heading">
   <div><h1>Biblioteca</h1><p className="shelf-heading-count">{available.length.toLocaleString('es-PE')} preguntas disponibles</p></div>
   <div className="shelf-header-actions">
    {share&&<button type="button" className="shelf-icon" aria-label="Compartir biblioteca" title="Compartir biblioteca" onClick={share}><Share2 size={18} aria-hidden="true"/></button>}
    {bookNames.length>0&&<button type="button" className="shelf-icon" aria-label="Organizar biblioteca" title="Organizar biblioteca" onClick={openOrganizer}><ArrowDownUp size={18} aria-hidden="true"/></button>}
    <button type="button" className="shelf-icon" aria-label="Añadir material" title="Añadir material" onClick={()=>go('import')}><Plus size={21} aria-hidden="true"/></button>
    {themeLabel&&<LibraryEditionSettings key={theme} layout={layout} type={type} saving={appearanceSaving} onSave={saveAppearance}/>}
   </div>
  </header>
  <div className="shelf-top-search"><Search size={18} aria-hidden="true"/><input ref={searchInput} type="search" aria-label="Buscar pregunta o concepto" placeholder="Buscar en la biblioteca" value={search} onChange={e=>setSearch(e.target.value)}/>{search&&<button type="button" className="shelf-icon" aria-label="Limpiar búsqueda" title="Limpiar búsqueda" onClick={()=>{setSearch('');searchInput.current?.focus();}}><X size={17} aria-hidden="true"/></button>}</div>

  {enamDownload?.state==='loading'&&<p className="small muted" role="status">{enamDownload.kind==='practice'?'Descargando práctica ENAM':'Descargando ENAM'}{enamDownload.percent==null?'…':` · ${enamDownload.percent} %`}</p>}
  {enamDownload?.state==='error'&&<p className="small" role="status">El ENAM todavía no está completo en este dispositivo. <button type="button" className="text-button" onClick={retryEnam}>Reintentar</button></p>}
  {enamGroups.length>0&&<section className="shelf-enam" aria-labelledby="shelf-enam-heading">
   <CoverProgress className="shelf-enam-progress" label="Banco ENAM" progress={enamProgress} cover={EnamCover}/>
   <div className="shelf-enam-meta"><h2 id="shelf-enam-heading">Banco ENAM</h2><p>{quantity(enamGroups.reduce((n,g)=>n+g.questions.length,0),'pregunta','preguntas')}{categories.length?' · '+quantity(categories.length,'categoría','categorías'):''}</p>
    <div className="shelf-enam-actions"><button type="button" className="primary" onClick={()=>enamProgress.complete?configure('enam:all','exam',true):configure('enam:all','exam')}>{enamProgress.complete?'Repetir todo ENAM':'Practicar todo ENAM'}</button>
     <button type="button" aria-expanded={showEnam} aria-controls={showEnam?'enam-shelves':undefined} onClick={()=>setFilter(showEnam?'all':'enam:all')}>{showEnam?'Ver toda la biblioteca':'Explorar ENAM'}</button></div>
   </div>
  </section>}
  {crimedCount!==null&&<section className="shelf-enam shelf-crimed" aria-labelledby="shelf-crimed-heading">
   <div className="shelf-enam-cover shelf-crimed-cover" aria-hidden="true">
    <div className="shelf-enam-cover-copy"><BookOpen size={28}/><b>CRIMED</b><span>Banco 2026</span></div>
   </div>
   <div className="shelf-enam-meta"><h2 id="shelf-crimed-heading">CRIMED</h2><p>{crimedCount>0?quantity(crimedCount,'pregunta','preguntas')+' · Banco independiente':'Banco independiente'}</p>
    <div className="shelf-enam-actions"><button type="button" onClick={()=>go('crimed')}>Abrir CRIMED</button></div>
   </div>
  </section>}
  {showEnam&&<section id="enam-shelves" className="shelf-section" aria-labelledby="enam-shelves-title">
   <div className="shelf-section-title"><h2 id="enam-shelves-title">{currentCategory?.title||'Especialidades ENAM'}</h2>
    {categoryProgress&&<span>{categoryProgress.pct} % respondido{categoryProgress.complete?' · Completado':''}</span>}
    {categoryProgress?.complete&&<button type="button" className="shelf-study" onClick={()=>configure(currentCategory.key,'exam',true)}>Repetir categoría</button>}
   </div>
   {categories.length>0&&<div className="shelf-tags" aria-label="Categorías ENAM"><button type="button" aria-pressed={filter==='enam:all'} onClick={()=>setFilter('enam:all')}>Todas</button>{categories.map(c=><button type="button" key={c.key} aria-pressed={filter===c.key} onClick={()=>setFilter(c.key)}><span>{c.title}</span> <small>{c.count}</small></button>)}</div>}
   <div className="shelf-volumes">{enamGroups.filter(g=>onFilter(g.questions[0],filter)).map(card)}</div>
  </section>}
  {shelves.size>0&&<section className="shelf-section shelf-books" aria-label="Libros y capítulos">
   {filter!=='all'&&<button type="button" className="text-button" onClick={()=>setFilter('all')}>Ver todos</button>}
   {[...orderedShelves].map(([book,volumes])=><div className="shelf-row" key={book}>
    <h2>{book}</h2><div className="shelf-volumes">{volumes.map(card)}</div>
   </div>)}
  </section>}
  {enamGroups.length===0&&otherGroups.length===0&&crimedCount===null&&<p className="shelf-empty">Tu estante está vacío. Usa «Añadir material» para incorporar tu primer capítulo.</p>}

  <details className="shelf-section shelf-index" ref={index} open={indexOpen} onToggle={e=>setIndexOpen(e.currentTarget.open)}>
   <summary><Search size={18} aria-hidden="true"/>Buscar preguntas</summary>
   {indexOpen&&<section className="shelf-index-body" aria-label="Índice de preguntas">
   <div className="shelf-section-title"><span role="status">{quantity(qs.length,'coincidencia','coincidencias')}</span></div>
   <div className="shelf-filters"><select aria-label="Filtrar categoría o capítulo" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Toda la biblioteca</option>
     {enamGroups.length>0&&<optgroup label="Categorías ENAM"><option value="enam:all">Todo ENAM</option>{categories.map(c=><option key={c.key} value={c.key}>{c.title}</option>)}</optgroup>}
     {allGroups.length>0&&<optgroup label="Capítulos y especialidades">{allGroups.map(g=><option key={g.key} value={g.key}>{isEnam(g.questions[0])?g.title:g.chapter+'. '+g.title}</option>)}</optgroup>}
    </select></div>
   {qs.length>0?<ul className="shelf-questions">{qs.slice(0,150).map(q=><li key={q.id}><button type="button" className="shelf-question" onClick={e=>{returnTo.current=e.currentTarget;setSelected(q.id);}}><span className="shelf-ref">{q.chapter}.{q.number}</span><span><strong>{q.prompt.slice(0,145)}{q.prompt.length>145?'…':''}</strong><small>{[q.topic,q.images?.length?'Con imagen':null,q.provenance?.label,data.cards[q.id]?'En práctica':'Nueva'].filter(Boolean).join(' · ')}</small></span><List size={17} aria-hidden="true"/></button></li>)}</ul>:<p className="shelf-empty">No hay preguntas para esta búsqueda.</p>}
   {qs.length>150&&<p className="shelf-index-limit">Primeras 150 preguntas. Puedes acotar la búsqueda para encontrar el resto.</p>}
   </section>}
  </details>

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
  {organizing&&<div className="modal-backdrop" onClick={()=>{if(!organizeSaving){setOrganizing(false);setConfirmBook(null);}}}>
   <section className="modal shelf-modal shelf-organizer" ref={organizerDialog} role="dialog" aria-modal="true" aria-labelledby="shelf-organizer-title" onClick={e=>e.stopPropagation()}>
    <div className="shelf-modal-top"><h2 id="shelf-organizer-title">{confirmBook?(confirmBook===CRIMED_BANK?'Eliminar banco':'Eliminar libro'):'Organizar biblioteca'}</h2><button type="button" className="shelf-icon" aria-label="Cerrar organizador" disabled={organizeSaving} onClick={()=>{setOrganizing(false);setConfirmBook(null);}}><X size={19} aria-hidden="true"/></button></div>
    {confirmBook?<><p>Se eliminarán <strong>{confirmBook===CRIMED_BANK?'CRIMED':confirmBook}</strong>, sus preguntas, progreso y parcela del jardín. Las monedas ya ganadas se conservan y no hay penalización. Esta acción no se puede deshacer.</p><div className="shelf-modal-actions"><button type="button" disabled={organizeSaving} onClick={()=>setConfirmBook(null)}>Cancelar</button><button type="button" className="shelf-delete-confirm" disabled={organizeSaving} onClick={deleteBook}><Trash2 size={16}/>{organizeSaving?'Eliminando…':confirmBook===CRIMED_BANK?'Eliminar CRIMED':'Eliminar libro'}</button></div></>:<>
     <p>Reordena las estanterías o elimina los libros que ya no necesitas.</p>
     <ol className="shelf-organizer-list">{organizeDraft.map((book,index)=>{const crimed=book===CRIMED_BANK,count=crimed?fullData.questions.filter(isCrimed).length:allGroups.filter(g=>g.book===book&&!isEnam(g.questions[0])&&!isCrimed(g.questions[0])).reduce((n,g)=>n+g.questions.length,0);return <li key={book}>
      <span><strong>{crimed?'CRIMED':book}</strong><small>{quantity(count,'pregunta','preguntas')}</small></span>
      <div>{!crimed&&<><button type="button" className="shelf-icon" aria-label={'Subir '+book} title="Subir" disabled={index===0||organizeSaving} onClick={()=>moveBook(index,-1)}><ArrowUp size={17}/></button><button type="button" className="shelf-icon" aria-label={'Bajar '+book} title="Bajar" disabled={index===organizeDraft.length-(organizeDraft.at(-1)===CRIMED_BANK?2:1)||organizeSaving} onClick={()=>moveBook(index,1)}><ArrowDown size={17}/></button></>}<button type="button" className="shelf-icon shelf-delete" aria-label={'Eliminar '+(crimed?'banco CRIMED':book)} title={crimed?'Eliminar banco CRIMED':'Eliminar libro'} disabled={organizeSaving} onClick={()=>setConfirmBook(book)}><Trash2 size={17}/></button></div>
     </li>})}</ol>
     <div className="shelf-modal-actions"><button type="button" disabled={organizeSaving} onClick={()=>setOrganizing(false)}>Cancelar</button><button type="button" className="primary" disabled={organizeSaving} onClick={saveBookOrder}>{organizeSaving?'Guardando…':'Guardar orden'}</button></div>
    </>}
   </section>
  </div>}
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
