import {gardenProtectedQuestions,isGardenStudy,refreshGardenSession} from '../core/gardenReviewTiming.js';
import {usesEnamCommentKey} from '../core/enamCommentKeys.js';
import QuestionTabs from './QuestionTabs.jsx';
import StudySignals from './StudySignals.jsx';
import GardenRetryReasoning from './GardenRetryReasoning.jsx';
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
import {ArrowLeft,Eye,Check,RotateCcw,ShieldCheck} from 'lucide-react';
import {schedule,permittedRating,retrievability,ENGINE,answeredQuestionIds} from '../core/scheduler.js';
import {getStudyContent,requiresChoice} from '../core/studyContent.js';
import {errorReviewDayLabel} from '../core/errorBank.js';
import {studyStreak} from '../core/studyStreak.js';
import StudyStreak from './StudyStreak.jsx';
import {advanceGardenReevaluation,beginLibraryReevaluation,isLibraryLearningSession,optionOrderForReevaluation,recordInitialChoice,recordReevaluationChoice,recordRetrospectiveConfidence,requiresVisibleAlternativesForRecall,revealReevaluationOptions} from '../core/libraryLearning.js';
import './library-learning.css';
export const dateLabel=d=>new Date(d).toLocaleString('es-PE',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
export default function Study(props){
 const {data,session,setSession,onFinish,exit,notify}=props;
 const [finishing,setFinishing]=useState(false),closing=useRef(false);
 const garden=isGardenStudy(session);
 const protectedUntil=useMemo(()=>{
  if(!garden)return new Map();
  const holds=gardenProtectedQuestions(data);
  if(session.learning?.phase!=='reevaluation'&&session.gardenFreshIds?.length){
   const answered=answeredQuestionIds(data);
   for(const id of session.gardenFreshIds)if(answered.has(id))holds.set(id,Infinity);
  }
  return holds;
 },[garden,session.learning?.phase,session.gardenFreshIds,data.attempts,data.rapidRuns,data.cards]);
 const adjusted=refreshGardenSession(session,protectedUntil,data.attempts);
 useEffect(()=>{
  if(!adjusted.done&&adjusted.session!==session)setSession(current=>current===session?adjusted.session:current);
 },[session,adjusted.session,adjusted.done,setSession]);
 if(adjusted.done)return <section className="panel">
  <h1>Ya no quedan preguntas para este repaso</h1>
  <p>Las respuestas que ya guardaste se conservan.</p>
  <button type="button" className="primary" disabled={finishing} onClick={async()=>{
   if(closing.current)return;
   closing.current=true;setFinishing(true);
   try{
    if(onFinish)await onFinish(session.completedAttemptIds||[],{learning:session.learning?{...session.learning,phase:'complete'}:undefined});
    else{setSession(null);exit();}
   }catch(e){notify(e.message||'No se pudo terminar la sesión.');}
   finally{closing.current=false;setFinishing(false);}
  }}>Terminar sesión</button>
 </section>;
 if(adjusted.session!==session)return <p className="small muted" role="status">Preparando tu repaso…</p>;
 return <StudySession {...props}/>;
}
function StudySession({data,session,setSession,commit,exit,onFinish,notify,errorRecord,errorToday,onErrorReason,onStudyFlag,persistLibrarySession=async()=>{},commitGardenChange,onPracticeMiss,topAction=null}){
 const practice=session.atelierPractice===true,errorBankPractice=session.errorBankPractice===true,errorBankReview=Boolean(session.errorBankReview||(session.errorReview&&!session.atelier&&!session.gardenStudy&&!session.duel&&!session.simulation&&session.errorReview!=='simulation'));
 const [busy,setBusy]=useState(false),[intervals,setIntervals]=useState({}),[failedImage,setFailedImage]=useState(null);const seconds=useRef(session.seconds||0),lock=useRef(false),libraryMethod=isLibraryLearningSession(session),confidenceFlow=!practice&&(libraryMethod||Boolean(session.errorReview))&&!session.duel&&!session.simulation&&session.mode!=='duel'&&session.mode!=='simulation',reevaluation=libraryMethod&&session.learning.phase==='reevaluation',retryQueue=reevaluation?(session.gardenStudy&&session.learning.gardenRetryQueue||session.learning.errors):null,currentId=reevaluation?retryQueue[session.learning.reevaluationIndex]:session.queue[session.index],q=data.questions.find(q=>q.id===currentId);const attemptId=reevaluation?(session.reevaluationAttemptId||session.attemptId):session.learning?.initial?.[currentId]?.attemptId||session.attemptId;const saved=reevaluation?null:data.attempts.find(a=>a.id===attemptId),reevaluationAnswer=reevaluation?session.learning.reevaluation[currentId]:null,recordedKey=recordedStudyAnswer(q,saved),answerKey=usesEnamCommentKey(q)?studyAnswer(q):recordedKey,selectedIndex=reevaluation?reevaluationAnswer?.selectedIndex:session.selected,correct=reevaluation?reevaluationAnswer?.correct:answerKey===selectedIndex,feedback=reevaluation?Boolean(reevaluationAnswer):Boolean(saved)||session.stage==='feedback';
 useEffect(()=>{seconds.current=session.seconds||0;const t=setInterval(()=>{if(document.visibilityState==='visible')seconds.current++;},1000);return()=>clearInterval(t);},[session.attemptId]);
 useEffect(()=>{if(!q||reevaluation||practice){setIntervals({});return;}setIntervals({});let stopped=false;(async()=>{const out={};for(const r of[1,2,3,4])out[r]=(await schedule(data.cards[q.id],q.id,r,data.settings.retention)).card.dueAt;if(!stopped)setIntervals(out);})().catch(e=>notify(e.message));return()=>{stopped=true;};},[q?.id,attemptId,data.revision,reevaluation,practice]);
 const feedbackBox=useRef(null);
 const gardenPreviousIndex=reevaluation&&session.gardenStudy?session.learning.gardenPreviousMistake?.[currentId]:null;
 const justify=feedback&&correct&&Number.isInteger(gardenPreviousIndex)&&gardenPreviousIndex!==answerKey&&typeof q?.options[gardenPreviousIndex]==='string';
 const explanationHidden=justify&&session.learning.gardenExplanationRevealed?.[currentId]!==true;
 const streak=useMemo(()=>studyStreak(session.completedAttemptIds,data.attempts,saved?.id),[session.completedAttemptIds,data.attempts,saved?.id]);
 useEffect(()=>{if(feedback&&feedbackBox.current){feedbackBox.current.focus({preventScroll:true});if(!correct)feedbackBox.current.scrollIntoView({block:'start'});}},[feedback,correct,session.attemptId]);
 const scratch=useChoiceScratch(session.attemptId);
 const choice=libraryMethod||session.mode==='exam'||requiresChoice(q);
 const stage=choice&&session.stage==='write'?'options':session.stage;
 const initialOrder=session.gardenOptionOrders?.[q?.id];
 const optionOrder=reevaluation?(session.learning.orders[q?.id]||optionOrderForReevaluation(q,session.learning.sessionId,answerKey,initialOrder)):(initialOrder||q?.options?.map((_,i)=>i)||[]);
 const answerDisplayIndex=optionOrder.indexOf(answerKey),selectedDisplayIndex=optionOrder.indexOf(selectedIndex);
 const atelierFresh=Boolean(session.atelierFreshIds?.includes(q?.id));
 const recallHidden=(reevaluation&&!session.learning.revealed[q?.id]||atelierFresh&&!session.atelierRevealed?.[q?.id]||errorBankPractice&&!session.errorBankRevealed?.[q?.id])&&!requiresVisibleAlternativesForRecall(q);
 const questionProgress=reevaluation?session.learning.reevaluationIndex+1:session.index+1,questionTotal=reevaluation?retryQueue.length:session.queue.length;
 async function mark(index){
  if(lock.current||feedback||scratch.isCrossed(index)||recallHidden)return;
  const selected=optionOrder[index];
  if(errorBankPractice){
   lock.current=true;setBusy(true);
   setSession(current=>({...current,selected,stage:'feedback',errorBankPracticeAnswers:{...current.errorBankPracticeAnswers,[q.id]:{selected,correct:selected===answerKey}}}));
   lock.current=false;setBusy(false);return;
  }
  if(libraryMethod&&reevaluation){
   if(session.learning.reevaluation[q.id])return;
   lock.current=true;setBusy(true);
   const learning=recordReevaluationChoice(session.learning,q.id,selected,selected===answerKey),next={...session,learning,selected,stage:'feedback'};
   setSession(next);try{await persistLibrarySession(next);}catch{notify('La respuesta quedó guardada en este dispositivo. No se pudo sincronizar la sesión.');}finally{lock.current=false;setBusy(false);}
   return;
  }
  if(libraryMethod){
   const learning=recordInitialChoice(session.learning,q.id,attemptId,selected,selected===answerKey,answerKey);
   await grade(selected===answerKey?3:1,selected,learning);return;
  }
  if(practice&&selected!==answerKey&&onPracticeMiss){
   lock.current=true;setBusy(true);
   try{await onPracticeMiss(q.id);}
   catch{notify('No se pudo guardar el fallo en el Taller. Vuelve a marcar para reintentar.');return;}
   finally{lock.current=false;setBusy(false);}
  }
  update({selected,stage:'feedback'});
  if(choice&&!practice)await grade(selected===answerKey?3:1,selected);
 }
 const update=patch=>setSession(s=>({...s,...patch,seconds:seconds.current}));
 async function grade(r,index=session.selected,learningState=session.learning){
  if(practice||lock.current||saved)return;
  lock.current=true;setBusy(true);
  try{
   const answerCorrect=index===answerKey,rating=permittedRating(answerCorrect,choice?null:session.written,choice?'exam':session.mode,r),now=new Date();
   const nextSession=libraryMethod?{...session,selected:index,stage:'feedback',learning:learningState}:null;
   async function append(current){
    if(current.attempts.some(a=>a.id===attemptId))return current;
    const card=current.cards[q.id],retention=current.settings.retention,result=await schedule(card,q.id,rating,retention,now);
    const priorMiss=session.atelier&&!session.atelierFreshIds?.includes(q.id)&&current.attempts.some(a=>a.questionId===q.id&&a.correct===false);
    const attempt={id:attemptId,questionId:q.id,at:now.toISOString(),mode:choice?'exam':session.mode,answerText:session.answerText||'',reasoning:session.reasoning||'',confidence:libraryMethod?null:session.confidence,selected:index,correct:answerCorrect,answerKey,written:choice?null:session.written,rating,seconds:seconds.current,firstSeen:!current.attempts.some(a=>a.questionId===q.id),predictedRetrievabilityBefore:await retrievability(card,now,retention),engine:ENGINE,retention,revlog:result.revlog,...(priorMiss&&answerCorrect?{reevaluationResult:'recovered'}:{}),...(session.atelierFreshIds?.includes(q.id)?{atelierAnticipation:true,gardenGrowth:false,gardenReinforcement:true}:{}),...(initialOrder?{optionOrder:initialOrder}:{}),...(session.errorCoinRound?{errorCoinRound:session.errorCoinRound}:{})};
    const stamped=stampGardenGrowth(current,[attempt]).map(a=>session.atelierFreshIds?.includes(q.id)?{...a,gardenGrowth:false,gardenReinforcement:true,atelierAnticipation:true}:a);
    return {...current,cards:{...current.cards,[q.id]:result.card},attempts:[...current.attempts,...stamped]};
   }
   const persisted=session.gardenStudy&&commitGardenChange?await commitGardenChange(append,nextSession):await commit(await append(data),nextSession);
   if(libraryMethod)setSession(nextSession);else update({stage:'feedback'});
   return persisted;
  }catch(e){notify(e.message);}finally{lock.current=false;setBusy(false);}
 }
 function next(){
  if(practice&&session.index+1===session.queue.length){onFinish?.();return;}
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
 async function chooseLibraryConfidence(level){
  if(!confidenceFlow||!feedback||explanationHidden||lock.current||saved?.retrospectiveConfidence||session.retrospectiveConfidence)return;
  lock.current=true;setBusy(true);
  try{
   if(errorBankPractice){
    const answers={...session.errorBankPracticeAnswers,[q.id]:{...session.errorBankPracticeAnswers?.[q.id],confidence:level}};
    if(session.index+1>=session.queue.length){onFinish?.([],{errorBankPracticeComplete:true,errorBankPracticeAnswers:answers});return;}
    setSession({...session,errorBankPracticeAnswers:answers,index:session.index+1,stage:'options',selected:null,attemptId:crypto.randomUUID(),seconds:0});
    window.scrollTo(0,0);return;
   }
   if(!libraryMethod){
    if(atelierFresh){next();return;}
    const at=new Date().toISOString();
    const attempts=data.attempts.map(attempt=>attempt.id===attemptId&&!attempt.retrospectiveConfidence?{...attempt,retrospectiveConfidence:level,retrospectiveConfidenceAt:at}:attempt);
    await commit({...data,attempts});
    next();
    return;
   }
   let learning=recordRetrospectiveConfidence(session.learning,q.id,level);
   if(learning===session.learning)return;
   const completedAttemptIds=[...new Set([...(session.completedAttemptIds||[]),...(reevaluation?[]:[attemptId])])];
   let nextSession,editAttempt;
   const at=new Date().toISOString();
   if(reevaluation){
    const initialAttemptId=learning.initial[q.id]?.attemptId,recovered=learning.reevaluation[q.id].correct;
    editAttempt=attempt=>attempt.id===initialAttemptId&&!(attempt.reevaluatedAt>at)?{...attempt,reevaluationResult:recovered?'recovered':'pending',reevaluationConfidence:level,reevaluatedAt:at,...(session.gardenStudy?{reevaluationOptionOrder:optionOrder}:{})}:attempt;
    if(session.gardenStudy)learning=advanceGardenReevaluation(learning,q,optionOrder,answerKey);
    const index=learning.reevaluationIndex+1;
    if(index<(session.gardenStudy&&learning.gardenRetryQueue||learning.errors).length)nextSession={...session,completedAttemptIds,learning:{...learning,reevaluationIndex:index},reevaluationAttemptId:crypto.randomUUID(),attemptId:crypto.randomUUID(),selected:null,stage:'options',seconds:0};
    else{
     const complete={...learning,phase:'complete'};
     await onFinish?.(completedAttemptIds,amend(complete));
     return;
    }
   }else{
    editAttempt=attempt=>attempt.id===attemptId&&!(attempt.retrospectiveConfidenceAt>at)?{...attempt,retrospectiveConfidence:level,retrospectiveConfidenceAt:at}:attempt;
    const nextIndex=session.index+1;
    if(nextIndex<session.queue.length)nextSession={...session,completedAttemptIds,learning,index:nextIndex,stage:session.mode==='exam'?'options':'write',answerText:'',reasoning:'',confidence:null,selected:null,written:null,caseHighlights:null,highlightActive:false,attemptId:crypto.randomUUID(),seconds:0};
    else{
     const complete=learning.errors.length?beginLibraryReevaluation(learning,data.questions,session.gardenOptionOrders):{...learning,phase:'complete'};
     if(complete.phase==='reevaluation')nextSession={...session,completedAttemptIds,learning:complete,selected:null,stage:'options',reevaluationAttemptId:crypto.randomUUID(),attemptId:crypto.randomUUID(),seconds:0};
     else{await onFinish?.(completedAttemptIds,amend(complete));return;}
    }
   }
   if(session.gardenStudy&&commitGardenChange)await commitGardenChange(edit,nextSession);
   else await commit(edit(data),nextSession);
   setSession(nextSession);
   window.scrollTo(0,0);
   function edit(state){return {...state,attempts:state.attempts.map(editAttempt)};}
   function amend(complete){return session.gardenStudy&&commitGardenChange?{learning:complete,gardenEdit:edit}:{learning:complete,data:edit(data)};}
  }catch(e){notify(e.message||'No se pudo guardar la confianza. Inténtalo de nuevo.');}
  finally{lock.current=false;setBusy(false);}
 }
 async function revealGardenExplanation(){
  if(!explanationHidden||lock.current)return;
  lock.current=true;setBusy(true);
  const learning={...session.learning,gardenExplanationRevealed:{...session.learning.gardenExplanationRevealed,[currentId]:true}},next={...session,learning};
  setSession(next);
  try{await persistLibrarySession(next);}catch{notify('La explicación se abrió. El estado se conserva en este dispositivo.');}
  finally{lock.current=false;setBusy(false);}
 }
 async function revealRecall(){
  if(!recallHidden||busy)return;
  if(errorBankPractice){setSession(current=>({...current,errorBankRevealed:{...current.errorBankRevealed,[q.id]:true}}));return;}
  if(atelierFresh){const next={...session,atelierRevealed:{...session.atelierRevealed,[q.id]:true}};setSession(next);try{await persistLibrarySession(next);}catch{}return;}
  const learning=revealReevaluationOptions(session.learning,q.id),next={...session,learning};
  setSession(next);
  try{await persistLibrarySession(next);}catch{notify('Se revelaron las alternativas; la sesión se conserva en este dispositivo.');}
 }
 const {prompt:originalPrompt,notes}=q?getStudyContent(q,stage==="write"&&!feedback):{};
 const previous=q?data.attempts.filter(a=>a.questionId===q.id&&a.id!==session.attemptId).length:0;
 const before=feedback||failedImage===session.attemptId?null:clinicalMedia(q,'before',previous);
 const prompt=visualPrompt(q,originalPrompt,before);
 const title=useMemo(()=>session.confusionDrill&&!feedback?'':caseTitle(q,prompt),[q,prompt,session.confusionDrill,feedback]);
 if(!q)return <section className="panel"><h2>Esta sesión ya no está disponible</h2><button onClick={exit}>Volver al inicio</button></section>;
 const enam=isEnam(q),crimed=isCrimed(q);
 const renderQuestionMeta=highlightControl=>(q.provenance?.label||highlightControl||onStudyFlag)?<div className="pm-question-meta">
  {q.provenance?.label&&<span className="badge">{q.provenance.label}</span>}
  <StudySignals question={q} flags={data.settings?.studyFlags} onChange={onStudyFlag} showSources={feedback} copyPrompt={prompt}>{highlightControl}</StudySignals>
 </div>:null;

 return <div className={`study${errorBankReview?' study-error-review':''}${errorBankPractice?' study-error-review-practice':''}`}><div className="row study-top"><button type="button" className="plain study-exit" title={practice?'Volver al Taller':'Pausar sesión'} onClick={exit}><ArrowLeft size={18} aria-hidden="true"/><span className="pm-sr-only">{practice?'Volver al Taller':'Pausar sesión'}</span></button>{topAction}<span>{practice?'Práctica anticipada':errorBankPractice?`Repetición de errores · ${questionProgress}/${questionTotal}`:reevaluation?`Reevaluación de errores · ${questionProgress}/${questionTotal}`:libraryMethod?'Estudio de Biblioteca':session.markedReview?'Preguntas marcadas':session.gardenStudy?'Jardín del progreso':session.confusionDrill?'Reto de distinción':session.clinicalRevenge?'Revancha clínica':session.errorReview?'Banco de errores':session.interleaved?'Sesión intercalada':session.mode==='exam'?'Solo marcar claves':session.mode==='errors'?'Revancha de errores':'Práctica mixta'}{!reevaluation&&` · ${session.index+1} de ${session.queue.length}`}</span></div><div className="progress" aria-label={reevaluation?'Progreso de la reevaluación':'Progreso de la sesión'}><span style={{width:`${(questionProgress-1)/Math.max(questionTotal,1)*100}%`}}/></div>{reevaluation&&<div className="library-reeval-progress pm-sr-only" role="status">Reevaluación de errores · {questionProgress}/{questionTotal}</div>}<div className="page-heading"><div className="study-eyebrow"><span className="eyebrow">{crimed?'CRIMED':'CAPÍTULO '+q.chapter} · PREGUNTA {q.number||session.index+1}</span><StudyStreak streak={streak}/></div><h1 className="case-clue-title">{title||q.chapterTitle}</h1>{title&&<p className="muted">{q.chapterTitle}</p>}</div>{!choice&&<div className="steps"><span className={stage==='write'?'active':''}>1. Recupera</span><span className={stage==='options'?'active':''}>2. Decide</span><span className={feedback?'active':''}>3. Comprende y programa</span></div>}<article className="panel question" lang={errorBankReview?'es':undefined}>{session.confusionDrill&&!feedback?<>{renderQuestionMeta()}<p className="case">{prompt}</p></>:<CaseHighlighter key={attemptId} prompt={prompt} question={q} locked={feedback} active={!!session.highlightActive} onActive={highlightActive=>update({highlightActive})} renderMeta={renderQuestionMeta}/>}<ClinicalMedia figure={before} phase="before" description={originalPrompt} onError={()=>setFailedImage(attemptId)}/>{q.images.map((src,i)=><figure key={i}><a href={src} target="_blank" rel="noreferrer" aria-label="Ampliar imagen del caso"><img src={src} alt={`Imagen del caso ${q.number}, figura ${i+1}`}/></a><figcaption>Imagen conservada del archivo aportado · Toca para ampliar</figcaption></figure>)}


 {stage==='write'&&!feedback&&<><hr/><h2>Antes de ver las alternativas…</h2><p className="muted">Recupera la idea y conecta los hallazgos con un mecanismo.</p><label>Tu respuesta<textarea rows={2} value={session.answerText} onChange={e=>update({answerText:e.target.value})} placeholder="Escribe el nombre, mecanismo o hallazgo solicitado."/></label><label>Tu razonamiento<textarea rows={3} value={session.reasoning} onChange={e=>update({reasoning:e.target.value})} placeholder="Lo pienso porque… ¿Qué dato lo apoya y qué mecanismo lo explica?"/></label><button className="text-button" onClick={()=>update({answerText:'No lo sé',reasoning:'No pude recuperar el mecanismo.'})}>No lo sé todavía</button></>}
 {!feedback&&!choice&&stage==='write'&&<fieldset className="confidence"><legend>¿Qué probabilidad das a que tu respuesta sea correcta?</legend><div>{[20,40,60,80,100].map(n=><button key={n} aria-pressed={session.confidence===n} className={session.confidence===n?'selected':''} onClick={()=>update({confidence:n})}>{n}%</button>)}</div><p className="row small muted"><span>Poca seguridad</span><span>Mucha seguridad</span></p></fieldset>}
 {stage==='write'&&!feedback&&<div className="row study-action"><span className="muted small"><Eye size={15}/> Las alternativas siguen ocultas</span><button className="primary" disabled={!session.answerText.trim()||!session.reasoning.trim()||session.confidence===null} onClick={()=>update({stage:'options'})}>Revelar alternativas</button></div>}
 {(stage!=='write'||feedback)&&<><hr/>{!choice&&<details className="recall"><summary>Tu recuperación inicial · Confianza {session.confidence}%</summary><p>{session.answerText}</p><p className="muted">{session.reasoning}</p></details>}<div className={`options ${recallHidden?'library-recall-hidden':''}`} ref={feedback?feedbackBox:null} tabIndex={feedback?-1:undefined}><div className="library-recall-options" aria-hidden={recallHidden||undefined} inert={recallHidden||undefined}>{optionOrder.map((originalIndex,i)=>{
 const o=q.options[originalIndex],letter=String.fromCharCode(65+i),crossed=!feedback&&scratch.isCrossed(i),locked=busy||(!choice&&session.confidence===null),keyed=i===answerDisplayIndex,selected=i===selectedDisplayIndex;
 return <ChoiceScratch key={originalIndex} letter={letter} crossed={crossed} onToggle={feedback?undefined:()=>scratch.toggle(i)} disabled={locked}>
 <button type="button" disabled={locked||feedback||crossed} className={`option ${feedback&&keyed?'correct':''} ${feedback&&selected&&!keyed?'wrong':''}`} onClick={()=>mark(i)}><b>{letter}</b><span className="pm-scratch-text">{o}</span>{feedback&&keyed&&<Check size={19}/>}</button>
 </ChoiceScratch>;
 })}</div>{recallHidden&&<button type="button" className="library-recall-overlay" onClick={revealRecall}><strong>Intenta recordar la respuesta</strong><span>Toca para revelar las alternativas</span></button>}</div></>}
 </article>{feedback&&<>
  {correct?<><p className="pm-sr-only" role="status">Respuesta correcta.</p>{!libraryMethod&&saved?.confidence!=null&&saved.confidence<=40&&<span className="badge">Acierto inseguro · posible azar, no demostrado</span>}</>:<><p className="pm-sr-only" role="status">Respuesta incorrecta.</p>{!errorBankReview&&(enam&&usesEnamCommentKey(q)||!enam||!libraryMethod&&saved?.confidence>=80)&&<div className="feedback error">{enam&&usesEnamCommentKey(q)&&<p className="small">La clave impresa difiere; se usa la respuesta revisada.</p>}{!enam&&<p>{`La respuesta correcta es ${String.fromCharCode(65+answerDisplayIndex)}: ${q.options[answerKey]}.`}</p>}{!libraryMethod&&saved?.confidence>=80&&<span className="badge">Error con alta confianza en la selección final</span>}</div>}</>}
  <ErrorReasonPicker key={attemptId} attempt={saved} onChange={onErrorReason}/>
  {justify&&<GardenRetryReasoning key={`justify-${attemptId}`} previousChoice={q.options[gardenPreviousIndex]} revealed={!explanationHidden} onReveal={revealGardenExplanation}/>}
  {!explanationHidden&&<QuestionTabs key={q.id} question={q} flags={data.settings?.studyFlags} onStudyFlag={onStudyFlag} surface={false}>
   <ClinicalMedia figure={clinicalMedia(q,'after',previous)} phase="after"/>
   {errorBankReview&&<OptionFeedback question={q} gradedKey={answerKey} notes={notes} selected={selectedIndex} isEnam={enam} displayOrder={optionOrder} prioritizeSelectedAndKey/>}
   <CaseReasoning question={q} answerKey={answerKey} notes={notes} selected={selectedIndex}/>
   {!errorBankReview&&<OptionFeedback question={q} gradedKey={answerKey} notes={notes} selected={selectedIndex} isEnam={enam} displayOrder={optionOrder}/>}
   {!practice&&<QuestionComment question={q}/>}
  </QuestionTabs>}
  {!explanationHidden&&(practice?<button className="primary" type="button" onClick={next}>{session.index+1===session.queue.length?'Terminar práctica':'Siguiente caso'}</button>:confidenceFlow?<section className="library-confidence panel" aria-labelledby="library-confidence-title">
   <p id="library-confidence-title">¿Qué tan seguro estabas al responder?</p>
   <div className="library-confidence-buttons" role="group" aria-labelledby="library-confidence-title">
    {[['hesitant','Dudé'],['sure','Seguro'],['verySure','Muy seguro']].map(([level,label])=><button key={level} type="button" className={`library-confidence-${level}`} disabled={busy} onClick={()=>chooseLibraryConfidence(level)}>{label}</button>)}
   </div>
  </section>:<section className="panel">
   <h2><RotateCcw size={20}/>Programa tu siguiente repaso</h2>
   {saved?<><div className="save-confirm"><ShieldCheck/><div><strong>Progreso guardado</strong><p>{errorRecord?'Repaso general (FSRS)':'Próximo repaso'}: {data.cards[q.id]?dateLabel(data.cards[q.id].dueAt):'guardado en tu biblioteca'}</p>{errorRecord&&<p>Mi banco de errores: {errorRecord.dueDay?errorRecord.dueDay<=errorToday?'repaso programado disponible':'siguiente repaso desde el '+errorReviewDayLabel(errorRecord.dueDay,{day:'numeric',month:'long'}):'ciclo completado'}{errorRecord.lastMissDay===errorToday&&!errorRecord.todayRetried?' · puedes corregirlo hoy':''}.</p>}{saved.correct===false&&<p>Disponible en el banco de errores.</p>}</div></div><button className="primary" onClick={next}>{session.index+1===session.queue.length?'Terminar sesión':'Siguiente caso'}</button></>:choice?<button disabled={busy} onClick={()=>grade(correct?3:1)}>{busy?"Guardando…":"Guardar este intento"}</button>:<><p>¿Tu respuesta escrita inicial era correcta antes de ver las alternativas?</p><div className="segmented">{[['yes','Sí, la recuperé'],['partial','Parcialmente'],['no','No la recuperé']].map(([v,t])=><button key={v} className={session.written===v?'selected':''} onClick={()=>update({written:v})}>{t}</button>)}</div><p className="small muted">Autoevaluación explícita. La aplicación no califica automáticamente tu razonamiento.</p><RecallRatings canRate={r=>!busy&&Boolean(session.written)&&permittedRating(correct,session.written,session.mode,r)===r} onRate={grade} intervals={intervals} formatDate={dateLabel}/><p className="small muted">Si fallaste o no recordaste antes de ver opciones, corresponde «Otra vez». Una recuperación parcial limita la valoración a «Difícil».</p></>}
  </section>)}
 </>}
 </div>;
}
