import {sessionGardenRewards} from '../core/sessionGardenRewards.js';
import SessionGardenRewards from './SessionGardenRewards.jsx';
import ChoiceScratch,{useChoiceScratch} from './ChoiceScratch.jsx';
import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,CheckCircle2,ClipboardList,ListOrdered,Stethoscope} from 'lucide-react';
import {wardCases} from '../core/ward-cases.js';
import './ward-round.css';

const letters='ABCD';

export default function WardRound({onExit,data,onGarden}){
 const [caseId,setCaseId]=useState(null);
 const [answers,setAnswers]=useState([]);
 const [picked,setPicked]=useState(null);
 // Differential diagnoses written before the first options: component state only, never saved.
 const [differentials,setDifferentials]=useState(['','','']);
 const [differentialsDone,setDifferentialsDone]=useState(false);
 const heading=useRef(null);
 const ward=wardCases.find(c=>c.id===caseId);
 const index=answers.length;
 const step=ward?.steps[index];
 const done=Boolean(ward&&!step);
 const garden=useMemo(()=>done&&data?sessionGardenRewards(data,{specialty:ward.specialty}):null,[done,data,ward?.specialty]);
 const [runId,newRun]=useState(0);
 const scratch=useChoiceScratch(runId+':'+caseId+':'+index);
 useEffect(()=>{heading.current?.focus();},[caseId,index]);
 const reset=(id=null)=>{newRun(n=>n+1);setCaseId(id);setAnswers([]);setPicked(null);setDifferentials(['','','']);setDifferentialsDone(false);};
 const written=differentials.map(d=>d.trim()).filter(Boolean);
 const askDifferentials=Boolean(step&&index===0&&!differentialsDone);
 const diagnosis=ward&&/diagn|cuadro/i.test(ward.steps[0].prompt)?ward.steps[0].options[ward.steps[0].answer].label:null;
 const submit=(evt)=>{
  evt.preventDefault();
  if(!step||picked===null||scratch.isCrossed(picked))return;
  setAnswers(prev=>prev.length===index?[...prev,picked]:prev);
  setPicked(null);
 };
 const score=ward?.steps.reduce((total,s,i)=>total+Number(answers[i]===s.answer),0)??0;
 return <section className="pm-ward" aria-labelledby="ward-title">
  <header className="pm-ward-hero">
   <p className="pm-ward-tag"><Stethoscope size={17} aria-hidden="true"/> Simulación clínica · En solitario</p>
   <h1 id="ward-title" ref={!ward?heading:undefined} tabIndex={-1}>Pase de visita</h1>
   <p>Decide con la información disponible. El caso avanza después de cada respuesta y el análisis se abre al final.</p>
   {ward?<button className="pm-ward-btn pm-ward-secondary" type="button" onClick={()=>reset()}><ArrowLeft aria-hidden="true" size={17}/> Volver a los casos</button>:onExit&&<button className="pm-ward-btn pm-ward-secondary" type="button" onClick={onExit}><ArrowLeft aria-hidden="true" size={17}/> Volver al inicio</button>}
  </header>
  {!ward&&<div className="pm-ward-grid">
   {wardCases.map(c=><article className="pm-ward-card" key={c.id}>
    <p className="pm-ward-tag"><ClipboardList aria-hidden="true" size={17}/> {c.specialty} · {c.steps.length} decisiones</p>
    <h2>{c.title}</h2><p>{c.teaser}</p>
    <button type="button" className="pm-ward-btn" aria-label={'Empezar caso: '+c.title} onClick={()=>reset(c.id)}>Empezar caso</button>
   </article>)}
  </div>}
  {step&&<article className="pm-ward-card pm-ward-active">
   <div className="pm-ward-stephead"><p className="pm-ward-tag">{ward.specialty} · {step.stage}</p><p>Decisión {index+1} de {ward.steps.length}</p></div>
   <progress value={index} max={ward.steps.length} aria-label={'Decisiones registradas: '+index+' de '+ward.steps.length}/>
   <h2 ref={heading} tabIndex={-1}>{ward.title}: {step.stage}</h2>
   {index>0&&<details className="pm-ward-chart" key={'chart-'+index}><summary>Ver evolución anterior</summary><ol>{ward.steps.slice(0,index).map(s=><li key={s.stage}><strong>{s.stage}:</strong> {s.context}</li>)}</ol></details>}
   <p>{step.context}</p>
   {askDifferentials?<form className="pm-ward-differentials" onSubmit={e=>{e.preventDefault();if(written.length>=2)setDifferentialsDone(true);}}>
    <fieldset>
     <legend><ListOrdered size={18} aria-hidden="true"/> Antes de ver las opciones, ¿qué diagnósticos consideras?</legend>
     <p className="pm-ward-hint">Escribe dos o tres, del más probable al menos probable.</p>
     {differentials.map((value,i)=><label key={i}><span>{i+1}.</span><input type="text" value={value} maxLength={120} autoComplete="off"
      placeholder={i<2?'Diagnóstico '+(i+1):'Opcional'} aria-label={'Diagnóstico diferencial '+(i+1)+(i<2?'':' (opcional)')}
      onChange={e=>setDifferentials(list=>list.map((d,j)=>j===i?e.target.value:d))}/></label>)}
    </fieldset>
    <div className="pm-ward-differential-actions">
     <button className="pm-ward-btn" type="submit" disabled={written.length<2}>Ver opciones</button>
     <button className="pm-ward-skip" type="button" onClick={()=>setDifferentialsDone(true)}>Ver opciones sin escribir</button>
    </div>
   </form>:<>
   {written.length>0&&index===0&&<p className="pm-ward-your-ddx"><strong>Tus diferenciales:</strong> {written.join(' · ')}</p>}
   <form onSubmit={submit}>
    <fieldset>
     <legend>{step.prompt}</legend>
     {step.options.map(({label},i)=>{
      const crossed=scratch.isCrossed(i);
      return <ChoiceScratch key={index+'-'+i} letter={letters[i]} crossed={crossed} onToggle={()=>{if(i===picked)setPicked(null);scratch.toggle(i);}}>
       <label className={'pm-ward-choice'+(i===picked?' is-selected':'')}><input type="radio" name="ward-choice" disabled={crossed} checked={i===picked} onChange={()=>setPicked(i)}/><span className="pm-ward-letter" aria-hidden="true">{letters[i]}</span><span className="pm-scratch-text">{label}</span></label>
      </ChoiceScratch>;
     })}
    </fieldset>
    <button className="pm-ward-btn" type="submit" disabled={picked===null}>{index+1===ward.steps.length?'Terminar y revisar':'Registrar y continuar'}</button>
   </form></>}
  </article>}
  {done&&<div className="pm-ward-review">
   <article className="pm-ward-card">
    <p className="pm-ward-tag"><CheckCircle2 aria-hidden="true" size={17}/> Caso completado</p>
    <h2 ref={heading} tabIndex={-1}>Resultado: {score} de {ward.steps.length} aciertos</h2>
    <p>Revisa qué dato cambió cada decisión y por qué no encajan las demás alternativas.</p>
    {written.length>0&&<div className="pm-ward-ddx-review">
     <h3>Tus diagnósticos diferenciales</h3>
     <ol>{written.map((d,i)=><li key={i}>{d}</li>)}</ol>
     {diagnosis&&<p>El cuadro se explicaba por: <strong>{diagnosis}</strong>. ¿Estaba en tu lista? Si no, piensa qué dato te habría llevado a considerarlo.</p>}
    </div>}
    <button type="button" className="pm-ward-btn" onClick={()=>reset(ward.id)}>Repetir caso</button>
   </article>
   {garden&&<><p className="small muted">Este caso no suma monedas ni cambia tus plantas.</p><SessionGardenRewards report={garden} onGarden={onGarden} practiceOnly/></>}
   {ward.steps.map((s,i)=><article className="pm-ward-card" key={s.stage}>
    <p className="pm-ward-tag">{i+1}. {s.stage} · {answers[i]===s.answer?'Acierto':'Desacierto'}</p>
    <h3>{s.prompt}</h3>
    <p className="pm-ward-note"><strong>{letters[s.answer]}. {s.options[s.answer].label}</strong><br/>Dato decisivo: {s.key}</p>
    <details open={answers[i]!==s.answer}><summary>Alternativa por alternativa</summary>
     <ol className="pm-ward-analysis">{s.options.map((o,j)=><li key={j} className={j===s.answer?'is-right':j===answers[i]?'is-wrong':''}>
      <strong>{letters[j]}. {o.label}</strong>{j===s.answer?<span className="pm-ward-answer-state">Correcta{j===answers[i]?' · Marcada':''}</span>:j===answers[i]&&<span className="pm-ward-answer-state">Marcada · Incorrecta</span>}
      <p>{o.why}</p>
     </li>)}</ol>
    </details>
    <p className="pm-ward-source"><a href={s.source.url} target="_blank" rel="noopener noreferrer">{s.source.label}</a></p>
   </article>)}
  </div>}
  <footer>Casos ficticios para estudio. No sustituyen los protocolos clínicos locales.</footer>
 </section>;
}
