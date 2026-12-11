import {usesEnamCommentKey} from '../../core/enamCommentKeys.js';
import React,{useEffect,useRef} from 'react';
import {ArrowLeft,Check,Play} from 'lucide-react';
import {studyAnswer} from '../../core/studyAnswer.js';
import {getStudyContent} from '../../core/studyContent.js';
import QuestionComment from '../QuestionComment.jsx';
import {isEnam} from '../../core/enam.js';
import {isCrimed} from '../../core/crimed.js';
import {clinicalMedia} from '../../core/clinicalMedia.js';
import {caseTitle} from '../../core/caseTitle.js';
import ClinicalMedia from '../ClinicalMedia.jsx';
import CaseReasoning from '../CaseReasoning.jsx';
import OptionFeedback from '../OptionFeedback.jsx';
import QuestionTabs from '../QuestionTabs.jsx';

// Read-only view of a saved question: no attempt is recorded and FSRS is untouched.
// «Practicar» starts an ordinary session with this one question.
export default function QuestionSheet({question:q,onBack,onPractice,flags,onStudyFlag}){
 const back=useRef(null);
 useEffect(()=>{back.current?.focus({preventScroll:true});window.scrollTo(0,0);},[q.id]);
 if(q.external)return <section className="panel"><button type="button" ref={back} className="plain" onClick={onBack}><ArrowLeft size={18}/>Mi biblioteca</button><h1>{q.chapterTitle||'Pregunta externa'}</h1><p>{q.prompt}</p><ol type="A">{q.options.map((option,i)=><li key={i}>{option}</li>)}</ol>
 <QuestionTabs question={q} context="library" flags={flags} onStudyFlag={onStudyFlag} surface={false}><p>{q.explanation||'Esta pregunta se guardó fuera de tu biblioteca de estudio.'}</p></QuestionTabs></section>;
 const key=studyAnswer(q),enam=isEnam(q),{notes}=getStudyContent(q,false);
 return <div className="study pm-sheet">
  <div className="row study-top">
   <button ref={back} type="button" className="plain" onClick={onBack}><ArrowLeft size={18} aria-hidden="true"/>Mi biblioteca</button>
   <button type="button" className="plain pm-icon-button" onClick={onPractice} aria-label="Practicar esta pregunta" title="Practicar esta pregunta"><Play size={16} aria-hidden="true"/></button>
  </div>
  <div className="page-heading"><span className="eyebrow">{isCrimed(q)?'CRIMED':'CAPÍTULO '+q.chapter} · PREGUNTA {q.number}</span><h1>{caseTitle(q)||q.chapterTitle}</h1></div>
  <article className="panel question">
   <p className="case">{q.prompt}</p>
   {q.images?.map((src,i)=><figure key={i}><a href={src} target="_blank" rel="noreferrer" aria-label="Ampliar imagen del caso"><img src={src} alt={`Imagen del caso ${q.number}, figura ${i+1}`} loading="lazy"/></a></figure>)}
   <div className="options">{q.options.map((o,i)=><div key={i} className={`option ${i===key?'correct':''}`}><b>{String.fromCharCode(65+i)}</b><span>{o}</span>{i===key&&enam&&<span className="pm-key-tag">{usesEnamCommentKey(q)?'Correcta':key===q.answer?'Clave ENAM':'Respaldada'}</span>}{i===key&&<Check size={19} aria-label="Correcta"/>}</div>)}</div>
  </article>
  <QuestionTabs question={q} context="library" flags={flags} onStudyFlag={onStudyFlag}>
   <ClinicalMedia figure={clinicalMedia(q,'after',1)} phase="after"/>
   <CaseReasoning question={q} answerKey={key} notes={notes} selected={null}/>
   <OptionFeedback question={q} gradedKey={key} notes={notes} selected={null} isEnam={enam}/>
   <QuestionComment question={q}/>
  </QuestionTabs>
 </div>;
}
