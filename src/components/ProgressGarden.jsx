import React,{useEffect,useRef,useState} from 'react';
import {BarChart3,BookOpen,ChevronDown,Droplet,Flower2,Leaf,Play,Sprout,ShoppingBasket} from 'lucide-react';
import {gardenStageLabel,gardenPriorities} from '../core/progressGarden.js';
import {reasonLabel} from '../core/errorReasons.js';
import './progress-garden.css';
import GardenPlant from './GardenPlant.jsx';
import {GoldCoin} from './GoldCoin.jsx';
import {GARDEN_SPECIES,equippedGardenPlant} from '../core/gardenNursery.js';

const beds=[['enam','ENAM'],['crimed','CRIMED'],['library','Otros libros']];
const count=(n,s,p)=>n+' '+(n===1?s:p);
const reading=(row)=>row.sample>=3?row.errors+' de '+row.sample+' con error':row.sample?'Muestra breve · '+row.errors+'/'+row.sample+' con error':'Sin respuestas recientes';

function GardenScene(){
 return <svg className="pg-landscape" viewBox="0 0 560 260" aria-hidden="true" focusable="false">
  <g fill="none" stroke="currentColor" strokeWidth="1">
   <path opacity=".30" d="M155 230V130C155 67 211 29 302 29s146 38 146 101v100M171 230V131C171 76 220 43 302 43s130 33 130 88v99M302 43v188M221 61v170M383 61v170M171 124h261M171 179h261M101 231h393M121 239h350"/>
   <path opacity=".24" d="M156 118l66-52m-65 74l65-53m163-12l43 37m-46-17l46 34M196 230l104-55 106 55m-73-28l-51 28"/>
   <circle opacity=".37" cx="305" cy="118" r="59"/><path opacity=".37" d="M305 48v8m0 124v8m-70-70h8m124 0h8"/>
  </g>
  <g className="pg-header-plant" stroke="#203d33" strokeWidth="1.5" strokeLinejoin="round">
   <path fill="none" stroke="#b7cb91" strokeWidth="3" d="M299 201c-14-45-6-86 24-120m-29 91c-18-20-30-30-52-34m59 50c21-17 32-22 57-29m-56-35c17-14 31-18 47-17"/>
   <path fill="#89bb45" d="M299 176c-12-35-36-48-68-43 13 26 39 41 68 43Z"/>
   <path fill="#429353" d="M301 189c11-28 34-40 65-33-14 25-38 37-65 33Z"/>
   <path fill="#9cce50" d="M302 127c5-23 28-33 53-25-10 17-29 27-53 25Z"/>
   <path fill="#61a742" d="M296 151c-24-17-32-35-27-57 21 12 31 31 27 57Z"/>
   <path fill="#b8d651" d="M313 98c-2-22 8-36 27-42 1 17-10 33-27 42Z"/>
   <path fill="none" stroke="#d5dfa5" d="M299 176l-57-37m61 48l54-27m-54-33l42-20m-51 42l-20-46m40-6l22-35"/>
   <path fill="#bb6738" d="M266 201h69l-9 31c-15 5-36 5-51 0Z"/><ellipse fill="#4f2f28" cx="300" cy="201" rx="34.5" ry="6"/>
   <path fill="none" stroke="#b7cb91" strokeWidth="2" d="m299 201-4-14"/>
  </g>
 </svg>;
}

