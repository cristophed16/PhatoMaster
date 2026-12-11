import React,{useEffect,useRef,useState} from 'react';
import {ArrowDown,ArrowUp,BarChart3,BookOpen,Check,Cherry,ChevronDown,ChevronRight,Droplet,Filter,Flower2,Leaf,Play,Sprout,ShoppingBasket,History,Music,Paintbrush,Volume2,X} from 'lucide-react';
import {gardenStageLabel,gardenPriorities,sortGardenMaturity} from '../core/progressGarden.js';
import {reasonLabel} from '../core/errorReasons.js';
import './progress-garden.css';
import './garden-scenes.css';
import GardenPlant from './GardenPlant.jsx';
import {GoldCoin} from './GoldCoin.jsx';
import {GARDEN_SCENES,GARDEN_SPECIES,equippedGardenPlant} from '../core/gardenNursery.js';
import GardenBackdrop from './GardenBackdrop.jsx';
import ScenePreviewSound from './ScenePreviewSound.jsx';
import {gardenAudioPrefs,gardenSfx,onGardenAudioChange,setGardenAudio,setGardenScene,startGardenSound,stopGardenSound} from './garden-audio.js';
import {gardenSoundEvent} from '../core/gardenSoundEvents.js';
const SOUND_SNAPSHOT='pm-garden-sound-snapshot';
import {GARDEN_LORE} from './garden-lore.js';
import {SPECIALTY_TARGET,specialtyTrackOfPlant} from '../core/specialtyMastery.js';

const beds=[['enam','ENAM'],['crimed','CRIMED'],['library','Otros libros']];
const count=(n,s,p)=>n+' '+(n===1?s:p);
const reading=(row)=>row.sample>=3?row.errors+' de '+row.sample+' con error':row.sample?'Muestra breve · '+row.errors+'/'+row.sample+' con error':'Sin respuestas recientes';

function GardenScene(){
 return <div className="pg-landscape" aria-hidden="true">
  <svg viewBox="0 0 530 260" focusable="false">
   <path d="M64 233h421M113 233v-78a147 103 0 0 1 294 0v78M132 233v-76a128 86 0 0 1 256 0v76M260 52v181M113 151h294M99 245h315" fill="none" stroke="currentColor" opacity=".36"/>
   <path d="M149 231 260 158l111 73M186 231l74-48 74 48" fill="none" stroke="currentColor" opacity=".24"/>
  </svg>
  <div className="pg-header-specimen pg-header-lavender"><GardenPlant id="lavender" stage={4} animate={false}/></div>
  <div className="pg-header-specimen pg-header-ceibo"><GardenPlant id="ceibo" stage={4} animate={false}/></div>
  <div className="pg-header-specimen pg-header-bonsai"><GardenPlant id="moon-bonsai" stage={4} animate={false}/></div>
 </div>;
}

