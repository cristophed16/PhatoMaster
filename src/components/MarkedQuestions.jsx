import React from 'react';
import {Flag,Play} from 'lucide-react';
import StudyFlag from './StudyFlag.jsx';
import './study-flags.css';
export default function MarkedQuestions({questions,flags,onChange,onStart,onReturn,resume,limit,attempts}){
 const correct=new Set((attempts||[]).filter(a=>a.correct).map(a=>a.questionId));
 const reviewable=questions.filter(q=>!q.external).length;
 return <section className="pm-marked">
  <div className="page-heading pm-marked-heading"><div><h1>Preguntas marcadas</h1><p>Para repasar, incluso si acertaste.</p></div>{reviewable>0&&<button type="button" className="primary" onClick={()=>onStart()}><Play size={17} aria-hidden="true"/>Repasar {Math.min(reviewable,limit)}</button>}</div>
  {resume&&<button type="button" onClick={resume}>Retomar repaso</button>}
  {!questions.length?<div className="panel pm-marked-empty"><Flag size={24} aria-hidden="true"/><h2>No tienes preguntas marcadas</h2><button type="button" onClick={onReturn}>Ir a estudiar</button></div>:
  <ul className="pm-marked-list">{questions.map(q=><li key={q.id}><div className="pm-marked-item">
   <small>{q.chapterTitle||q.sourceLabel||q.book}{correct.has(q.id)?' · Ya la acertaste':''}</small><p>{q.prompt}</p>
   {q.external?<><ol type="A">{q.options.map((option,index)=><li key={index}>{option||'Alternativa oculta durante el duelo'}</li>)}</ol>{Number.isInteger(q.answer)&&<p><strong>Respuesta correcta:</strong> {q.options[q.answer]}</p>}{q.explanation&&<p>{q.explanation}</p>}</>:<button type="button" className="text-button" onClick={()=>onStart(q.id)}>Repasar esta pregunta</button>}</div>
   <StudyFlag key={q.id} question={q} flags={flags} onChange={onChange}/>
  </li>)}</ul>}
 </section>;
}
