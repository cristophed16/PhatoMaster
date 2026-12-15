import React,{useMemo,useState} from 'react';
import {Activity,BookOpen,ChevronDown,ChartNoAxesCombined,FileQuestion,Play,RotateCcw,Shuffle,Swords,Timer,Stethoscope,ScanSearch,ClipboardList,ArrowRight} from 'lucide-react';
import {categoriesIn} from '../core/enam.js';
import {SPECIALTY_TRACKS,specialtyOfQuestion} from '../core/specialtyMastery.js';
import {accountTimeZone} from '../core/accountTime.js';
import {reviewDay} from '../core/errorBank.js';
import GardenPlant from './GardenPlant.jsx';
import GardenBackdrop from './GardenBackdrop.jsx';
import {equippedGardenPlant} from '../core/gardenNursery.js';

const dateLabel=new Intl.DateTimeFormat('es-PE',{weekday:'long',day:'numeric',month:'long'});
const weekLabel=new Intl.DateTimeFormat('es-PE',{weekday:'short',timeZone:'UTC'});
const chartMetrics=[
 ['answered','Respondidas'],['errors','Fallos'],['accuracy','Precisión'],['highConfidence','Alta confianza'],
];

function buildWeekActivity(data,now=Date.now()){
 const timezone=accountTimeZone(data),today=reviewDay(now,timezone),dayMs=Date.parse(`${today}T00:00:00Z`);
 if(!Number.isFinite(dayMs))return {days:[],activeDays:0,total:0};
 const days=Array.from({length:7},(_,index)=>{
  const date=new Date(dayMs-(6-index)*86400000),day=reviewDay(date,'UTC');
  return {day,label:weekLabel.format(date).replace(/\.$/,''),count:0};
 });
 const dayCounts=new Map(days.map(({day})=>[day,0])),seen=new Set(),current=Number(now);
 for(const attempt of data?.attempts||[]){
  const at=Date.parse(attempt?.at),id=attempt?.id||`${attempt?.questionId||''}:${attempt?.at||''}`;
  if(!attempt?.questionId||typeof attempt.correct!=='boolean'||!Number.isFinite(at)||at>current||seen.has(id))continue;
  seen.add(id);const day=reviewDay(at,timezone);
  if(dayCounts.has(day))dayCounts.set(day,dayCounts.get(day)+1);
 }
 for(const item of days)item.count=dayCounts.get(item.day)||0;
 return {days,activeDays:days.filter(item=>item.count>0).length,total:days.reduce((sum,item)=>sum+item.count,0)};
}