const nurseryTiers={selecta:'Selecta',reserva:'Reserva',coleccion:'Colección',singular:'Singular',logro:'Logros'};
// Plantas de logro: no se compran; muestran cuánto falta en su especialidad.
function EarnGoal({species,wallet}){
 const track=specialtyTrackOfPlant(species.id),have=Math.min(SPECIALTY_TARGET,wallet.specialties?.[track?.id]||0);
 return <small className="pg-nursery-goal" aria-label={'Acierta '+SPECIALTY_TARGET+' preguntas distintas de '+(track?.name||'')+'. Llevas '+have+'.'}>
  <span>{track?.name} · {have}/{SPECIALTY_TARGET}</span>
  <span className="pg-goal-bar" aria-hidden="true"><i style={{width:Math.round(have/SPECIALTY_TARGET*100)+'%'}}/></span>
 </small>;
}
const coins=n=>n.toLocaleString('es-PE');
const sceneStatus=(s,wallet)=>s.id===wallet.scene?'eq':wallet.scenes.has(s.id)?'own':wallet.balance>=s.price?'avail':'poor';
const sceneLabel={eq:'Equipado',own:'Desbloqueado',avail:'500',poor:'500'};
// Pestaña «Fondos» del vivero: vista previa con sonido, leyenda, cuadrícula y compra con confirmación.
function ScenesPanel({wallet,onGardenAction,preview}){
 const [sel,setSel]=useState(wallet.scene);
 const [confirm,setConfirm]=useState(false);
 const [busy,setBusy]=useState(false);
 const [wake,setWake]=useState({x:0,y:0,tick:0});
 const scene=GARDEN_SCENES.find(s=>s.id===sel)||GARDEN_SCENES[0];
 const status=sceneStatus(scene,wallet);
 async function run(action){
  if(busy)return;
  setBusy(true);
  try{await onGardenAction(action);}finally{setBusy(false);setConfirm(false);}
 }
 return <>
    <div className="pg-scenes-stage">
    <button type="button" className="pg-scenes-preview" aria-label={'Despertar el paisaje '+scene.name} onClick={event=>{
     const rect=event.currentTarget.getBoundingClientRect();
     const x=event.clientX?event.clientX-rect.left:rect.width/2;
     const y=event.clientY?event.clientY-rect.top:rect.height/2;
     setWake(current=>({x,y,tick:current.tick+1}));
    }}>
     <GardenBackdrop scene={scene.id}/>
     {preview&&<GardenPlant id={preview.id} stage={preview.stage} animate={false}/>}
     <span className="pg-scenes-tag">Vista previa</span>
     {wake.tick>0&&<span key={wake.tick} className="pg-scenes-wake" style={{left:wake.x,top:wake.y}} aria-hidden="true"><i/><i/><i/><i/></span>}
    </button>
    <ScenePreviewSound scene={scene.id}/>
    </div>
    <blockquote className="pg-scenes-legend" aria-live="polite">
     <p>{scene.legend}</p>
    </blockquote>
    <ul className="pg-scenes-grid">{GARDEN_SCENES.map(s=>{
     const st=sceneStatus(s,wallet);
     return <li key={s.id}><button type="button" aria-pressed={sel===s.id} onClick={()=>{setSel(s.id);setConfirm(false);}}>
      <span className="pg-scenes-tile"><GardenBackdrop scene={s.id}/></span>
      <strong>{s.name}</strong>
      <small data-status={st}>{st==='eq'&&<Check size={13} aria-hidden="true"/>}{(st==='avail'||st==='poor')&&<GoldCoin size={14}/>}{sceneLabel[st]}{(st==='avail'||st==='poor')&&<span className="pg-sr"> monedas</span>}</small>
     </button></li>;
    })}</ul>
    {confirm?<div className="pg-scenes-confirm" role="group" aria-labelledby="pg-scenes-confirm-title">
     <p id="pg-scenes-confirm-title"><strong>¿Comprar {scene.name}?</strong> Se descontarán {scene.price} monedas.</p>
     <p className="pg-scenes-balance">Saldo <span>{coins(wallet.balance)} → {coins(wallet.balance-scene.price)}</span></p>
     <div className="pg-scenes-actions">
      <button type="button" autoFocus onClick={()=>setConfirm(false)}>Cancelar</button>
      <button type="button" className="pg-scenes-primary" disabled={busy} onClick={()=>run({kind:'buy-scene',id:scene.id})}>{busy?'Comprando…':'Comprar'}</button>
     </div>
    </div>:<div className="pg-scenes-actions">
     {status==='eq'&&<button type="button" className="pg-scenes-primary" disabled><Check size={16} aria-hidden="true"/> Equipado en tu jardín</button>}
     {status==='own'&&<button type="button" className="pg-scenes-primary" disabled={busy} onClick={()=>run({kind:'equip-scene',id:scene.id})}>Equipar {scene.name}</button>}
     {status==='avail'&&<button type="button" className="pg-scenes-primary" onClick={()=>setConfirm(true)}><GoldCoin size={20}/> Comprar por {scene.price}</button>}
     {status==='poor'&&<><button type="button" className="pg-scenes-primary" disabled>Saldo insuficiente</button><p className="pg-scenes-hint">Te faltan {coins(scene.price-wallet.balance)} monedas. Gánalas respondiendo y repasando.</p></>}
    </div>}
 </>;
}
function Nursery({wallet,onGardenAction,preview:scenePreview}){
 const [busy,setBusy]=useState(null);
 const [open,setOpen]=useState(false);
 const [tab,setTab]=useState('plants');

 const switchTab=key=>{if(key===tab)return;setTab(key);sheet.current?.scrollTo?.({top:0,behavior:'smooth'});};

 const [filter,setFilter]=useState('all');
 const [previewId,setPreviewId]=useState(null);
 const previewDialog=useRef(null),sheet=useRef(null);
 const visible=GARDEN_SPECIES.filter(s=>filter==='all'||(filter==='owned'?wallet.owned.has(s.id):filter==='buy'?!wallet.owned.has(s.id)&&!s.earn&&s.price>0:s.tier===filter));
 useEffect(()=>{
  const d=sheet.current;
  if(!d)return;
  if(open&&!d.open)d.showModal();
  else if(!open&&d.open)d.close();
 },[open]);
 const preview=GARDEN_SPECIES.find(s=>s.id===previewId);
 const lore=preview&&GARDEN_LORE[preview.id];
 useEffect(()=>{
  const dialog=previewDialog.current;
  if(!dialog)return;
  if(previewId&&!dialog.open)dialog.showModal();
  else if(!previewId&&dialog.open)dialog.close();
 },[previewId]);
 async function buy(id){
  if(busy)return;
  setBusy(id);
  try{await onGardenAction({kind:'buy',id});}finally{setBusy(null);}
 }
 const balance=wallet.balance.toLocaleString('es-PE');
 return <>
  <button type="button" className="pg-nursery-open" aria-haspopup="dialog" aria-label={'Vivero · '+balance+(wallet.balance===1?' moneda de oro':' monedas de oro')} title="Vivero" onClick={()=>{setTab('plants');setOpen(true);}}><ShoppingBasket size={19} aria-hidden="true"/><span aria-hidden="true"><GoldCoin size={13}/>{balance}</span></button>
  <dialog ref={sheet} className="pg-scenes-dialog pg-nursery-dialog" aria-labelledby="pg-nursery-title" onCancel={event=>{event.preventDefault();if(!previewId)setOpen(false);}} onClose={()=>setOpen(false)} onClick={event=>{if(event.target===event.currentTarget)setOpen(false);}}>
   {open&&<div className="pg-scenes-sheet pg-shop">
    <header className="pg-scenes-head">
     <h2 id="pg-nursery-title" className="pg-sr">Vivero</h2>

     <div className="pg-shop-tabs" role="tablist" aria-label="Secciones del vivero" data-tab={tab}>
      {[['plants','Plantas',Sprout],['scenes','Fondos',Paintbrush]].map(([key,label,Icon])=><button type="button" role="tab" key={key} id={'pg-tab-'+key} aria-selected={tab===key} aria-controls="pg-shop-panel" onClick={()=>switchTab(key)}><Icon size={16} aria-hidden="true"/>{label}</button>)}

     </div>
     <b className="pg-wallet" aria-live="polite"><GoldCoin size={22}/><span>{balance}<span className="pg-sr"> {wallet.balance===1?'moneda de oro':'monedas de oro'}</span></span></b>
     <button type="button" className="pg-scenes-close" aria-label="Cerrar vivero" onClick={()=>setOpen(false)}><X size={19} aria-hidden="true"/></button>
    </header>

    <div className="pg-shop-panel" id="pg-shop-panel" key={tab} data-from={tab==='scenes'?'right':'left'} role="tabpanel" aria-labelledby={'pg-tab-'+tab}>

    {tab==='scenes'?<ScenesPanel wallet={wallet} onGardenAction={onGardenAction} preview={scenePreview}/>:<div className="pg-nursery">
    <div className="pg-nursery-filter pg-filter" role="group" aria-label="Filtrar plantas">
     {[['all','Todas'],['buy','Disponibles'],['owned','Mías'],['logro','Logros'],['selecta','Selecta'],['reserva','Reserva'],['coleccion','Colección'],['singular','Singular']].map(([key,label])=><button type="button" key={key} aria-pressed={filter===key} onClick={()=>setFilter(key)}>{label}</button>)}
    </div>
    <ul>{visible.map(s=>{
     const owned=wallet.owned.has(s.id);
     return <li key={s.id} data-tier={s.tier||'incluida'} data-locked={s.earn&&!owned||undefined}>
      <button type="button" className="pg-nursery-art" aria-haspopup="dialog" aria-label={'Ver ficha de '+s.name} title="Ver ficha" onClick={()=>setPreviewId(s.id)}><GardenPlant id={s.id} stage={4} animate={false}/></button>
      <strong>{s.name}</strong>
      <div className="pg-nursery-actions">
       {s.earn?(owned?<small className="pg-nursery-own"><Check size={14} aria-hidden="true"/>Ganada</small>:<EarnGoal species={s} wallet={wallet}/>):owned?<small className="pg-nursery-own"><Check size={14} aria-hidden="true"/>Tuya</small>:<button type="button" disabled={!!busy||wallet.balance<s.price} onClick={()=>buy(s.id)} aria-label={'Comprar '+s.name+' por '+s.price+' monedas de oro'}>{busy===s.id?'…':<><GoldCoin size={17}/><span>{s.price}</span></>}</button>}
      </div>
     </li>;
    })}</ul>
    {!visible.length&&<p className="pg-nursery-empty">Nada por aquí todavía.</p>}
    </div>}
    </div>
   </div>}
  </dialog>
  <dialog ref={previewDialog} className="pg-preview-dialog" aria-labelledby="pg-preview-title" onCancel={event=>{event.preventDefault();setPreviewId(null);}} onClose={()=>setPreviewId(null)} onClick={event=>{if(event.target===event.currentTarget)setPreviewId(null);}}>
   {preview&&lore&&<div className="pg-preview-layout">
    <div className="pg-preview-art">
     <button type="button" className="pg-preview-close" aria-label="Cerrar ficha" onClick={()=>setPreviewId(null)}><X size={19} aria-hidden="true"/></button>
     <span className="pg-preview-overline">FICHA DEL VIVERO</span>
     <GardenPlant key={'preview-'+preview.id} id={preview.id} stage={4} animate={false}/>
     <span className="pg-preview-stage">Vista adulta</span>
    </div>
    <div className="pg-preview-copy">
     <span className="pg-preview-kicker">{nurseryTiers[preview.tier]||'Variedad inicial'}</span>
     <h2 id="pg-preview-title">{preview.name}</h2>
     <section className="pg-preview-story" aria-labelledby="pg-preview-story-title">
      <h3 id="pg-preview-story-title"><Leaf size={17} aria-hidden="true"/> Leyenda del jardín</h3>
      <p>{lore.legend}</p>
     </section>
     <section className="pg-preview-history" aria-labelledby="pg-preview-history-title">
      <h3 id="pg-preview-history-title"><BookOpen size={17} aria-hidden="true"/> {lore.historyLabel}</h3>
      <p>{lore.history}</p>
     </section>
     <p className="pg-preview-note">Los usos tradicionales son contexto histórico, no una recomendación ni prueba de eficacia.</p>
     <div className="pg-preview-actions">
      <button type="button" className="pg-preview-back" onClick={()=>setPreviewId(null)}>Volver al vivero</button>
      {preview.earn?<button type="button" disabled className="pg-preview-buy">{wallet.owned.has(preview.id)?'Ganada':Math.min(SPECIALTY_TARGET,wallet.specialties?.[specialtyTrackOfPlant(preview.id)?.id]||0)+'/'+SPECIALTY_TARGET+' aciertos'}</button>:wallet.owned.has(preview.id)?<button type="button" disabled className="pg-preview-buy">{preview.price?'En tu colección':'Incluida'}</button>:<button type="button" disabled={!!busy||wallet.balance<preview.price} className="pg-preview-buy" onClick={()=>buy(preview.id)}>{busy===preview.id?'Comprando…':wallet.balance<preview.price?'Te faltan monedas':<><GoldCoin size={20}/><span>Comprar · {preview.price}</span></>}</button>}
     </div>
    </div>
   </div>}
  </dialog>
 </>;
}