const nurseryTiers={selecta:'Selecta',reserva:'Reserva',coleccion:'Colección',singular:'Singular'};
function Nursery({wallet,onGardenAction}){
 const [busy,setBusy]=useState(null);
 const [filter,setFilter]=useState('all');
 const visible=GARDEN_SPECIES.filter(s=>filter==='all'||filter==='owned'&&wallet.owned.has(s.id)||s.tier===filter);
 async function buy(id){
  if(busy)return;
  setBusy(id);
  try{await onGardenAction({kind:'buy',id});}finally{setBusy(null);}
 }
 return <details className="pg-nursery">
  <summary><ShoppingBasket size={19} aria-hidden="true"/><span>Vivero</span><b className="pg-wallet" aria-live="polite"><GoldCoin size={24}/><span>{wallet.balance.toLocaleString('es-PE')}<span className="pg-sr"> {wallet.balance===1?'moneda de oro':'monedas de oro'}</span></span></b><ChevronDown className="pg-disclosure-icon pg-nursery-chevron" size={16} aria-hidden="true"/></summary>
  <p>Estudio: +1 por tu primer acierto en cada pregunta. Duelos: +1 por acierto y +1 extra cada 3 seguidos. La partida debe terminar y al menos dos personas deben responder.</p>
  <div className="pg-nursery-filter pg-filter" role="group" aria-label="Ver variedades del vivero">
   {[['all','Todas'],...Object.entries(nurseryTiers),['owned','Mis plantas']].map(([key,label])=><button type="button" key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{label}</button>)}
  </div>
  <ul>{visible.map(s=>{
   const owned=wallet.owned.has(s.id);
   return <li key={s.id} data-tier={s.tier||'incluida'}>
    <div className="pg-nursery-art"><GardenPlant id={s.id} stage={4} animate={false}/></div>
    <strong>{s.name}</strong>
    {s.tier&&<span className="pg-nursery-tier">{nurseryTiers[s.tier]}</span>}
    {owned?<small>{s.price?'En tu colección':'Incluida'}</small>:<button type="button" disabled={!!busy||wallet.balance<s.price} onClick={()=>buy(s.id)} aria-label={'Comprar '+s.name+' por '+s.price+' monedas de oro'}>{busy===s.id?'Comprando…':<><GoldCoin size={21}/><span>{s.price}</span></>}</button>}
   </li>;
  })}</ul>
 </details>;
}

