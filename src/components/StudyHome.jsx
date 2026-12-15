import React,{useState} from 'react';
import {Activity,BookOpen,ChevronDown,Droplet,ChartNoAxesCombined,FileQuestion,Play,RotateCcw,Shuffle,Swords,Timer,Stethoscope,ScanSearch} from 'lucide-react';
import {categoriesIn} from '../core/enam.js';
import GardenPlant from './GardenPlant.jsx';
import GardenBackdrop from './GardenBackdrop.jsx';
import {equippedGardenPlant} from '../core/gardenNursery.js';

const dateLabel=new Intl.DateTimeFormat('es-PE',{weekday:'long',day:'numeric',month:'long'});

export default function StudyHome({data,metrics,gardenRows=[],gardenWallet,duelInvites=[],crimedVisible,due,errorCount,session,resume,go,configure,recommendation,onRecommend,onSimulation,onInterleaved}){
 const [morePaths,setMorePaths]=useState(false);
 const total=data.questions.length;
 const explored=new Set(data.attempts.map(a=>a.questionId)).size;
 const remaining=session?Math.max(0,session.queue.length-session.index):0;
 const pending=(due||0)+(errorCount||0);
 const today=dateLabel.format(new Date());
 const topic=recommendation?.kind==='weak'?recommendation.title.replace(/^Refuerza\s+/i,''):recommendation?.kind==='due'?'Repaso de hoy':recommendation?.kind==='explore'?'Pase de visita':'Preguntas nuevas';
 const plots=gardenRows.filter(row=>row.stage>=0);
 const showcase=[...plots].sort((a,b)=>b.stage-a.stage)[0];
 const plant=showcase&&gardenWallet?equippedGardenPlant(showcase,gardenWallet):null;
 const paths=[
  ['book','Biblioteca','Elige un capítulo',()=>go('library')],
  ['file','Solo claves','Práctica directa',()=>configure('exam')],
  ['timer','Repaso rápido','Claves al terminar',()=>configure('rapid')],
  ['steth','Pase de visita','Caso clínico',()=>go('ward-round')],
  ...(onInterleaved?[['mix','Intercalada','Mezcla capítulos',onInterleaved]]:[]),
 ];
 return <div className="pm-glass-home pm-home-simple pm-study-home">
  <header className="pm-glass-heading">
   <p>{today}</p>
   <h1><span className="pm-sr-only">Tu espacio de estudio</span>Hoy toca<br/><em>{topic}</em></h1>
  </header>
  <div className="pm-glass-home-grid">
   <section className="pm-glass-card pm-glass-next" aria-labelledby="pm-next-title">
    <ProgressRing value={Math.min(pending,20)} max={20} label={session?remaining:pending}/>
    <div className="pm-glass-next-copy">
     <p className="pm-glass-eyebrow">{session?'SESIÓN PAUSADA':'SESIÓN DE HOY'}</p>
     <h2 id="pm-next-title">{session?'Retoma donde quedaste':recommendation?.detail||'Continúa con el tema recomendado'}</h2>
     <p>{session?`${remaining} ${remaining===1?'pregunta pendiente':'preguntas pendientes'}`:`${due||0} repasos · ${errorCount||0} errores por revisar`}</p>
     <button type="button" className="pm-glass-primary" onClick={()=>session?resume():onRecommend()}><Play size={17} aria-hidden="true"/><span className="pm-glass-action-label" data-visible={session?'Continuar':'Empezar'}>{session?'Continuar sesión':'Empezar'}</span></button>
    </div>
   </section>
   <section className="pm-glass-card pm-glass-streak" aria-label="Racha de estudio">
    <span className="pm-glass-icon pm-tone-coral"><Activity size={19} aria-hidden="true"/></span>
    <p className="pm-glass-eyebrow">RACHA</p>
    <strong>{metrics?.streak||0}<small> días</small></strong>
   </section>
   <section className="pm-glass-card pm-glass-errors">
    <span className="pm-glass-icon"><RotateCcw size={19} aria-hidden="true"/></span>
    <strong>{errorCount||0}</strong><span>errores por resolver</span>
    <button type="button" className="pm-glass-text-link" onClick={()=>go('errors')}>Abrir banco de errores<span className="pm-sr-only"> Revisar errores</span></button>
   </section>
   <section className="pm-glass-card pm-glass-challenge">
    <span className="pm-glass-icon"><Swords size={19} aria-hidden="true"/></span>
    <strong>{duelInvites.length?`${duelInvites.length} ${duelInvites.length===1?'reto pendiente':'retos pendientes'}`:'Duelos con amigos'}</strong>
    <span>{duelInvites.length?'Tienes una invitación por revisar':'Reta a un amigo o revisa tus partidas'}</span>
    <button type="button" className="pm-glass-text-link" onClick={()=>go('duels')}>Ver duelos</button>
   </section>
   <button type="button" className="pm-glass-garden" onClick={()=>go('stats')} aria-label="Abrir jardín del progreso">
    {showcase&&gardenWallet?<><GardenBackdrop scene={gardenWallet.scene||'clasico'}/>{plots.some(row=>row.wilted)&&<span className="pm-glass-garden-drop" title="Hay plantas que piden riego"><Droplet size={16} fill="currentColor" aria-hidden="true"/><span className="pm-sr-only">Hay plantas que piden riego</span></span>}<span className="pm-glass-garden-plant"><GardenPlant id={plant} stage={showcase.stage} animate={false}/></span><span className="pm-glass-garden-title">Jardín · {plots.length} {plots.length===1?'parcela':'parcelas'}</span></>:<><span className="pm-glass-garden-title">Jardín del progreso</span><span className="pm-glass-garden-empty">Tus plantas aparecerán aquí al añadir un libro.</span></>}
   </button>
  </div>
  <section className="pm-glass-practice pm-desk-challenge-paths" aria-labelledby="pm-practice-title">
   <h2 id="pm-practice-title"><button type="button" className="pm-practice-toggle" aria-expanded={morePaths} aria-controls="pm-practice-paths" onClick={()=>setMorePaths(v=>!v)}>Otras formas de estudiar<ChevronDown size={16} aria-hidden="true"/></button></h2>
   <div id="pm-practice-paths" hidden={!morePaths}>{paths.map(([icon,title,detail,open])=><button type="button" className="pm-glass-practice-link" key={title} onClick={open}>
    <span className="pm-glass-icon">{icon==='book'?<BookOpen size={20}/>:icon==='file'?<FileQuestion size={20}/>:icon==='timer'?<Timer size={20}/>:icon==='steth'?<Stethoscope size={20}/>:icon==='mix'?<Shuffle size={20}/>:<ScanSearch size={20}/>}</span><strong className="pm-glass-practice-title" data-visible={title==='Solo claves'?'Solo claves':title}>{title==='Solo claves'?'Solo marcar claves':title}</strong><small>{detail}</small>
   </button>)}</div>
   <p className="pm-glass-home-progress"><ChartNoAxesCombined size={15} aria-hidden="true"/>{explored} de {total} preguntas exploradas</p>
   {crimedVisible&&<button type="button" className="pm-glass-crimed" onClick={()=>go('crimed')}>Banco CRIMED <FileQuestion size={17} aria-hidden="true"/></button>}
   {categoriesIn(data).length>0&&<button type="button" className="pm-glass-simulation" onClick={onSimulation}>Simulacro ENAM</button>}
  </section>
 </div>;
}

function ProgressRing({value,max,label}){
 const radius=50,circumference=2*Math.PI*radius,ratio=max?Math.min(1,value/max):0;
 return <div className="pm-glass-ring" role="img" aria-label={`${label} ${label===1?'pregunta':'preguntas'} para hoy`}>
  <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r={radius}/><circle className="pm-ring-value" cx="60" cy="60" r={radius} style={{strokeDasharray:circumference,strokeDashoffset:circumference*(1-ratio)}}/></svg>
  <span><strong>{label}</strong><small>para hoy</small></span>
 </div>;
}
