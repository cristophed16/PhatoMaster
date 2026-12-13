import {usesEnamCommentKey} from '../core/enamCommentKeys.js';
import QuestionTabs from './QuestionTabs.jsx';
import StudySignals from './StudySignals.jsx';
import {sessionGardenRewards} from '../core/sessionGardenRewards.js';
import SessionGardenRewards from './SessionGardenRewards.jsx';
import {studyAnswer} from '../core/studyAnswer.js';
import ErrorReasonPicker from './ErrorReasonPicker.jsx';
import ClinicalMedia from './ClinicalMedia.jsx';
import {clinicalMedia} from '../core/clinicalMedia.js';
import React,{useMemo,useState} from 'react';
import {ArrowLeft,Check,Clock,RotateCcw,Target,Timer,X} from 'lucide-react';
import {briefRapidReason,clockText,previousRapid,rapidHistory,rapidRetryQueue,rapidScore} from '../core/rapid.js';
import {slowRapidCorrect} from '../core/rapidTiming.js';
import QuestionComment from './QuestionComment.jsx';
import {isEnam} from '../core/enam.js';
import {getStudyContent} from '../core/studyContent.js';
import OptionFeedback from './OptionFeedback.jsx';
import CaseReasoning from './CaseReasoning.jsx';
import {getCaseReasoning} from '../core/caseReasoning.js';
import {ENAM_SIMULATION,isEnamMini,summarizeEnamSimulation} from '../core/studyModes.js';
import './rapid.css';