export default function ProgressGarden({rows,onStudy,onLibrary,children,selected,onSelect,wallet,onGardenAction}){
 const [bed,setBed]=useState('all');
 const detail=useRef(null),followDetail=useRef(false);
 const current=rows.find(row=>row.key===selected);
 const priorities=gardenPriorities(rows);
 const bedsWithPlants=beds.filter(([key])=>rows.some(row=>row.bank===key));
 const groups=bed==='all'?bedsWithPlants:bedsWithPlants.filter(([key])=>key===bed);
 function open(row){
  if(current?.key===row.key){detail.current?.focus({preventScroll:true});detail.current?.scrollIntoView({block:'nearest'});return;}
  followDetail.current=true;onSelect(row.key);
 }
 useEffect(()=>{
  if(!current||!followDetail.current)return;
  followDetail.current=false;
  detail.current?.focus({preventScroll:true});
  detail.current?.scrollIntoView({block:'nearest'});
 },[current?.key]);
 return <div className="pg">
  <header className="pg-hero">
   <GardenScene/>
   <div className="pg-heading"><h1>Jardín del progreso</h1>
   <p>{rows.length?count(rows.filter(r=>r.stage===4).length,'parcela con fruto','parcelas con fruto')+' · '+count(rows.filter(r=>r.needsWater).length,'necesita agua','necesitan agua'):'Aquí crecerán tus especialidades.'}</p></div>
  </header>
  <Nursery wallet={wallet} onGardenAction={onGardenAction}/>
  {rows.length?<><section className="pg-today" aria-labelledby="pg-priority-title">
   <div className="pg-section-title"><Droplet size={20} aria-hidden="true"/><h2 id="pg-priority-title">Qué estudiar hoy</h2></div>
   {priorities.length?<ul>{priorities.map(row=><li key={row.key}><button type="button" onClick={()=>open(row)}>
    <strong>{row.title} <small>{beds.find(([key])=>key===row.bank)?.[1]}</small></strong>
    <span>{row.wilted?'Riego urgente · 3 de 5 aciertos':row.needsWater?'Riego · 3 de 5 aciertos':row.reassess?'Lista para madurar':row.overdue?count(row.overdue,'repaso pendiente','repasos pendientes'):row.topic&&row.errors?row.topic.title:row.stale?'Hace dos semanas o más':'Conviene reforzar'}</span>
    <small>{row.sample>=3?reading(row):row.needsWater?'Necesita agua':'Muestra breve'}</small>
   </button></li>)}</ul>:<p>{rows.some(row=>row.covered)?'Por ahora no hay temas prioritarios. Puedes seguir sembrando.':'Responde tus primeras preguntas para que aparezcan sugerencias.'}</p>}
  </section>
  {current&&<section className="pg-detail" tabIndex={-1} ref={detail} aria-label={'Progreso en '+current.title}>
   <GardenPlant key={current.key+equippedGardenPlant(current,wallet)+current.stage} stage={current.stage} id={equippedGardenPlant(current,wallet)} ambient/>
   <div className="pg-detail-copy"><h2>{current.title}</h2><p><strong>{gardenStageLabel(current.stage,equippedGardenPlant(current,wallet))}</strong> · {current.covered}/{current.total} respondidas {current.needsWater&&<span className={current.wilted?'pg-water pg-water-urgent':'pg-water'}><Droplet size={15} aria-hidden="true"/><span className="pg-sr">{current.wilted?'Riego urgente':'Necesita agua'}</span></span>}</p>
    {current.sample>0&&<p>{reading(current)}{current.topic&&<> · {current.topic.title}{current.commonReason&&' («'+reasonLabel(current.commonReason)+'»)'}</>}</p>}
    {current.needsWater&&<p>Acierta al menos 3 de 5 para regarla.</p>}
    {current.stage===3&&(current.reassess?<p>Completa un repaso de este banco para dar fruto.</p>:<p>El repaso de maduración se abre 24 h después de completar el banco.</p>)}
   </div>
   <div className="pg-detail-actions">
    <label>Planta<select value={wallet.owned.has(wallet.ledger.potted[current.key]?.id)?wallet.ledger.potted[current.key].id:''} onChange={e=>onGardenAction({kind:'plant',key:current.key,id:e.target.value||null})}>
     <option value="">Automática</option>{GARDEN_SPECIES.filter(s=>wallet.owned.has(s.id)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
    </select></label>
    <button type="button" className="primary pg-study" onClick={()=>onStudy(current.key)}><Play size={16} aria-hidden="true"/>{current.needsWater?'Regar':current.reassess?'Repasar para madurar':current.covered?'Repasar':'Empezar'}</button>
   </div>
  </section>}
  <section className="pg-field" aria-labelledby="pg-field-title">
   <header className="pg-field-top"><div className="pg-section-title"><Sprout size={20} aria-hidden="true"/><h2 id="pg-field-title">Mis parcelas</h2></div>
    {bedsWithPlants.length>1&&<div className="pg-filter" role="group" aria-label="Filtrar por banco">{[['all','Todos'],...bedsWithPlants].map(([key,label])=><button type="button" key={key} aria-pressed={bed===key} onClick={()=>setBed(key)}>{label}</button>)}</div>}
   </header>
   {groups.map(([key,label])=>{
    const plants=rows.filter(row=>row.bank===key);
    return <section className="pg-bed" key={key} aria-label={label}>
     <h3>{label} <span>{plants.length}</span></h3>
     <ul>{plants.map((row,i)=><li key={row.key}><button type="button" className="pg-plot" aria-pressed={current?.key===row.key} onClick={()=>open(row)} style={{'--garden-delay':Math.min(i,8)*39+'ms'}}>
      <span className="pg-vignette">{row.needsWater&&<Droplet className={row.wilted?'pg-thirst pg-thirst-urgent':'pg-thirst'} size={16} aria-hidden="true"/>}<GardenPlant key={equippedGardenPlant(row,wallet)+row.stage} stage={row.stage} id={equippedGardenPlant(row,wallet)}/></span>
      <strong>{row.title}</strong><span className="pg-state">{gardenStageLabel(row.stage,equippedGardenPlant(row,wallet))}{row.needsWater&&<span className="pg-sr"> · {row.wilted?'Riego urgente':'Necesita agua'}</span>}</span>
     </button></li>)}</ul>
    </section>;
   })}
  </section>
  <details className="pg-key"><summary><Flower2 size={18} aria-hidden="true"/> Cómo crecen las plantas <ChevronDown className="pg-disclosure-icon" size={16} aria-hidden="true"/></summary><ol><li>Sin sembrar: ninguna pregunta.</li><li>Brote: primeras respuestas.</li><li>En crecimiento: al menos la mitad del banco.</li><li>En flor o con capullos, según la planta: todas respondidas.</li><li>Con fruto: aprobaste el repaso del mismo banco, iniciado al menos 24 h después de completarlo. Meta: 3 de 5 aciertos (60 % si el banco es más corto).</li></ol><p>La gotita aparece 24 horas después de sembrar o del último riego aprobado. Para quitarla, acierta al menos 3 de 5 en «Regar». A las 72 horas la gotita cambia de color y la parcela sube en las recomendaciones. No pierdes lo avanzado.</p></details>
  </>:<div className="pg-empty"><Leaf size={24} aria-hidden="true"/><h2>Todavía no hay parcelas</h2><p>Añade un banco a tu biblioteca para sembrar la primera.</p><button type="button" className="primary" onClick={onLibrary}><BookOpen size={17} aria-hidden="true"/> Abrir biblioteca</button></div>}
  <details className="pg-analytics"><summary><BarChart3 size={18} aria-hidden="true"/> Ver estadísticas e historial <ChevronDown className="pg-disclosure-icon" size={16} aria-hidden="true"/></summary>{children}</details>
 </div>;
}
