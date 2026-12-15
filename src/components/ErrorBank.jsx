import DuelMistakeBank from './DuelMistakeBank.jsx';
import React,{useState} from 'react';
import {CalendarDays,Check,History,RotateCcw,ScanSearch,Target,TriangleAlert} from 'lucide-react';
import {ERROR_REVIEW_GAPS,errorReviewDayLabel} from '../core/errorBank.js';
import {ERROR_REASONS,reasonLabel} from '../core/errorReasons.js';
import './error-bank.css';

const tabs=[['pending','Hoy'],['all','Historial'],['confusions','Confusiones']];

export default function ErrorBank({bank,limit,start,resume,onRevenge,title='Mi banco de errores',tab='pending',onTab,confusions=[],onConfusion,resumeConfusion,duelMistakes,onDuelReview}) {
 const [reason,setReason]=useState(null);
 const [frequentOnly,setFrequentOnly]=useState(false);
 const [shown,setShown]=useState(10);
 const pending=bank.due.length+bank.todayErrors.length;
 const pool=frequentOnly?bank.frequent:bank.records;
 const reasonTotals=ERROR_REASONS.map(([id,label])=>[id,label,bank.records.reduce((sum,r)=>sum+(r.reasonCounts?.[id]||0),0)]);
 const activeReason=reasonTotals.some(([id,,total])=>reason===id&&total>0)?reason:null;
 const records=activeReason?pool.filter(r=>r.reasonCounts?.[activeReason]):pool;
 const next=bank.scheduled[0];
 const startOne=id=>start({kind:'all',questionId:id});
 return <div className="error-bank">
  <div className="page-heading"><span className="eyebrow">PRÁCTICA PERSONAL</span><h1>{title}</h1>
   {onRevenge&&<button type="button" className="eb-revenge" onClick={onRevenge}><ScanSearch size={17} aria-hidden="true"/>Revancha clínica<span className="eb-revenge-detail">Casos nuevos de lo que fallaste</span></button>}
  </div>
  {resume&&<section className="panel" aria-label="Repaso pausado"><button type="button" className="primary" onClick={resume}>Continuar el repaso pausado</button></section>}
  {resumeConfusion&&<section className="panel" aria-label="Reto pausado"><button type="button" className="primary" onClick={resumeConfusion}>Continuar reto</button></section>}
   <div className="eb-tabs" role="group" aria-label="Vista del banco de errores">
    {(duelMistakes?[...tabs,['duels','Duelos']]:tabs).map(([key,label])=><button type="button" key={key} aria-pressed={tab===key} onClick={()=>{onTab?.(key);setShown(10);}}>
     {label}<span className="badge">{key==='pending'?pending:key==='all'?bank.records.length:key==='duels'?Object.values(duelMistakes).filter(item=>!item.reviewed).length:confusions.length}</span></button>)}
   </div>
   {tab==='duels'&&duelMistakes?<DuelMistakeBank records={duelMistakes} onReview={onDuelReview}/>:tab==='confusions'?<section className="panel" aria-labelledby="eb-confusions">
    <h2 id="eb-confusions"><Target size={19} aria-hidden="true"/>Confusiones recurrentes</h2>
    {confusions.length?<ul className="eb-list eb-confusion-list">{confusions.map(topic=><li key={topic.id} className="eb-row">
     <div><strong>{topic.label}</strong><span className="small muted">{topic.missCount} preguntas falladas</span></div>
     {topic.queue.length?<button type="button" onClick={()=>onConfusion?.(topic.id)} aria-label={'Reto: '+topic.label+' ('+topic.queue.length+')'}>Reto · {topic.queue.length} {topic.queue.length===1?'pregunta':'preguntas'}</button>:<span className="small muted">Sin preguntas nuevas</span>}
    </li>)}</ul>:<p>No hay confusiones recurrentes detectadas.</p>}
   </section>:bank.records.length===0?<section className="panel eb-empty"><RotateCcw aria-hidden="true" size={23}/><h2>No hay desaciertos guardados</h2></section>:<>
   {tab==='pending'?<>
    {bank.confident?.length>0&&<section className="panel eb-believed" aria-labelledby="eb-believed">
     <div><h2 id="eb-believed"><TriangleAlert size={19} aria-hidden="true"/>Lo que creías saber</h2>
      <p>{bank.confident.length===1?'Una pregunta que fallaste con mucha seguridad.':bank.confident.length+' preguntas que fallaste con mucha seguridad.'} Revisarlas primero corrige ideas equivocadas antes de que se asienten.</p></div>
     <button className="primary" type="button" onClick={()=>start({kind:'confident'})}>Revisar primero ({Math.min(limit,bank.confident.length)})</button>
    </section>}
    <div className="eb-rounds">
     <section className="panel" aria-labelledby="eb-immediate"><h2 id="eb-immediate"><RotateCcw size={19} aria-hidden="true"/>Corrige los errores de hoy</h2>
      <strong className="eb-count">{bank.todayErrors.length}</strong><p>Vuelve a intentar las preguntas que fallaste hoy. Acertarlas ahora no reemplaza el repaso de otro día.</p>
      {bank.todayCorrected.length>0&&<p className="small eb-done"><Check size={16} aria-hidden="true"/>{bank.todayCorrected.length} {bank.todayCorrected.length===1?'corregido':'corregidos'} hoy</p>}
      <button className="primary" type="button" disabled={!bank.todayErrors.length} onClick={()=>start({kind:'today'})}>Repasar errores de hoy{bank.todayErrors.length?' ('+Math.min(limit,bank.todayErrors.length)+')':''}</button>
     </section>
     <section className="panel" aria-labelledby="eb-due"><h2 id="eb-due"><CalendarDays size={19} aria-hidden="true"/>Comprueba lo que retuviste</h2>
      <strong className="eb-count">{bank.due.length}</strong><p>Vuelve a responder las mismas preguntas en días distintos, con prioridad para las que más has fallado.</p>
      <button className="primary" type="button" disabled={!bank.due.length} onClick={()=>start({kind:'due'})}>Hacer repaso programado{bank.due.length?' ('+Math.min(limit,bank.due.length)+')':''}</button>
     </section>
    </div>
    <section className="panel" aria-labelledby="eb-upcoming"><h2 id="eb-upcoming"><CalendarDays size={19} aria-hidden="true"/>Próximos repasos</h2>
     {next?<><p>{bank.scheduled.length} {bank.scheduled.length===1?'pregunta programada':'preguntas programadas'}. La siguiente fecha es el <strong>{errorReviewDayLabel(next.dueDay,{day:'numeric',month:'long'})}</strong>.</p>
      <ol className="eb-list">{bank.scheduled.slice(0,5).map(r=><ErrorRow key={r.id} record={r} currentDay={bank.today}/>)}</ol></>:<p>Al fallar de nuevo, la pregunta vuelve a quedar programada.</p>}
     <p className="small muted eb-note">Después de un error, el primer repaso espaciado es al día siguiente. Los aciertos en fechas programadas amplían el intervalo; si vuelves a fallar, vuelve a empezar.</p>
    </section>
   </>:<section className="panel" aria-labelledby="eb-history"><div className="eb-history-head"><h2 id="eb-history"><History size={19} aria-hidden="true"/>Preguntas que fallaste</h2>
     <button type="button" aria-pressed={frequentOnly} onClick={()=>{setFrequentOnly(!frequentOnly); setShown(10);}}>Solo frecuentes ({bank.frequent.length})</button></div>
    {reasonTotals.some(([, ,total])=>total>0)&&<div className="eb-reason-filter" role="group" aria-label="Filtrar por motivo del error">
     {reasonTotals.map(([id,label,total])=><button type="button" key={id} disabled={!total} aria-pressed={activeReason===id} onClick={()=>{setReason(activeReason===id?null:id);setShown(10);}}>{label} ({total})</button>)}
    </div>}
    {records.length?<ol className="eb-list">{records.slice(0,shown).map(r=><ErrorRow key={r.id} record={r} currentDay={bank.today} startOne={startOne} activeReason={activeReason}/>)}</ol>:<p>{activeReason?'No hay preguntas con este motivo en la vista actual.':'No hay preguntas con dos o más desaciertos.'}</p>}
    {records.length>shown&&<button type="button" onClick={()=>setShown(shown+10)}>Ver más ({records.length-shown})</button>}
   </section>}
   <p className="small muted eb-footnote">Estas rondas comprueban si recuerdas la misma pregunta con el paso del tiempo. No son una evaluación con casos nuevos.</p>
  </>}
 </div>;
}

function ErrorRow({record:r,currentDay,startOne,activeReason}) {
 const state=r.dueDay?(r.dueDay<=currentDay?'Por repasar':'Desde '+errorReviewDayLabel(r.dueDay)):'Ciclo completado';
 return <li className="eb-row"><div><strong>{r.question.chapterTitle||r.question.book||'Pregunta de práctica'}{r.question.number?' · pregunta '+r.question.number:''}</strong>
  <span className="eb-case">{r.question.prompt}</span>
  <span className="small muted">{r.misses} {r.misses===1?'desacierto':'desaciertos'} · {r.streak}/{ERROR_REVIEW_GAPS.length} repasos espaciados acertados</span></div>
  <div className="eb-row-actions"><span className={'badge'+(!r.dueDay?' green':r.dueDay<=currentDay?' amber':'')}>{state}</span>
   {r.confidentMiss&&<span className="badge eb-sure">Muy seguro</span>}{startOne&&(activeReason||r.lastReason)&&<span className="badge">{reasonLabel(activeReason||r.lastReason)}</span>}{startOne&&<button type="button" onClick={()=>startOne(r.id)}>Volver a intentar</button>}</div></li>;
}