const dateLabel=iso=>new Date(iso).toLocaleString('es-PE',{dateStyle:'medium',timeStyle:'short'});
const letter=x=>String.fromCharCode(65+x);
const filters=[['all','Todas'],['wrong','Desaciertos'],['right','Aciertos']];
export default function RapidResults({data,resultId,openResult,start,retry,reviewWeakest,onSaveExit,onErrorReason,onGarden,onStudyFlag}){
 const runs=rapidHistory(data.rapidRuns),run=runs.find(r=>r.id===resultId);
 if(run)return <Review key={run.id} data={data} run={run} runs={runs} back={()=>openResult(null)} start={()=>start(run.scope)} retry={retry?()=>retry(run):undefined} reviewWeakest={reviewWeakest} onGarden={onGarden} onErrorReason={onErrorReason} onStudyFlag={onStudyFlag} onSaveExit={onSaveExit?()=>onSaveExit(run.id):undefined}/>;
 return <section className="rapid-results">
  <div className="page-heading"><h1>Repaso rápido</h1><button type="button" className="primary" onClick={()=>start('all')}><Timer size={18}/>Iniciar repaso rápido</button></div>
  <div className="panel"><h2>Resultados guardados</h2>
   {!runs.length?<p>Sin resultados todavía.</p>:<ul className="rapid-run-list">{runs.map(r=><li key={r.id}><button type="button" onClick={()=>openResult(r.id)}><span><strong>{r.scopeLabel}{r.retry?` · Repetición ${r.retry.round}`:''}</strong><small>{dateLabel(r.at)} · {r.answers.length} preguntas</small></span><span><b>{rapidScore(r)}%</b><small>{clockText(r.elapsedMs)}</small></span></button></li>)}</ul>}
  </div>
 </section>;
}
function Review({data,run,runs,back,start,retry,reviewWeakest,onSaveExit,onErrorReason,onGarden,onStudyFlag}){
 const [filter,setFilter]=useState('all'),[open,setOpen]=useState({});
 const [leaving,setLeaving]=useState(false),[exitError,setExitError]=useState('');
 async function saveAndExit(){
  if(leaving||!onSaveExit)return;setLeaving(true);setExitError('');
  try{await onSaveExit();}
  catch(error){setExitError(error.message||'No se pudo verificar el guardado.');}
  finally{setLeaving(false);}
 }
 const roundAttempts=useMemo(()=>new Map(data.attempts.filter(a=>a.rapidRunId===run.id).map(a=>[a.questionId,a])),[data.attempts,run.id]);
 const byId=useMemo(()=>new Map(data.questions.map(q=>[q.id,q])),[data.questions]);
 const priorById=useMemo(()=>{
  const count=new Map(),end=Date.parse(run.at);
  for(const a of data.attempts){
   if(a.rapidRunId===run.id||Date.parse(a.at)>=end)continue;
   const n=count.get(a.questionId)||[0,0];
   n[0]+=a.correct?1:0;n[1]++;
   count.set(a.questionId,n);
  }
  return count;
 },[data.attempts,run.id,run.at]);
 const prior=previousRapid(run,runs),right=run.answers.filter(a=>a.correct).length,wrong=run.answers.length-right,pct=rapidScore(run),priorPct=rapidScore(prior);
 const {queue,missing}=rapidRetryQueue(run,data.questions),omitted=run.retry?.omitted||0;
 const simulation=run.scope===ENAM_SIMULATION,mini=isEnamMini(run);
 const breakdown=useMemo(()=>summarizeEnamSimulation(run,data.questions),[run,data.questions]);
 const weakest=breakdown.weakest;
 const rewards=useMemo(()=>sessionGardenRewards(data,{runId:run.id}),[data,run.id]);
 const delta=priorPct===null?null:pct-priorPct;
 const slow=useMemo(()=>slowRapidCorrect(run,data.attempts),[run,data.attempts]);
 const activeFilter=filter==='slow'&&!slow.matches.size?'all':filter;
 const availableFilters=slow.matches.size?[...filters,['slow','Aciertos lentos']]:filters;
 const shown=run.answers.map((a,i)=>({a,i})).filter(({a})=>activeFilter==='all'||(activeFilter==='right'&&a.correct)||(activeFilter==='wrong'&&!a.correct)||(activeFilter==='slow'&&slow.matches.has(a.questionId)));
 if(activeFilter==='slow')shown.sort((x,y)=>slow.matches.get(y.a.questionId)-slow.matches.get(x.a.questionId));
 return <section className="rapid-results">
  <button type="button" className="plain" onClick={back}><ArrowLeft size={20} aria-hidden="true"/><span className="pm-sr-only">Historial de repasos</span></button>
  <div className="page-heading"><span className="eyebrow">{run.retry?`REPETICIÓN ${run.retry.round} COMPLETADA`:'SESIÓN COMPLETADA'}</span><h1>{simulation?'Resultado del simulacro ENAM':mini?'Resultado del miniensayo ENAM':'Resultado del repaso rápido'}</h1><p>{run.scopeLabel} · {dateLabel(run.at)}</p></div>
  <section className="panel rapid-summary">
   <div className="rapid-score"><Target size={23} aria-hidden="true"/><strong>{pct}%</strong><span>de aciertos</span></div>
   <div className="rapid-totals"><span><Check aria-hidden="true"/> <b>{right}</b> {right===1?'acierto':'aciertos'}</span><span><X aria-hidden="true"/> <b>{wrong}</b> {wrong===1?'desacierto':'desaciertos'}</span><span><Clock aria-hidden="true"/> <b>{clockText(run.elapsedMs)}</b> tiempo activo</span></div>
   {!run.retry&&prior&&<p className="small muted">Anterior (mismo tema y tamaño): {priorPct}% · {clockText(prior.elapsedMs)} · {delta>0?'+':''}{delta} pp</p>}
   {wrong===0&&<p className="notice"><strong>{omitted?'Sin desaciertos en las preguntas disponibles.':run.retry?'¡Sin desaciertos pendientes!':'¡Todas tus respuestas fueron correctas!'}</strong>{omitted>0&&' Algunas preguntas de rondas anteriores no estaban disponibles.'}</p>}
   {missing>0&&<p className="small muted">{missing===1?'Un desacierto no se puede repetir porque la pregunta ya no está disponible.':`${missing} desaciertos no se pueden repetir porque las preguntas ya no están disponibles.`}</p>}
   {queue.length>0&&retry&&<button type="button" className="primary" onClick={retry}><RotateCcw size={18}/>Repetir solo desaciertos ({queue.length})</button>}
   <button type="button" onClick={start}>{simulation?'Otro simulacro ENAM':'Otro repaso de este tema'}</button>
  </section>
  <SessionGardenRewards report={rewards} onGarden={onGarden}/>
  {simulation&&!run.retry&&breakdown.sections.length>0&&<section className="panel enam-sim-breakdown" aria-labelledby="enam-sim-breakdown">
   <h2 id="enam-sim-breakdown">Resultados por especialidad</h2>
   {weakest&&<p>Donde más puntos perdiste: <strong>{weakest.title}</strong> ({weakest.misses} {weakest.misses===1?'desacierto':'desaciertos'}).</p>}
   <ul>{breakdown.sections.map(section=><li key={section.chapter}>
    <span><strong>{section.title}</strong><small>{section.correct} de {section.total} {section.total===1?'correcta':'correctas'}</small></span>
    <meter min={0} max={section.total} value={section.correct} aria-label={section.title}/>
   </li>)}</ul>
   {breakdown.missing>0&&<p className="small muted">No se pudo clasificar {breakdown.missing===1?'1 pregunta':breakdown.missing+' preguntas'} que ya no están disponibles. El puntaje total no cambia.</p>}
   {weakest&&reviewWeakest&&<button type="button" className="primary" onClick={()=>reviewWeakest(weakest)}><RotateCcw size={17}/>Repasar errores de {weakest.title}</button>}
  </section>}
  <div className="rapid-result-filters" role="group" aria-label="Filtrar resultados">{availableFilters.map(([id,label])=><button type="button" key={id} aria-pressed={id===activeFilter} onClick={()=>setFilter(id)}>{label} ({id==='right'?right:id==='wrong'?wrong:id==='slow'?slow.matches.size:run.answers.length})</button>)}</div>
  {activeFilter==='slow'&&<p className="small muted">Desde {clockText(slow.cutoff*1000)} de tiempo activo por pregunta.</p>}
  {!shown.length&&<p className="panel">No hay preguntas en este filtro.</p>}
  <ol className="rapid-answer-list">{shown.map(({a,i})=>{
   const q=byId.get(a.questionId),history=priorById.get(a.questionId),expanded=!!open[a.questionId];
   const corrected=usesEnamCommentKey(q),key=corrected?studyAnswer(q):a.key;
   const priorKey=corrected&&key!==a.key;
   const currentOptions=q&&(corrected||q.answer===a.key||studyAnswer(q)===a.key),notes=currentOptions?getStudyContent(q,false).notes:null;
   const showsOptions=currentOptions&&(isEnam(q)||notes.some(Boolean));
   const preview=!priorKey&&a.correct&&Number.isInteger(a.selected)&&a.selectedText?.trim();
   const showPreview=preview&&(!expanded||!showsOptions);
   const caution=!corrected&&currentOptions&&q.provenance?.keyAssessment;
   const brief=showPreview&&currentOptions?briefRapidReason(
    (caution?.bankAnswer===a.key&&caution.summary)||notes[key]||getCaseReasoning(q).why
   ):'';

   return <li className="panel" key={a.questionId}>
    <details open={expanded} onToggle={e=>{const value=e.currentTarget.open;if(value!==expanded)setOpen(o=>({...o,[a.questionId]:value}));}}>
     <summary><span className={priorKey?'badge':a.correct?'badge green':'badge red'}>{priorKey?'Intento guardado':a.correct?'Acierto':'Desacierto'}</span>{activeFilter==='slow'&&<span className="rapid-answer-duration"><Clock size={14} aria-hidden="true"/><time aria-label="Tiempo activo" dateTime={'PT'+Math.floor(slow.matches.get(a.questionId))+'S'}>{clockText(slow.matches.get(a.questionId)*1000)}</time></span>}<strong>{i+1}. {q?.prompt||'Pregunta no disponible'}</strong>
      {showPreview&&<span className="rapid-correct-preview"><Check size={16} aria-hidden="true"/><span>{letter(a.selected)}. {a.selectedText}</span></span>}
      {brief&&<span className="rapid-correct-reason">{brief}</span>}
     </summary>
     {expanded&&<div className="rapid-answer-detail">
      <div className="rapid-review-tools">
       {!a.correct&&<ErrorReasonPicker attempt={roundAttempts.get(a.questionId)} onChange={onErrorReason}/>}
       {q&&<StudySignals question={q} flags={data.settings?.studyFlags} onChange={onStudyFlag} showSources/>}
      </div>
      {!showsOptions&&!preview&&<><p><strong>Tu respuesta:</strong> {letter(a.selected)}. {a.selectedText}</p><p><strong>Clave del banco:</strong> {letter(a.key)}. {a.keyText}</p></>}
      {history&&<p className="small muted">{`${history[0]} de ${history[1]} ${history[1]===1?'intento previo fue correcto':'intentos previos fueron correctos'} en esta pregunta.`}</p>}
      {q&&<QuestionTabs question={q} context="rapid-review" flags={data.settings?.studyFlags} onStudyFlag={onStudyFlag} surface={false}><ClinicalMedia figure={clinicalMedia(q,'after',history?.[1]||0)} phase="after"/>{currentOptions&&<CaseReasoning question={q} answerKey={key} notes={notes} selected={a.selected}/>}<QuestionComment question={q} compact/>
       {showsOptions&&<OptionFeedback question={q} gradedKey={key} notes={notes} selected={a.selected} isEnam={isEnam(q)}/>}</QuestionTabs>}
     </div>}
    </details>
   </li>;
  })}</ol>
  {onSaveExit&&<footer className="rapid-save-footer">
   {exitError&&<p role="alert">{exitError}</p>}
   <button type="button" className="primary" disabled={leaving} onClick={saveAndExit}><Check size={18} aria-hidden="true"/>{leaving?'Confirmando guardado…':'Guardar y salir'}</button>
  </footer>}
 </section>;
}
