import React,{useEffect,useRef,useState} from 'react';
import {BookOpen,Check,ChevronRight} from 'lucide-react';
import './duel-recovery.css';
import DuelAlternativeAnalysis from './DuelAlternativeAnalysis.jsx';

const mark=i=>String.fromCharCode(65+i);
export default function PrivateDuelPractice({remaining=[],missed=[],recovery=false}){
 const [step,setStep]=useState('start'),[cursor,setCursor]=useState(0),[pick,setPick]=useState(null),[wrong,setWrong]=useState([]);
 const questionTitle=useRef(null);
 const correcting=step==='errors',queue=correcting?missed:remaining,q=queue[cursor];
 const graded=pick!==null,canAdvance=graded&&(!correcting||pick===q?.answer);
 useEffect(()=>{if(step==='errors'||step==='pending')questionTitle.current?.focus();},[step,cursor]);
 if(!remaining.length&&!missed.length)return null;
 function start(which){setCursor(0);setPick(null);setWrong([]);setStep(which);}
 function answer(i){
  if(graded||wrong.includes(i)||(correcting&&q.selected===i))return;
  if(correcting&&i!==q.answer)setWrong(x=>[...new Set([...x,i])]);else setPick(i);
 }
 function advance(){
  if(!canAdvance)return;
  if(cursor+1<queue.length){setCursor(cursor+1);setPick(null);setWrong([]);}
  else setStep(correcting&&remaining.length?'continue':'done');
 }
 return <section className="duel-recovery duel-private-practice" aria-label={recovery?"Tiempo de recuperación":"Práctica sin puntos"}>
  <div className="duel-recovery-head"><div><span className="duel-recovery-kicker"><BookOpen size={16} aria-hidden="true"/> SIN PUNTOS</span><h3>{recovery?'Tiempo de recuperación':correcting?'Corrige tus errores':'Práctica del duelo'}</h3></div>
  {q&&['pending','errors'].includes(step)&&<span className="duel-recovery-time">{cursor+1}/{queue.length}</span>}</div>
  <div className="duel-recovery-inner">
   {step==='start'&&<><p>{missed.length?'Vuelve a marcar tus desaciertos antes de continuar.':'Puedes resolver las preguntas que te faltaron. El marcador no cambia.'}</p><button type="button" className="primary" onClick={()=>start(missed.length?'errors':'pending')}>{missed.length?'Corregir errores':'Continuar la prueba'}</button></>}
   {step==='continue'&&<><p role="status">Errores corregidos. Te quedan {remaining.length} {remaining.length===1?'pregunta':'preguntas'} por responder.</p><button type="button" className="primary" onClick={()=>start('pending')}>Continuar la prueba</button></>}
   {step==='done'&&<p role="status" className="duel-recovery-success">{remaining.length?'Práctica completada.':'Errores corregidos.'} El resultado del duelo no cambió.</p>}
   {q&&['pending','errors'].includes(step)&&<div className="duel-recovery-case">
    <fieldset className="duel-retry"><legend className="duel-recovery-prompt"><span ref={questionTitle} tabIndex={-1}>{q.index+1}. {q.prompt}</span></legend>
     {q.options.map((o,i)=>{
      const result=graded&&i===q.answer?'hit':i===pick||wrong.includes(i)||(correcting&&i===q.selected)?'miss':undefined;
      return <button key={i} type="button" className="duel-retry-option" data-result={result} disabled={graded||!!result} onClick={()=>answer(i)}>
       <span aria-hidden="true">{mark(i)}</span><strong>{o}</strong><span className="duel-retry-mark" aria-hidden="true">{result==='hit'?'✓':result==='miss'?'×':''}</span>
       <span className="duel-visually-hidden">{result==='hit'?' Correcta':result==='miss'?' Incorrecta':''}</span>
      </button>;
     })}
    </fieldset>
    {!graded&&wrong.length>0&&<p role="status">Esa no es. Prueba otra alternativa.</p>}
    {graded&&<div className="duel-recovery-answer">
     <strong role="status">{pick===q.answer?'Correcta':'Desacierto'}</strong>
     {q.examReference&&<p className="small">{q.examReference}</p>}
     {q.explanation&&<p>{q.explanation}</p>}
     {q.source&&<p><a href={q.source} target="_blank" rel="noreferrer">Fuente</a></p>}
     <DuelAlternativeAnalysis options={q.options} notes={q.optionNotes} answer={q.answer}/>
     <button type="button" className="primary" onClick={advance}>{cursor+1<queue.length?(correcting?'Siguiente desacierto':'Siguiente pregunta'):'Terminar '+(correcting?'corrección':'práctica')}<ChevronRight size={16} aria-hidden="true"/></button>
    </div>}
   </div>}
  </div>
 </section>;
}