export default function ProgressGarden({rows,onStudy,onLibrary,onRapidHistory,children,selected,onSelect,wallet,onGardenAction:saveGardenAction}){
 const [audio,setAudio]=useState(gardenAudioPrefs);
 useEffect(()=>onGardenAudioChange(setAudio),[]);
 useEffect(()=>{startGardenSound(wallet.scene);return stopGardenSound;},[]);
 useEffect(()=>{setGardenScene(wallet.scene);},[wallet.scene]);
 const earnedIds=GARDEN_SPECIES.filter(s=>s.earn&&wallet.owned.has(s.id)).map(s=>s.id);
 const soundKey=rows.map(r=>r.key+':'+r.stage+(r.needsWater?'w':'')).join('|')+'#'+earnedIds.join(',');
 useEffect(()=>{
  if(!rows.length)return;
  let prev=null;
  try{prev=JSON.parse(localStorage.getItem(SOUND_SNAPSHOT)||'null');}catch{}
  const {event,snapshot}=gardenSoundEvent(prev,rows,earnedIds);
  try{localStorage.setItem(SOUND_SNAPSHOT,JSON.stringify(snapshot));}catch{}
  if(!event)return;
  const timer=setTimeout(()=>gardenSfx(event),700);
  return ()=>clearTimeout(timer);
 },[soundKey]);
 async function onGardenAction(action){
  const ok=await saveGardenAction(action);
  if(ok)gardenSfx(action.kind);
  return ok;
 }
 const [bed,setBed]=useState('all');
 const [maturityOrder,setMaturityOrder]=useState('desc');
 const detail=useRef(null),followDetail=useRef(false);
 const current=rows.find(row=>row.key===selected);
 const priorities=gardenPriorities(rows);
 const bedsWithPlants=beds.filter(([key])=>rows.some(row=>row.bank===key));
 const groups=bed==='all'?bedsWithPlants:bedsWithPlants.filter(([key])=>key===bed);
 const showcase=current||[...rows].sort((a,b)=>b.stage-a.stage)[0];
 const tint=GARDEN_SCENES.find(s=>s.id===wallet.scene)?.tint;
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
 return <div className="pg" data-scene={wallet.scene||'clasico'}>
  <header className="pg-hero">{wallet.scene&&wallet.scene!=='clasico'&&<GardenBackdrop scene={wallet.scene} className="pg-hero-scene"/>}
   <GardenScene/>
   <div className="pg-audio" role="group" aria-label="Vivero y sonido del jardín">
    <Nursery wallet={wallet} onGardenAction={onGardenAction} preview={showcase&&{id:equippedGardenPlant(showcase,wallet),stage:showcase.stage}}/>
    <button type="button" aria-pressed={audio.music} aria-label="Música" title={audio.music?'Apagar música':'Encender música'} onClick={()=>setGardenAudio('music',!audio.music)}><Music size={19} aria-hidden="true"/></button>
    <button type="button" aria-pressed={audio.sound} aria-label="Sonidos del jardín" title={audio.sound?'Apagar sonidos':'Encender sonidos'} onClick={()=>setGardenAudio('sound',!audio.sound)}><Volume2 size={20} aria-hidden="true"/></button>
   </div>
   <div className="pg-heading"><h1>Jardín del progreso</h1>
   {rows.length?<p className="pg-stats">{[['fruit',Cherry,rows.filter(r=>r.stage===4).length,'con fruto','con fruto'],['plots',Sprout,rows.length,'parcela','parcelas'],['water',Droplet,rows.filter(r=>r.needsWater).length,'necesita agua','necesitan agua']].filter(([tone,,n])=>tone!=='water'||n).map(([tone,Icon,n,one,many])=><span key={tone} data-tone={tone} title={n+' '+(n===1?one:many)}><Icon size={15} aria-hidden="true"/><b>{n}</b><small> {n===1?one:many}</small></span>)}</p>:<p>Aquí crecerán tus especialidades.</p>}</div>
  </header>
  {rows.length?<><section className="pg-today" aria-labelledby="pg-priority-title">
   <div className="pg-section-title"><Droplet size={20} aria-hidden="true"/><h2 id="pg-priority-title">Qué estudiar hoy</h2></div>
   {priorities.length?<ul>{priorities.map(row=><li key={row.key}><button type="button" data-tone={row.wilted?'urgent':row.needsWater?'water':'study'} onClick={()=>open(row)}>
    <i className="pg-today-mark" aria-hidden="true"><GardenPlant stage={row.stage} id={equippedGardenPlant(row,wallet)} animate={false}/>{row.needsWater&&<Droplet className="pg-today-drop" size={13}/>}</i>
    <strong>{row.title} <small>{beds.find(([key])=>key===row.bank)?.[1]}</small></strong>
    <span>{row.wilted?'Riego urgente · 3 de 5 aciertos':row.needsWater?'Riego · 3 de 5 aciertos':row.reassess?'Lista para madurar':row.overdue?count(row.overdue,'repaso pendiente','repasos pendientes'):row.topic&&row.errors?row.topic.title:row.stale?'Hace dos semanas o más':'Conviene reforzar'}</span>
    <small>{row.sample>=3?reading(row):row.needsWater?'Necesita agua':'Muestra breve'}</small>
    <ChevronRight className="pg-today-go" size={18} aria-hidden="true"/>
   </button></li>)}</ul>:<p>{rows.some(row=>row.covered)?'Por ahora no hay temas prioritarios. Puedes seguir sembrando.':'Responde tus primeras preguntas para que aparezcan sugerencias.'}</p>}
  </section>
  {current&&<section className="pg-detail" tabIndex={-1} ref={detail} aria-label={'Progreso en '+current.title}>
   <div className="pg-stage"><GardenBackdrop scene={wallet.scene}/><GardenPlant key={current.key+equippedGardenPlant(current,wallet)+current.stage} stage={current.stage} id={equippedGardenPlant(current,wallet)} ambient/></div>
   <div className="pg-detail-copy"><h2>{current.title}</h2><p><strong>{gardenStageLabel(current.stage,equippedGardenPlant(current,wallet))}</strong> · {current.covered}/{current.total} respondidas {current.needsWater&&<span className={current.wilted?'pg-water pg-water-urgent':'pg-water'}><Droplet size={15} aria-hidden="true"/><span className="pg-sr">{current.wilted?'Riego urgente':'Necesita agua'}</span></span>}</p>
    {current.sample>0&&<p>{reading(current)}{current.topic&&<> · {current.topic.title}{current.commonReason&&' («'+reasonLabel(current.commonReason)+'»)'}</>}</p>}
    {current.needsWater&&<p>Acierta al menos 3 de 5 para regarla.</p>}
    {current.stage===3&&(current.reassess?<p>Completa un repaso de este banco para dar fruto.</p>:<p>El repaso de maduración se abre 24 h después de llegar a la mitad del banco.</p>)}
   </div>
   <div className="pg-detail-actions">
    <label>Planta<select value={wallet.owned.has(wallet.ledger.potted[current.key]?.id)?wallet.ledger.potted[current.key].id:''} onChange={e=>onGardenAction({kind:'plant',key:current.key,id:e.target.value||null})}>
     <option value="">Automática</option>{GARDEN_SPECIES.filter(s=>wallet.owned.has(s.id)).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}
    </select></label>
    <button type="button" className="primary pg-study" onClick={()=>onStudy(current.key)}><Play size={16} aria-hidden="true"/>{current.needsWater?'Regar':current.reassess?'Repasar para madurar':current.covered?'Repasar':'Empezar'}</button>
   </div>
  </section>}
  <section className="pg-field" aria-labelledby="pg-field-title" style={tint?{'--pg-scene-tint':tint}:undefined}>
   <button type="button" className="pg-sort-toggle" aria-pressed={maturityOrder==='desc'} aria-label={maturityOrder==='desc'?'Orden: de mayor a menor maduración. Cambiar a menor a mayor':'Orden: de menor a mayor maduración. Cambiar a mayor a menor'} title={maturityOrder==='desc'?'Ordenar de menor a mayor':'Ordenar de mayor a menor'} onClick={()=>setMaturityOrder(order=>order==='desc'?'asc':'desc')}><Filter size={17} aria-hidden="true"/><span className="pg-sort-direction" aria-hidden="true">{maturityOrder==='desc'?<ArrowDown size={11}/>:<ArrowUp size={11}/>}</span></button>
   <header className="pg-field-top"><div className="pg-section-title"><Sprout size={20} aria-hidden="true"/><h2 id="pg-field-title">Mis parcelas</h2></div>
    <div className="pg-field-tools">
     {bedsWithPlants.length>1&&<div className="pg-filter" role="group" aria-label="Filtrar por banco">{[['all','Todos'],...bedsWithPlants].map(([key,label])=><button type="button" key={key} aria-pressed={bed===key} onClick={()=>setBed(key)}>{label}</button>)}</div>}
    </div>
   </header>
   {groups.map(([key,label])=>{
    const plants=sortGardenMaturity(rows.filter(row=>row.bank===key),maturityOrder);
    return <section className="pg-bed" key={key} aria-label={label}>
     <h3>{label} <span>{plants.length}</span></h3>
     <ul>{plants.map((row,i)=><li key={row.key}><button type="button" className="pg-plot" aria-pressed={current?.key===row.key} onClick={()=>open(row)} style={{'--garden-delay':Math.min(i,8)*39+'ms'}}>
      <span className="pg-vignette">{row.needsWater&&<Droplet className={row.wilted?'pg-thirst pg-thirst-urgent':'pg-thirst'} size={16} aria-hidden="true"/>}<GardenPlant key={equippedGardenPlant(row,wallet)+row.stage} stage={row.stage} id={equippedGardenPlant(row,wallet)}/></span>
      <strong>{row.title}</strong><span className="pg-state">{gardenStageLabel(row.stage,equippedGardenPlant(row,wallet))}{row.needsWater&&<span className="pg-sr"> · {row.wilted?'Riego urgente':'Necesita agua'}</span>}</span>
     </button></li>)}</ul>
    </section>;
   })}
  </section>
  <details className="pg-key"><summary><Flower2 size={18} aria-hidden="true"/> Cómo crecen las plantas y cómo ganar monedas <ChevronDown className="pg-disclosure-icon" size={16} aria-hidden="true"/></summary><ol><li>Sin sembrar: menos del 5 % del banco respondido.</li><li>Brote: al responder el 5 % del banco.</li><li>En crecimiento: al responder el 25 %.</li><li>En flor o con capullos, según la planta: al responder la mitad del banco.</li><li>Con fruto: un día después de llegar a la mitad, aprueba un repaso del mismo banco. Meta: 3 de 5 aciertos (60 % si el banco es más corto).</li></ol><p>La gotita aparece 24 horas después de sembrar o del último riego aprobado. Para quitarla, acierta al menos 3 de 5 en «Regar». A las 72 horas la gotita cambia de color y la parcela sube en las recomendaciones. No pierdes lo avanzado.</p>
   <h3 className="pg-coins-title"><GoldCoin size={20}/> Cómo ganar monedas</h3>
   <ul className="pg-coins">
    <li><span className="pg-coin-gain"><GoldCoin size={18}/>+1</span><span><strong>Estudio:</strong> por tu primer acierto en cada pregunta.</span></li>
    <li><span className="pg-coin-gain"><GoldCoin size={18}/>+1</span><span><strong>Duelos:</strong> por cada acierto.</span></li>
    <li><span className="pg-coin-gain"><GoldCoin size={18}/>+1</span><span><strong>Racha en duelos:</strong> extra cada 3 aciertos seguidos.</span></li>
    <li><span className="pg-coin-gain"><GoldCoin size={18}/>+3</span><span><strong>Estrellas:</strong> al terminar una sesión de 5 preguntas o más, una moneda por estrella: ★★★ todas bien, ★★ 70 %, ★ 50 %.</span></li>
   </ul>
   <p className="pg-coins-note">Las monedas de un duelo se suman cuando la partida termina y al menos dos personas responden.</p>
  </details>
  </>:<div className="pg-empty"><Leaf size={24} aria-hidden="true"/><h2>Todavía no hay parcelas</h2><p>Añade un banco a tu biblioteca para sembrar la primera.</p><button type="button" className="primary" onClick={onLibrary}><BookOpen size={17} aria-hidden="true"/> Abrir biblioteca</button></div>}
  <details className="pg-analytics"><summary><BarChart3 size={18} aria-hidden="true"/> Ver estadísticas e historial <ChevronDown className="pg-disclosure-icon" size={16} aria-hidden="true"/></summary>{onRapidHistory&&<div className="pg-rapid-history"><button type="button" onClick={onRapidHistory}><History size={16} aria-hidden="true"/> Historial de repasos rápidos</button></div>}{children}</details>
 </div>;
}
