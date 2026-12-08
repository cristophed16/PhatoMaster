import {sessionGardenRewards} from '../core/sessionGardenRewards.js';
import SessionGardenRewards from './SessionGardenRewards.jsx';
import React,{useEffect,useMemo,useState} from 'react';
import {Check,ClipboardList,Clock3} from 'lucide-react';
import {clockText,rapidCompletionProgress,rapidScore} from '../core/rapid.js';
import './rapid-completion.css';

const percent=(n,total)=>total?Math.round(100*n/total):0;
export default function RapidCompletion({data,run,onAccept,onContinue,onCare,onGarden}){
 const progress=run?rapidCompletionProgress(data,run):{before:0,after:0,total:0};
 const rewards=useMemo(()=>run&&sessionGardenRewards(data,{runId:run.id}),[data,run]);
 const [current,setCurrent]=useState(progress.before);
 useEffect(()=>{
  if(!run)return;
  const reduce=window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  let frame;
  if(reduce||progress.before===progress.after)setCurrent(progress.after);
  else{
   let start;
   const paint=now=>{
    start??=now;
    const t=Math.min((now-start)/850,1);
    setCurrent(Math.round(progress.before+(progress.after-progress.before)*(1-(1-t)**3)));
    if(t<1)frame=window.requestAnimationFrame(paint);
   };
   frame=window.requestAnimationFrame(paint);
  }
  return ()=>{if(frame!==undefined)window.cancelAnimationFrame(frame);};
 },[run?.id,progress.before,progress.after]);
 if(!run)return <section className="panel rapid-done"><h1>No hay un repaso para mostrar</h1><button type="button" onClick={onAccept}>Aceptar</button></section>;
 const right=run.answers.filter(a=>a.correct).length,perfect=right===run.answers.length,added=progress.after-progress.before;
 return <section className="panel rapid-done" aria-labelledby="rapid-done-title">
  <div className="rapid-done-seal"><Check size={27} strokeWidth={2.5} aria-hidden="true"/></div>
  <h1 id="rapid-done-title">{perfect?'¡Felicitaciones!':'¡Bien hecho!'}</h1>
  <div className="rapid-done-score"><strong>{rapidScore(run)} % de aciertos</strong><span><Clock3 size={16} aria-hidden="true"/>{clockText(run.elapsedMs)}</span></div>
  <div className="rapid-done-progress">
   <h2>Preguntas respondidas</h2>
   <div className="rapid-done-meter" role="meter" aria-label="Preguntas respondidas" aria-valuemin={0} aria-valuemax={progress.total||1} aria-valuenow={progress.after} aria-valuetext={progress.after+' de '+progress.total}>
    <span style={{width:percent(current,progress.total)+'%'}}/>
   </div>
   <div className="rapid-done-total"><span aria-hidden="true">{current} de {progress.total}</span>{added>0&&<span>+{added} {added===1?'nueva':'nuevas'}</span>}</div>
  </div>
  <SessionGardenRewards report={rewards} onCare={onCare} onGarden={onGarden}/>
  <div className="rapid-done-actions">
   <button type="button" className="primary" onClick={()=>onContinue(run.scope)}><ClipboardList size={18} aria-hidden="true"/>Continuar</button>
   <button type="button" onClick={onAccept}><Check size={18} aria-hidden="true"/>Aceptar</button>
  </div>
 </section>;
}