export default function StudyHome({data,metrics,gardenRows=[],gardenWallet,duelInvites=[],crimedVisible,due,errorCount,session,resume,go,configure,recommendation,onRecommend,onSimulation,onInterleaved}){
 const [morePaths,setMorePaths]=useState(false);
 const total=data.questions.length;
 const explored=new Set(data.attempts.map(a=>a.questionId)).size;
 const remaining=session?Math.max(0,session.queue.length-session.index):0;
 const pending=(due||0)+(errorCount||0);
 const today=dateLabel.format(new Date());
 const [chartMetric,setChartMetric]=useState('answered');
 const topic=recommendation?.kind==='weak'?recommendation.title.replace(/^Refuerza\s+/i,''):recommendation?.kind==='due'?'Repaso de hoy':recommendation?.kind==='explore'?'Pase de visita':'Preguntas nuevas';
 const plots=gardenRows.filter(row=>row.stage>=0);
 const showcase=[...plots].sort((a,b)=>b.stage-a.stage)[0];
 const plant=showcase&&gardenWallet?equippedGardenPlant(showcase,gardenWallet):null;
 const resultRows=useMemo(()=>{
  const specialties=new Map(SPECIALTY_TRACKS.map(({id,name})=>[id,name]));
  const questionSpecialty=new Map();
  for(const question of data.questions||[])if(question?.id&&!questionSpecialty.has(question.id))questionSpecialty.set(question.id,specialtyOfQuestion(question));
  const firstResults=new Map();
  for(const attempt of data.attempts||[]){
   if(!attempt?.questionId||attempt.atelierAnticipation===true)continue;
   const specialty=questionSpecialty.get(attempt.questionId);
   if(!specialties.has(specialty))continue;
   const at=Date.parse(attempt.at),prior=firstResults.get(attempt.questionId);
   if(!prior||(Number.isFinite(at)&&(!Number.isFinite(prior.at)||at<prior.at)))firstResults.set(attempt.questionId,{specialty,correct:attempt.correct===true,highConfidence:attempt.retrospectiveConfidence==='verySure'||Number.isFinite(attempt.confidence)&&attempt.confidence>=80,at:Number.isFinite(at)?at:null});
  }
  const specialtyResults=new Map();
  for(const {specialty,correct,highConfidence} of firstResults.values()){
   const result=specialtyResults.get(specialty)||{correct:0,errors:0,highConfidenceErrors:0,total:0};
   result.total++;if(correct)result.correct++;else{result.errors++;if(highConfidence)result.highConfidenceErrors++;}
   specialtyResults.set(specialty,result);
  }
  return [...specialtyResults].map(([id,result])=>({id,label:specialties.get(id),...result,pct:Math.round(result.correct/result.total*100)})).sort((a,b)=>b.total-a.total||a.label.localeCompare(b.label,'es'));
 },[data.questions,data.attempts]);
 const chartRows=useMemo(()=>{
  const measure=row=>chartMetric==='errors'?row.errors:chartMetric==='accuracy'?row.pct:chartMetric==='highConfidence'?row.highConfidenceErrors:row.total;
  const maximum=Math.max(0,...resultRows.map(measure));
  return resultRows.map(row=>{
   const value=measure(row),bar=chartMetric==='accuracy'?value:maximum?value/maximum*100:0;
   const summary=chartMetric==='errors'?`${value} ${value===1?'fallo':'fallos'} · ${row.total} respondidas`:chartMetric==='accuracy'?`${value}% · ${row.correct}/${row.total} aciertos`:chartMetric==='highConfidence'?`${value} ${value===1?'fallo':'fallos'} con alta confianza · ${row.errors} fallos`:`${value} ${value===1?'pregunta':'preguntas'} · ${row.correct}/${row.total} aciertos`;
   return {...row,value,bar,summary};
  }).sort((a,b)=>chartMetric==='accuracy'?a.value-b.value||b.total-a.total||a.label.localeCompare(b.label,'es'):b.value-a.value||b.total-a.total||a.label.localeCompare(b.label,'es'));
 },[resultRows,chartMetric]);
 const week=useMemo(()=>buildWeekActivity(data),[data.attempts,data.settings?.reviewZone]);
 const paths=[
  ['book','Biblioteca','Elige un capítulo',()=>go('library')],
  ['file','Solo claves','Práctica directa',()=>configure('exam')],
  ['timer','Repaso rápido','Claves frecuentes',()=>go('quick-review')],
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
    <ProgressRing value={session?session.index:Math.min(pending,20)} max={session?session.queue.length:20} label={session?remaining:pending}/>
    <div className="pm-glass-next-copy">
     <p className="pm-glass-eyebrow">{session?'SESIÓN PAUSADA':'SESIÓN DE HOY'}</p>
     <h2 id="pm-next-title">{session?'Retoma donde quedaste':recommendation?.detail||'Continúa con el tema recomendado'}</h2>
     <p>{session?`${remaining} ${remaining===1?'pregunta pendiente':'preguntas pendientes'}`:`${due||0} ${due===1?'repaso':'repasos'} · ${errorCount||0} ${errorCount===1?'error':'errores'} por revisar`}</p>
     <button type="button" className="pm-glass-primary" onClick={()=>session?resume():onRecommend()}><Play size={17} aria-hidden="true"/><span className="pm-glass-action-label">{session?<>Continuar<span className="pm-sr-only"> sesión</span></>:'Empezar'}</span></button>
    </div>
   </section>
   <section className="pm-glass-card pm-glass-streak" aria-labelledby="pm-streak-title">
    <header className="pm-glass-streak-heading"><span className="pm-glass-icon pm-tone-coral"><Activity size={19} aria-hidden="true"/></span><h2 id="pm-streak-title">Racha</h2></header>
    <div className="pm-glass-streak-summary"><strong>{metrics?.streak||0}<small>{metrics?.streak===1?' día':' días'}</small></strong><span>{week.activeDays} {week.activeDays===1?'día activo':'días activos'} · {week.total} {week.total===1?'respuesta':'respuestas'} esta semana</span></div>
    <figure className="pm-glass-week-activity" aria-label={`Actividad de los últimos siete días: ${week.days.map(day=>`${day.label}, ${day.count}`).join('; ')}`}>
     <figcaption>Respuestas · últimos 7 días</figcaption>
     <ol>{week.days.map(day=><li key={day.day} title={`${day.label}: ${day.count} ${day.count===1?'respuesta':'respuestas'}`}>
      <span className="pm-week-count">{day.count}</span><span className={`pm-week-bar${day.count?'':' is-empty'}`}><i style={{height:`${day.count?Math.max(12,day.count/Math.max(1,...week.days.map(item=>item.count))*100):5}%`}}/></span><span className="pm-week-day">{day.label}</span>
     </li>)}</ol>
    </figure>
   </section>
   <section className="pm-glass-card pm-glass-errors">
    <span className="pm-glass-icon"><RotateCcw size={19} aria-hidden="true"/></span>
    <strong>{errorCount||0}</strong><span>{errorCount===1?'error por resolver':'errores por resolver'}</span>
    <button type="button" className="pm-glass-text-link" onClick={()=>go('errors')}>Abrir banco de errores<span className="pm-sr-only"> Revisar errores</span></button>
   </section>
   <section className="pm-glass-card pm-glass-challenge">
    <span className="pm-glass-icon"><Swords size={19} aria-hidden="true"/></span>
    <strong>{duelInvites.length?`${duelInvites.length} ${duelInvites.length===1?'reto pendiente':'retos pendientes'}`:'Duelos con amigos'}</strong>
    <span>{duelInvites.length>1?'Tienes invitaciones por revisar':duelInvites.length?'Tienes una invitación por revisar':'Reta a un amigo o revisa tus partidas'}</span>
    <button type="button" className="pm-glass-text-link" onClick={()=>go('duels')}>Ver duelos</button>
   </section>
   <button type="button" className="pm-glass-garden" onClick={()=>go('stats')} aria-label="Abrir jardín del progreso">
    {showcase&&gardenWallet?<><GardenBackdrop scene={gardenWallet.scene||'clasico'}/><span className="pm-glass-garden-plant"><GardenPlant id={plant} stage={showcase.stage} animate={false}/></span><span className="pm-glass-garden-title">Jardín · {plots.length} {plots.length===1?'parcela':'parcelas'}</span></>:<><span className="pm-glass-garden-title">Jardín del progreso</span><span className="pm-glass-garden-empty">Tus plantas aparecerán aquí al añadir un libro.</span></>}
   </button>
  </div>
  <section className="pm-home-global" aria-label="Simulacro y rendimiento global">
   <button type="button" className="pm-home-simulation" onClick={onSimulation}>
    <span className="pm-home-simulation-icon"><ClipboardList size={23} aria-hidden="true"/></span>
    <span className="pm-home-simulation-copy"><small>Evaluación ENAM</small><strong>Simulacro</strong><span>Inicia una evaluación o consulta tu historial.</span><b>Entrar al simulacro <ArrowRight size={16} aria-hidden="true"/></b></span>
   </button>
   <section className="pm-home-specialty-chart" aria-labelledby="pm-home-specialty-title">
    <header><span><ChartNoAxesCombined size={18} aria-hidden="true"/><h2 id="pm-home-specialty-title">Resultados por especialidad</h2></span><small>Primer intento · global</small></header>
    {resultRows.length>0&&<div className="pm-home-chart-filters" role="group" aria-label="Medir resultados por">
     {chartMetrics.map(([id,label])=><button key={id} type="button" aria-pressed={chartMetric===id} onClick={()=>setChartMetric(id)}>{label}</button>)}
    </div>}
    {chartRows.length?<ul>{chartRows.map(row=><li key={row.id}>
     <div><strong>{row.label}</strong><span>{row.summary}</span></div>
     <progress value={row.bar} max="100" aria-label={`${row.label}: ${row.summary}`}/>
    </li>)}</ul>:<p>Aún no hay respuestas clasificadas por especialidad.</p>}
   </section>
  </section>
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
