import {usesEnamCommentKey} from '../core/enamCommentKeys.js';
import QuestionTabs from './QuestionTabs.jsx';
import StudySignals from './StudySignals.jsx';
import RecallRatings from './RecallRatings.jsx';
import {stampGardenGrowth} from '../core/gardenCare.js';
import {recordedStudyAnswer,studyAnswer} from '../core/studyAnswer.js';
import ErrorReasonPicker from './ErrorReasonPicker.jsx';
import ChoiceScratch,{useChoiceScratch} from './ChoiceScratch.jsx';
import ClinicalMedia from './ClinicalMedia.jsx';
import {clinicalMedia,visualPrompt} from '../core/clinicalMedia.js';
import {caseTitle} from '../core/caseTitle.js';
import OptionFeedback from './OptionFeedback.jsx';
import CaseHighlighter from './CaseHighlighter.jsx';
import CaseReasoning from './CaseReasoning.jsx';
import {isEnam} from '../core/enam.js';
import {isCrimed} from '../core/crimed.js';
import QuestionComment from './QuestionComment.jsx';
import React,{useState,useEffect,useMemo,useRef} from 'react';
import {ArrowLeft,Eye,Check,AlertCircle,RotateCcw,ShieldCheck} from 'lucide-react';
import {schedule,permittedRating,retrievability,ENGINE} from '../core/scheduler.js';
import {getStudyContent,requiresChoice} from '../core/studyContent.js';
import {errorReviewDayLabel} from '../core/errorBank.js';
import {studyStreak} from '../core/studyStreak.js';
import StudyStreak from './StudyStreak.jsx';
export const dateLabel=d=>new Date(d).toLocaleString('es-PE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
export default function Study({data,session,setSession,commit,exit,onFinish,notify,errorRecord,errorToday,onErrorReason,onStudyFlag,topAction=null}){
 const [busy,setBusy]=useState(false),[intervals,setIntervals]=useState({}),[failedImage,setFailedImage]=useState(null);const seconds=useRef(session.seconds||0),lock=useRef(false);const q=data.questions.find(q=>q.id===session.queue[session.index]);const saved=data.attempts.find(a=>a.id===session.attemptId),recordedKey=recordedStudyAnswer(q,saved),answerKey=usesEnamCommentKey(q)?studyAnswer(q):recordedKey,correct=answerKey===session.selected,feedback=!!saved||session.stage==='feedback';
 useEffect(()=>{seconds.current=session.seconds||0;const t=setInterval(()=>{if(document.visibilityState==='visible')seconds.current++;},1000);return()=>clearInterval(t);},[session.attemptId]);
 useEffect(()=>{if(!q)return;setIntervals({});let stopped=false;(async()=>{const out={};for(const r of[1,2,3,4])out[r]=(await schedule(data.cards[q.id],q.id,r,data.settings.retention)).card.dueAt;if(!stopped)setIntervals(out);})().catch(e=>notify(e.message));return()=>{stopped=true;};},[q?.id,session.attemptId,data.revision]);
 const feedbackBox=useRef(null);
 const streak=useMemo(()=>studyStreak(session.completedAttemptIds,data.attempts,saved?.id),[session.completedAttemptIds,data.attempts,saved?.id]);
 useEffect(()=>{if(feedback&&feedbackBox.current){feedbackBox.current.focus({preventScroll:true});if(!correct)feedbackBox.current.scrollIntoView({block:'start'});}},[feedback,correct,session.attemptId]);
 const scratch=useChoiceScratch(session.attemptId);
 const choice=session.mode==='exam'||requiresChoice(q);
 const stage=choice&&session.stage==='write'?'options':session.stage;
 async function mark(index){
  if(lock.current||feedback||scratch.isCrossed(index))return;
  update({selected:index,stage:'feedback'});
  if(choice)await grade(index===answerKey?3:1,index);
 }
 const update=patch=>setSession(s=>({...s,...patch,seconds:seconds.current}));
 async function grade(r,index=session.selected){if(lock.current||saved)return;lock.current=true;setBusy(true);try{const correct=index===answerKey;const rating=permittedRating(correct,choice?null:session.written,choice?"exam":session.mode,r),now=new Date(),result=await schedule(data.cards[q.id],q.id,rating,data.settings.retention,now);const attempt={id:session.attemptId,questionId:q.id,at:now.toISOString(),mode:choice?"exam":session.mode,answerText:session.answerText||'',reasoning:session.reasoning||'',confidence:session.confidence,selected:index,correct,answerKey,written:choice?null:session.written,rating,seconds:seconds.current,firstSeen:!data.attempts.some(a=>a.questionId===q.id),predictedRetrievabilityBefore:await retrievability(data.cards[q.id],now,data.settings.retention),engine:ENGINE,retention:data.settings.retention,revlog:result.revlog,...(session.errorCoinRound?{errorCoinRound:session.errorCoinRound}:{}),...(session.gardenWater?{gardenWater:{...session.gardenWater,index:session.index}}:{})};await commit({...data,cards:{...data.cards,[q.id]:result.card},attempts:[...data.attempts,...stampGardenGrowth(data,[attempt])]});update({stage:'feedback'});}catch(e){notify(e.message);}finally{lock.current=false;setBusy(false);}}
 function next(){
  const tally=session.confusionDrill?(session.confusionCorrect||0)+(saved?.correct?1:0):null;
  const completedAttemptIds=[...new Set([...(session.completedAttemptIds||[]),...(saved?.id?[saved.id]:[])])];
  if(session.index+1===session.queue.length){
   if(onFinish){onFinish(completedAttemptIds);return;}
   setSession(null);exit();
   notify(tally!=null?`Reto completado · ${tally}/${session.queue.length} aciertos.`:'Sesión completada. Puedes descansar; tu progreso está guardado.');
  }else{
   setSession({...session,completedAttemptIds,...(tally!=null?{confusionCorrect:tally}:{}),index:session.index+1,stage:session.mode==='exam'?'options':'write',answerText:'',reasoning:'',confidence:null,selected:null,written:null,caseHighlights:null,highlightActive:false,attemptId:crypto.randomUUID(),seconds:0});
   window.scrollTo(0,0);
  }
 }
 const {prompt:originalPrompt,notes}=q?getStudyContent(q,stage==="write"&&!feedback):{};
 const previous=q?data.attempts.filter(a=>a.questionId===q.id&&a.id!==session.attemptId).length:0;
 const before=feedback||failedImage===session.attemptId?null:clinicalMedia(q,'before',previous);
 const prompt=visualPrompt(q,originalPrompt,before);
 const title=useMemo(()=>session.confusionDrill&&!feedback?'':caseTitle(q,prompt),[q,prompt,session.confusionDrill,feedback]);
 if(!q)return <section className="panel"><h2>Esta sesión ya no está disponible</h2><button onClick={exit}>Volver al inicio</button></section>;
 const enam=isEnam(q),crimed=isCrimed(q);

 return <div className="study"><div className="row study-top"><button className="plain" onClick={exit}><ArrowLeft size={18}/>Pausar sesión</button>{topAction}<span>{session.markedReview?'Preguntas marcadas':session.gardenWater?.kind==='bloom'?`Maduración · meta: ${Math.ceil(3*session.gardenWater.size/5)} aciertos`:session.gardenWater?'Riego · meta: 3 aciertos':session.gardenStudy?'Jardín del progreso':session.confusionDrill?'Reto de distinción':session.clinicalRevenge?'Revancha clínica':session.errorReview?'Banco de errores':session.mode==='exam'?'Solo marcar claves':session.mode==='errors'?'Revancha de errores':'Práctica mixta'} · {session.index+1} de {session.queue.length}</span></div><div className="progress"><span style={{width:session.index/session.queue.length*100+'%'}}/></div><div className="page-heading"><div className="study-eyebrow"><span className="eyebrow">{crimed?'CRIMED':'CAPÍTULO '+q.chapter} · PREGUNTA {q.number||session.index+1}</span><StudyStreak streak={streak}/></div><h1 className="case-clue-title">{title||q.chapterTitle}</h1>{title&&<p className="muted">{q.chapterTitle}</p>}</div>{!choice&&<div className="steps"><span className={stage==='write'?'active':''}>1. Recupera</span><span className={stage==='options'?'active':''}>2. Decide</span><span className={feedback?'active':''}>3. Comprende y programa</span></div>}<article className="panel question">{q.provenance?.label&&<div className="pm-question-meta">{q.provenance?.label&&<span className="badge">{q.provenance.label}</span>}<StudySignals question={q} flags={data.settings?.studyFlags} onChange={onStudyFlag} showSources={feedback}/></div>}{session.confusionDrill&&!feedback?<p className="case">{prompt}</p>:<CaseHighlighter key={session.attemptId} prompt={prompt} question={q} locked={feedback} active={!!session.highlightActive} onActive={highlightActive=>update({highlightActive})}/>}<ClinicalMedia figure={before} phase="before" description={originalPrompt} onError={()=>setFailedImage(session.attemptId)}/>{q.images.map((src,i)=><figure key={i}><a href={src} target="_blank" rel="noreferrer" aria-label="Ampliar imagen del caso"><img src={src} alt={`Imagen del caso ${q.number}, figura ${i+1}`}/></a><figcaption>Imagen conservada del archivo aportado · Toca para ampliar</figcaption></figure>)}


 {stage==='write'&&!feedback&&<><hr/><h2>Antes de ver las alternativas…</h2><p className="muted">Recupera la idea y conecta los hallazgos con un mecanismo.</p><label>Tu respuesta<textarea rows={2} value={session.answerText} onChange={e=>update({answerText:e.target.value})} placeholder="Escribe el nombre, mecanismo o hallazgo solicitado."/></label><label>Tu razonamiento<textarea rows={3} value={session.reasoning} onChange={e=>update({reasoning:e.target.value})} placeholder="Lo pienso porque… ¿Qué dato lo apoya y qué mecanismo lo explica?"/></label><button className="text-button" onClick={()=>update({answerText:'No lo sé',reasoning:'No pude recuperar el mecanismo.'})}>No lo sé todavía</button></>}
 {!feedback&&!choice&&stage==='write'&&<fieldset className="confidence"><legend>¿Qué probabilidad das a que tu respuesta sea correcta?</legend><div>{[20,40,60,80,100].map(n=><button key={n} aria-pressed={session.confidence===n} className={session.confidence===n?'selected':''} onClick={()=>update({confidence:n})}>{n}%</button>)}</div><p className="row small muted"><span>Poca seguridad</span><span>Mucha seguridad</span></p></fieldset>}
 {stage==='write'&&!feedback&&<div className="row study-action"><span className="muted small"><Eye size={15}/> Las alternativas siguen ocultas</span><button className="primary" disabled={!session.answerText.trim()||!session.reasoning.trim()||session.confidence===null} onClick={()=>update({stage:'options'})}>Revelar alternativas</button></div>}
 {(stage!=='write'||feedback)&&<><hr/>{!choice&&<details className="recall"><summary>Tu recuperación inicial · Confianza {session.confidence}%</summary><p>{session.answerText}</p><p className="muted">{session.reasoning}</p></details>}<div className="options" ref={feedback&&correct?feedbackBox:null} tabIndex={feedback&&correct?-1:undefined}>{q.options.map((o,i)=>{
 const letter=String.fromCharCode(65+i),crossed=!feedback&&scratch.isCrossed(i),locked=busy||(!choice&&session.confidence===null);
 return <ChoiceScratch key={i} letter={letter} crossed={crossed} onToggle={feedback?undefined:()=>scratch.toggle(i)} disabled={locked}>
 <button type="button" disabled={locked||feedback||crossed} className={`option ${feedback&&i===answerKey?'correct':''} ${feedback&&i===session.selected&&i!==answerKey?'wrong':''}`} onClick={()=>mark(i)}><b>{letter}</b><span className="pm-scratch-text">{o}</span>{feedback&&i===answerKey&&<Check size={19}/>}</button>
 </ChoiceScratch>;
 })}</div></>}
 </article>{feedback&&<>{correct?<><p className="pm-sr-only" role="status">Respuesta correcta.</p>{session.confidence!=null&&session.confidence<=40&&<span className="badge">Acierto inseguro · posible azar, no demostrado</span>}</>:<div tabIndex={-1} ref={feedbackBox} className="feedback error"><h2><AlertCircle/>{enam&&answerKey===q.answer?'No coincide con la clave ENAM':'Respuesta incorrecta'}</h2><p>{`${enam&&q.answer===answerKey?'La clave ENAM es':'La respuesta correcta es'} ${String.fromCharCode(65+answerKey)}: ${q.options[answerKey]}.`}</p>{session.confidence>=80&&<span className="badge">Error con alta confianza en la selección final</span>}</div>}<ErrorReasonPicker key={session.attemptId} attempt={saved} onChange={onErrorReason}/><QuestionTabs key={q.id} question={q} flags={data.settings?.studyFlags} onStudyFlag={onStudyFlag} surface={false}><ClinicalMedia figure={clinicalMedia(q,'after',previous)} phase="after"/><CaseReasoning question={q} answerKey={answerKey} notes={notes} selected={session.selected}/><OptionFeedback question={q} gradedKey={answerKey} notes={notes} selected={session.selected} isEnam={enam}/><QuestionComment question={q}/></QuestionTabs><section className="panel"><h2><RotateCcw size={20}/>Programa tu siguiente repaso</h2>{saved?<><div className="save-confirm"><ShieldCheck/><div><strong>Progreso guardado</strong><p>{errorRecord?'Repaso general (FSRS)':'Próximo repaso'}: {dateLabel(data.cards[q.id].dueAt)}</p>{errorRecord&&<p>Mi banco de errores: {errorRecord.dueDay?errorRecord.dueDay<=errorToday?'repaso programado disponible':'siguiente repaso desde el '+errorReviewDayLabel(errorRecord.dueDay,{day:'numeric',month:'long'}):'ciclo completado'}{errorRecord.lastMissDay===errorToday&&!errorRecord.todayRetried?' · puedes corregirlo hoy':''}.</p>}{saved.correct===false&&<p>Disponible en el banco de errores.</p>}</div></div><button className="primary" onClick={next}>{session.index+1===session.queue.length?'Terminar sesión':'Siguiente caso'}</button></>:choice?<button disabled={busy} onClick={()=>grade(correct?3:1)}>{busy?"Guardando…":"Guardar este intento"}</button>:<>{!choice&&<><p>¿Tu respuesta escrita inicial era correcta antes de ver las alternativas?</p><div className="segmented">{[['yes','Sí, la recuperé'],['partial','Parcialmente'],['no','No la recuperé']].map(([v,t])=><button key={v} className={session.written===v?'selected':''} onClick={()=>update({written:v})}>{t}</button>)}</div><p className="small muted">Autoevaluación explícita. La aplicación no califica automáticamente tu razonamiento.</p></>}<RecallRatings canRate={r=>!busy&&Boolean(session.written)&&permittedRating(correct,session.written,session.mode,r)===r} onRate={grade} intervals={intervals} formatDate={dateLabel}/><p className="small muted">Si fallaste o no recordaste antes de ver opciones, corresponde «Otra vez». Una recuperación parcial limita la valoración a «Difícil».</p></>}</section></>}
 </div>;
}
