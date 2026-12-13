import React,{useState} from 'react';
import {ArrowRight,ClipboardList,Play,Target} from 'lucide-react';
import {clockText,rapidScore} from '../core/rapid.js';
import {simulationHistory} from '../core/simulationHistory.js';
import './simulation-hub.css';

const dateLabel=iso=>new Date(iso).toLocaleString('es-PE',{dateStyle:'medium',timeStyle:'short'});

export default function SimulationHub({data,onStart,onOpenResult}){
 const [showHistory,setShowHistory]=useState(false);
 const runs=simulationHistory(data?.rapidRuns||[]);
 return <section className="pm-simulation-hub" aria-labelledby="pm-simulation-title">
  <header className="pm-simulation-heading"><span className="pm-simulation-mark"><Target size={22} aria-hidden="true"/></span><div><p>Evaluación ENAM</p><h1 id="pm-simulation-title">Simulacro ENAM</h1><span>Inicia una evaluación o consulta tus resultados anteriores.</span></div></header>
  <div className="pm-simulation-actions">
   <button type="button" className="pm-simulation-action pm-simulation-new" onClick={onStart}><span className="pm-simulation-action-icon"><Play size={20} aria-hidden="true"/></span><span><strong>Iniciar simulacro nuevo</strong><small>Una evaluación mixta del banco ENAM</small></span><ArrowRight size={19} aria-hidden="true"/></button>
   <button type="button" className="pm-simulation-action pm-simulation-history-toggle" aria-expanded={showHistory} aria-controls={showHistory?'pm-simulation-history':undefined} onClick={()=>setShowHistory(value=>!value)}><span className="pm-simulation-action-icon"><ClipboardList size={20} aria-hidden="true"/></span><span><strong>Revisar historial</strong><small>Simulacros ENAM anteriores</small></span><span className="pm-simulation-count">{runs.length}</span></button>
   {showHistory&&<section className="pm-simulation-history" id="pm-simulation-history" aria-labelledby="pm-simulation-history-title">
    <div className="pm-simulation-history-heading"><div><h2 id="pm-simulation-history-title">Historial de simulacros</h2><p>Resultados guardados de tus evaluaciones ENAM.</p></div></div>
    {!runs.length?<p className="pm-simulation-empty">Cuando completes un simulacro, aquí podrás revisar el puntaje y cada respuesta.</p>:<ol className="pm-simulation-runs">{runs.map(run=>{
     const correct=run.answers.filter(answer=>answer.correct).length;
     const retry=run.retry?` · Repetición ${run.retry.round}`:'';
     return <li key={run.id}><button type="button" onClick={()=>onOpenResult(run.id)}><span className="pm-simulation-run-main"><strong>{run.scopeLabel||'Simulacro ENAM'}{retry}</strong><small>{dateLabel(run.at)} · {run.answers.length} preguntas</small></span><span className="pm-simulation-run-score"><b>{rapidScore(run)}%</b><small>{correct}/{run.answers.length} aciertos · {clockText(run.elapsedMs)}</small></span><ArrowRight size={17} aria-hidden="true"/></button></li>;
    })}</ol>}
   </section>}
  </div>
 </section>;
}
