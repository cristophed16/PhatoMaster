import React,{useId} from 'react';
import {ArrowUpRight,Droplet,Sprout,Trophy} from 'lucide-react';
import GardenPlant from './GardenPlant.jsx';
import {GoldCoin} from './GoldCoin.jsx';
import {gardenStageLabel} from '../core/progressGarden.js';
import './session-garden-rewards.css';

const banks={enam:'ENAM',crimed:'CRIMED',library:'Biblioteca'};
export default function SessionGardenRewards({report,onCare,onGarden,practiceOnly=false}){
 const title=useId();
 if(!report)return null;
 return <section className="session-garden" aria-labelledby={title}>
  <header className="session-garden-head">
   <span className="session-garden-kicker"><Sprout size={16} aria-hidden="true"/> Jardín del progreso</span>
   <h2 id={title}>{practiceOnly?'Tu próximo cultivo':'Recompensas del repaso'}</h2>
   {!practiceOnly&&report.coins>0&&<p className="session-garden-gold"><GoldCoin size={29}/><strong aria-hidden="true">+{report.coins}</strong><span className="pm-coin-sr">{report.coins} {report.coins===1?'moneda ganada':'monedas ganadas'}</span></p>}
  </header>
  {!practiceOnly&&report.errorStreakBonus>0&&<p className="small muted">+{report.errorStreakBonus} por racha</p>}
  {report.achievements?.length>0&&<ul className="session-garden-achievements" aria-label="Logros desbloqueados">{report.achievements.map(a=><li key={a.id}><Trophy size={15} aria-hidden="true"/> {a.title}</li>)}</ul>}
  {report.plots.length>0&&<ul className="session-garden-plots" aria-label="Parcelas que repasaste">{report.plots.slice(0,3).map(p=><li key={p.key}>
   <span className="session-garden-pot">{p.needsWater&&<Droplet className="session-garden-drop" size={15} aria-label="Necesita agua" role="img"/>}<GardenPlant id={p.id} stage={p.stage} animate={p.stage>p.priorStage}/></span>
   <div><small>{banks[p.bank]}</small><strong>{p.title}</strong><span>{p.stage>p.priorStage?<>{gardenStageLabel(p.priorStage,p.id)} <span aria-label="pasó a">→</span> {gardenStageLabel(p.stage,p.id)}</>:gardenStageLabel(p.stage,p.id)}{p.watered&&' · Regada'}</span>
   {report.watering&&!p.watered&&p.needsWater&&<small>Necesita agua · {report.right}/5 aciertos</small>}
   <small>{p.covered}/{p.total} respondidas {p.added>0&&<b>· +{p.added}</b>}</small></div>
  </li>)}</ul>}
  {report.plots.length>3&&onGarden&&<button type="button" className="text-button session-garden-all" onClick={onGarden}>Ver las {report.plots.length} parcelas del repaso <ArrowUpRight size={15} aria-hidden="true"/></button>}
  {report.suggestions.length>0&&onCare&&<div className="session-garden-suggest">
   <h3>Otras plantas por cuidar</h3>
   <ul>{report.suggestions.map(p=><li key={p.key}><button type="button" onClick={()=>onCare(p.key)} aria-label={'Cuidar '+p.title+' · '+banks[p.bank]}>
    <span className="session-garden-mini"><GardenPlant id={p.id} stage={p.stage} animate={false}/></span>
    <span><strong>{p.title}</strong><small>{banks[p.bank]} · {p.reason}</small></span>
    {p.needsWater?<Droplet size={16} aria-hidden="true"/>:<ArrowUpRight size={16} aria-hidden="true"/>}
   </button></li>)}</ul>
  </div>}
 </section>;
}
