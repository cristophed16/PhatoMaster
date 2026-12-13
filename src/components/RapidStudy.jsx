import StudySignals from './StudySignals.jsx';
import ChoiceScratch,{useChoiceScratch} from './ChoiceScratch.jsx';
import ClinicalMedia from './ClinicalMedia.jsx';
import {clinicalMedia,visualPrompt} from '../core/clinicalMedia.js';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,Check,Clock,Pause,Timer} from 'lucide-react';
import {caseTitle} from '../core/caseTitle.js';
import {getStudyContent} from '../core/studyContent.js';
import {clockText,finishRapid,moveRapid,pickRapid,rapidElapsed,resumeRapid} from '../core/rapid.js';
import {ENAM_SIMULATION,isEnamMini} from '../core/studyModes.js';
import './rapid.css';

export default function RapidStudy({data,session,setSession,commit,onFinish,exit,notify,onStudyFlag}){
 const [time,setTime]=useState(Date.now()),[saving,setSaving]=useState(false),[failedImages,setFailedImages]=useState({});
 const lock=useRef(false),heading=useRef(null),lastQuestion=useRef(session.index);
 const q=data.questions.find(q=>q.id===session.queue[session.index]);
 const scratch=useChoiceScratch(q?.id);
 const current=session.picks[q?.id],originalPrompt=q?getStudyContent(q,false).prompt:'';
 const previous=q?(data.attempts||[]).filter(a=>a.questionId===q.id).length:0;
 const before=failedImages[q?.id]?null:clinicalMedia(q,'before',previous);
 const prompt=visualPrompt(q,originalPrompt,before);
 const simulation=session.scope===ENAM_SIMULATION,mini=isEnamMini(session),examPreview=simulation||mini;
 const modeLabel=simulation?(session.retry?'Repetición del simulacro':'Simulacro ENAM'):mini?'Miniensayo ENAM':'Repaso rápido';
 const title=useMemo(()=>examPreview?'':caseTitle(q,prompt),[q,prompt,examPreview]);
 const showTitle=session.showClinicalTitle!==false,visibleTitle=showTitle?title:'';
 const hasPick=Number.isInteger(current),total=session.queue.length,answered=Object.keys(session.picks).length,live=session.runningSince!=null;
 useEffect(()=>{
  if(!live)return;
  const id=setInterval(()=>setTime(Date.now()),500);return()=>clearInterval(id);
 },[live]);
 useEffect(()=>{
  if(session.index===lastQuestion.current)return;
  lastQuestion.current=session.index;
  heading.current?.focus({preventScroll:true});
  window.scrollTo(0,0);
 },[session.index]);
 async function finish(s){
  if(lock.current)return;
  lock.current=true;setSaving(true);
  try{
   const result=await finishRapid(data,s);
   if(!result.already)await commit(result.data);
   onFinish(result.run.id);
  }catch(e){notify(e.message);}
  finally{lock.current=false;setSaving(false);}
 }
 function choose(index){
  if(saving||lock.current||!q||!live||scratch.isCrossed(index))return;
  const next=pickRapid(session,index);
  if(next===session)return;
  setSession(next);
  if(next.pendingResults)void finish(next);
 }
 const elapsed=clockText(rapidElapsed(session,time));
 return <div className="study rapid-study">
  <div className="rapid-top">
   <button type="button" className="plain" onClick={exit} disabled={saving}><Pause size={18}/>Pausar y salir</button>
   {!live&&!session.pendingResults&&<button type="button" onClick={()=>setSession(s=>resumeRapid(s))}><Timer size={17}/>Reanudar</button>}
   <span className="rapid-clock" role="timer" aria-label="Tiempo activo"><Clock size={18} aria-hidden="true"/>{elapsed}</span>
  </div>
  <div className="rapid-progress-text"><span>{modeLabel}</span><span>{answered} de {total} marcadas</span></div>
  <div className="progress" role="progressbar" aria-label="Preguntas marcadas" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered}><span style={{width:`${answered/total*100}%`}}/></div>
  {session.pendingResults?<section className="panel rapid-complete">
   <Check aria-hidden="true"/><h1>Todas las preguntas marcadas</h1>
   <p>{saving?'Guardando tus respuestas y contando los aciertos…':'Guarda el intento para consultar la corrección.'}</p>
   {!saving&&<button type="button" className="primary" onClick={()=>void finish(session)}>Guardar y ver resultados</button>}
  </section>:!q?<section className="panel"><h1>Pregunta no disponible</h1><p>No se cambió tu historial.</p><button onClick={exit}>Volver al inicio</button></section>:<article className="panel question">
   <div className="rapid-question-heading"><span className="eyebrow">{examPreview?modeLabel:q.chapterTitle}</span><div className="pm-study-signals"><span className="badge">Pregunta {session.index+1} de {total}</span><StudySignals question={q} flags={data.settings?.studyFlags} onChange={onStudyFlag} copyPrompt={prompt}/></div></div>
   {visibleTitle&&<h1 ref={heading} tabIndex={-1} className="rapid-question-title case-clue-title">{visibleTitle}</h1>}
   {title&&<button type="button" className="plain rapid-clue-toggle" aria-pressed={showTitle} onClick={()=>setSession(s=>({...s,showClinicalTitle:!showTitle}))}>Pistas en el título: {showTitle?'sí':'no'}</button>}
   <p ref={visibleTitle?undefined:heading} tabIndex={visibleTitle?undefined:-1} className="case">{prompt}</p>
   <ClinicalMedia figure={before} phase="before" description={originalPrompt} onError={()=>setFailedImages(prev=>({...prev,[q.id]:true}))}/>
   {q.images.map((src,i)=><figure key={i}><a href={src} target="_blank" rel="noreferrer" aria-label="Ampliar imagen del caso"><img src={src} alt={`Figura ${i+1} de la pregunta`}/></a></figure>)}
   <div className="options">
   {q.options.map((o,i)=>{
    const letter=String.fromCharCode(65+i),crossed=scratch.isCrossed(i),picked=i===current;
    return <ChoiceScratch key={i} letter={letter} crossed={crossed} onToggle={()=>scratch.toggle(i)} disabled={!live||saving||picked}>
     <button type="button" className={`option rapid-option${picked?' picked':''}`} disabled={!live||saving||crossed} onClick={()=>choose(i)} aria-pressed={picked}><b>{letter}</b><span className="pm-scratch-text">{o}</span></button>
    </ChoiceScratch>;
   })}
   </div>
   <div className="rapid-controls">
    <button type="button" disabled={session.index===0||!live} onClick={()=>setSession(s=>moveRapid(s,s.index-1))}><ArrowLeft size={17}/>Anterior</button>
    <button type="button" disabled={!hasPick||session.index>=total-1||!live} onClick={()=>setSession(s=>moveRapid(s,s.index+1))}>Siguiente</button>
   </div>
  </article>}
 </div>;
}
