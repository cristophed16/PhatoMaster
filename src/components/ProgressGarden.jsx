import {GARDEN_ENAM_LONG_ROUND,gardenEnamRoundInfo} from '../core/gardenEnamReview.js';
import React,{useEffect,useId,useRef,useState} from 'react';
import {ArrowDown,ArrowUp,BarChart3,Gauge,BookOpen,Check,ChevronDown,Droplet,Filter,Flower2,Leaf,Sprout,ShoppingBasket,History,Music,Paintbrush,Volume2,X} from 'lucide-react';
import {gardenStageLabel,sortGardenMaturity} from '../core/progressGarden.js';
import './progress-garden.css';
import './garden-scenes.css';
import GardenPlant from './GardenPlant.jsx';
import {GoldCoin} from './GoldCoin.jsx';
import {GARDEN_SCENES,GARDEN_SPECIES,equippedGardenPlant,gardenPlantDate} from '../core/gardenNursery.js';
import GardenBackdrop from './GardenBackdrop.jsx';
import ScenePreviewSound from './ScenePreviewSound.jsx';
import {gardenAudioPrefs,gardenSfx,onGardenAudioChange,setGardenAudio,setGardenScene,startGardenSound,stopGardenSound} from './garden-audio.js';
import {gardenSoundEvent} from '../core/gardenSoundEvents.js';
const SOUND_SNAPSHOT='pm-garden-sound-snapshot';
import {GARDEN_LORE} from './garden-lore.js';
import {SPECIALTY_TARGET,specialtyTrackOfPlant} from '../core/specialtyMastery.js';

const beds=[['enam','ENAM'],['crimed','CRIMED'],['library','Otros libros']];

function gardenReasons(row){
 const reason=(n,one,many)=>n>0?n+' '+(n===1?one:many):null;
 return [
  reason(row.recurrentErrors,'error recurrente','errores recurrentes'),
  reason(row.fsrsDueCount,'repaso pendiente','repasos pendientes'),
  reason(row.highConfidenceErrors,'error con alta confianza','errores con alta confianza'),
  reason(row.lowRetentionCount,'conocimiento con baja retención','conocimientos con baja retención'),
  reason(row.lowConfidenceCorrect,'acierto con duda','aciertos con duda'),
 ].filter(Boolean);
}

function GardenScene({rows,wallet}){
 const plants=[...rows].filter(row=>row.stage>=0).sort((a,b)=>b.stage-a.stage).slice(0,3);
 return <div className="pg-landscape" aria-hidden="true">
  <svg viewBox="0 0 530 260" focusable="false">
   <path d="M64 233h421M113 233v-78a147 103 0 0 1 294 0v78M132 233v-76a128 86 0 0 1 256 0v76M260 52v181M113 151h294M99 245h315" fill="none" stroke="currentColor" opacity=".36"/>
   <path d="M149 231 260 158l111 73M186 231l74-48 74 48" fill="none" stroke="currentColor" opacity=".24"/>
  </svg>
  {plants.length?plants.map((row,index)=><div key={row.key} className={`pg-header-specimen pg-header-owned pg-header-owned-${plants.length} pg-header-owned-${index}`}><GardenPlant id={equippedGardenPlant(row,wallet)} stage={row.stage} animate={false}/></div>):<><div className="pg-header-specimen pg-header-lavender"><GardenPlant id="lavender" stage={4} animate={false}/></div><div className="pg-header-specimen pg-header-ceibo"><GardenPlant id="ceibo" stage={4} animate={false}/></div><div className="pg-header-specimen pg-header-bonsai"><GardenPlant id="moon-bonsai" stage={4} animate={false}/></div></>}
 </div>;
}

const nurseryTiers={selecta:'Selecta',reserva:'Reserva',coleccion:'Colección',singular:'Singular',logro:'Logros'};
// Plantas de logro: no se compran; muestran cuánto falta en su especialidad.
function PlantAwardStatus({species,wallet}){
 const reward=wallet.plantRewards?.find(r=>r.plant===species.id);
 if(!wallet.owned.has(species.id))return reward?.pending?<small className="pg-nursery-own">{gardenPlantDate(reward.earnedAt)?'Ganada el '+gardenPlantDate(reward.earnedAt):'Lista para desbloquear'}</small>:<EarnGoal species={species} wallet={wallet}/>;
 const date=gardenPlantDate(reward?.claimedAt??reward?.earnedAt);
 return <small className="pg-nursery-own"><Check size={14} aria-hidden="true"/>{date?(reward?.claimedAt?'Desbloqueada el ':'Ganada el ')+date:'Ganada'}</small>;
}
function EarnGoal({species,wallet}){
 const track=specialtyTrackOfPlant(species.id),have=Math.min(SPECIALTY_TARGET,wallet.specialties?.[track?.id]||0);
 return <small className="pg-nursery-goal" aria-label={'Acierta '+SPECIALTY_TARGET+' preguntas distintas de '+(track?.name||'')+'. Llevas '+have+'.'}>
  <span>{track?.name} · {have}/{SPECIALTY_TARGET}</span>
  <span className="pg-goal-bar" aria-hidden="true"><i style={{width:Math.round(have/SPECIALTY_TARGET*100)+'%'}}/></span>
 </small>;
}
function PlantPicker({row,wallet,onChange}){
 const [open,setOpen]=useState(false),dialog=useRef(null),trigger=useRef(null);
 const currentId=equippedGardenPlant(row,wallet),current=GARDEN_SPECIES.find(s=>s.id===currentId);
 const plantStage=Math.max(0,row.stage);
 useEffect(()=>{
  if(!open)return;
  const el=dialog.current;
  if(!el.open)el.showModal();
  el.querySelector('[aria-selected=true]')?.focus();
  return ()=>{if(el.open)el.close();};
 },[open]);
 function close(){
  dialog.current?.close();
  setOpen(false);
  trigger.current?.focus({preventScroll:true});
 }
 const choose=id=>{onChange({kind:'plant',key:row.key,id});close();};
 function move(e){
  const options=[...e.currentTarget.querySelectorAll('[role=option]')];
  const i=options.indexOf(e.target);
  if(i<0)return;
  if(!['Home','End','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  const cols=window.getComputedStyle(e.currentTarget).gridTemplateColumns.split(' ').length;
  const next={Home:0,End:options.length-1,ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-cols,ArrowDown:i+cols}[e.key];
  if(next!==undefined){e.preventDefault();options[next]?.focus();}
 }
 return <div className="pg-plant-picker">
  <span className="pg-sr" id="pg-plant-picker-label">Planta para {row.title}</span>
  <button type="button" ref={trigger} className="pg-plant-current" aria-haspopup="dialog" aria-expanded={open} aria-label={'Elegir planta para '+row.title+' · '+current?.name} onClick={()=>setOpen(v=>!v)}>
   <GardenPlant id={currentId} stage={plantStage} animate={false}/><span>{current?.name}</span><ChevronDown size={17} aria-hidden="true"/>
  </button>
  {open&&<dialog ref={dialog} className="pg-plant-popover" aria-labelledby="pg-plant-picker-label"
   onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
   <header><h3>Mis plantas</h3><button type="button" aria-label="Cerrar selector de plantas" onClick={close}><X size={19} aria-hidden="true"/></button></header>
   <div className="pg-plant-options" role="listbox" onKeyDown={move} aria-label={'Plantas disponibles para '+row.title}>
    {GARDEN_SPECIES.filter(s=>wallet.owned.has(s.id)).map(s=><button type="button" role="option" tabIndex={currentId===s.id?0:-1} aria-selected={currentId===s.id} key={s.id} onClick={()=>choose(s.id)}><span className="pg-plant-option-art"><GardenPlant id={s.id} stage={plantStage} animate={false}/></span><strong>{s.name}</strong></button>)}
   </div>
  </dialog>}
 </div>;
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

 const switchTab=key=>{if(key===tab)return;setTab(key);sheet.current?.scrollTo?.({top:0,behavior:'instant'});};

 const [filter,setFilter]=useState('all');
 const [previewId,setPreviewId]=useState(null);
 const previewDialog=useRef(null),sheet=useRef(null);
 const waiting=new Set((wallet.plantRewards||[]).filter(r=>r.pending).map(r=>r.plant));
 const badge=waiting.size;
 const pendingLabel=badge===1?'1 planta por desbloquear':badge+' plantas por desbloquear';
 const visible=GARDEN_SPECIES.filter(s=>filter==='all'||(filter==='owned'?wallet.owned.has(s.id):filter==='buy'?!wallet.owned.has(s.id)&&!s.earn&&s.price>0:s.tier===filter));
 if(filter==='logro')visible.sort((a,b)=>Number(waiting.has(b.id))-Number(waiting.has(a.id)));
 useEffect(()=>{
  const d=sheet.current;
  if(!d)return;
  if(open&&!d.open)d.showModal();
  else if(!open&&d.open)d.close();
 },[open]);
 const preview=GARDEN_SPECIES.find(s=>s.id===previewId);
 const lore=preview&&GARDEN_LORE[preview.id];
 const previewReward=preview?.earn?wallet.plantRewards?.find(r=>r.plant===preview.id):null;
 useEffect(()=>{
  const dialog=previewDialog.current;
  if(!dialog)return;
  if(previewId&&!dialog.open)dialog.showModal();
  else if(!previewId&&dialog.open)dialog.close();
 },[previewId]);
 async function buy(id,kind='buy'){
  if(busy)return;
  setBusy(id);
  try{await onGardenAction({kind,id});}finally{setBusy(null);}
 }
 const balance=wallet.balance.toLocaleString('es-PE');
 return <>
  <button type="button" className="pg-nursery-open" aria-haspopup="dialog" aria-label={'Vivero · '+balance+(wallet.balance===1?' moneda de oro':' monedas de oro')+(badge?' · '+pendingLabel:'')} title="Vivero" onClick={()=>{setTab('plants');if(badge)setFilter('logro');setOpen(true);}}><ShoppingBasket size={19} aria-hidden="true"/><span aria-hidden="true"><GoldCoin size={13}/>{balance}</span>{badge>0&&<b className="pg-plant-award-count" aria-hidden="true">{badge}</b>}</button>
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
     {[['all','Todas'],['buy','Disponibles'],['owned','Mías'],['logro','Logros'],['selecta','Selecta'],['reserva','Reserva'],['coleccion','Colección'],['singular','Singular']].map(([key,label])=><button type="button" key={key} aria-pressed={filter===key} aria-label={key==='logro'&&badge?'Logros · '+pendingLabel:undefined} onClick={()=>setFilter(key)}>{label}{key==='logro'&&badge>0&&<b className="pg-plant-award-count" aria-hidden="true">{badge}</b>}</button>)}
    </div>
    <ul>{visible.map(s=>{
     const owned=wallet.owned.has(s.id);
     return <li key={s.id} data-tier={s.tier||'incluida'} data-locked={s.earn&&!owned||undefined}>
      <button type="button" className="pg-nursery-art" aria-haspopup="dialog" aria-label={'Ver ficha de '+s.name} title="Ver ficha" onClick={()=>setPreviewId(s.id)}><GardenPlant id={s.id} stage={4} animate={false}/></button>
      <strong>{s.name}</strong>
      <div className="pg-nursery-actions">
       {s.earn?<><PlantAwardStatus species={s} wallet={wallet}/>{filter==='logro'&&waiting.has(s.id)&&<button type="button" className="pg-plant-award-claim" disabled={!!busy} aria-label={'Desbloquear '+s.name} onClick={()=>void buy(s.id,'claim-plant')}>{busy===s.id?'Guardando…':'Desbloquear'}</button>}</>:owned?<small className="pg-nursery-own"><Check size={14} aria-hidden="true"/>Tuya</small>:<button type="button" disabled={!!busy||wallet.balance<s.price} onClick={()=>buy(s.id)} aria-label={'Comprar '+s.name+' por '+s.price+' monedas de oro'}>{busy===s.id?'…':<><GoldCoin size={17}/><span>{s.price}</span></>}</button>}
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
     {previewReward&&(previewReward.owned||previewReward.pending)&&<div className="pg-plant-award-date">
     {gardenPlantDate(previewReward.earnedAt)&&<span>Ganada el {gardenPlantDate(previewReward.earnedAt)}</span>}
     {gardenPlantDate(previewReward.claimedAt)&&<span>Desbloqueada el {gardenPlantDate(previewReward.claimedAt)}</span>}
    </div>}
    <div className="pg-preview-actions">
      <button type="button" className="pg-preview-back" onClick={()=>setPreviewId(null)}>Volver al vivero</button>
      {preview.earn?(previewReward?.pending&&filter==='logro'?<button type="button" className="pg-preview-buy" disabled={!!busy} onClick={()=>void buy(preview.id,'claim-plant')}>{busy===preview.id?'Guardando…':'Desbloquear'}</button>:<button type="button" disabled className="pg-preview-buy">{wallet.owned.has(preview.id)?'Ganada':previewReward?.pending?'Disponible en Logros':Math.min(SPECIALTY_TARGET,wallet.specialties?.[specialtyTrackOfPlant(preview.id)?.id]||0)+'/'+SPECIALTY_TARGET+' aciertos'}</button>):wallet.owned.has(preview.id)?<button type="button" disabled className="pg-preview-buy">{preview.price?'En tu colección':'Incluida'}</button>:<button type="button" disabled={!!busy||wallet.balance<preview.price} className="pg-preview-buy" onClick={()=>buy(preview.id)}>{busy===preview.id?'Comprando…':wallet.balance<preview.price?'Te faltan monedas':<><GoldCoin size={20}/><span>Comprar · {preview.price}</span></>}</button>}
     </div>
    </div>
   </div>}
  </dialog>
 </>;
}

export default function ProgressGarden({rows,reviews,onLibrary,onRapidHistory,onStudyNeeds=()=>{},children,calibration,selected,onSelect,wallet,onGardenAction:saveGardenAction}){
 const [audio,setAudio]=useState(gardenAudioPrefs);
 useEffect(()=>onGardenAudioChange(setAudio),[]);
 useEffect(()=>{startGardenSound(wallet.scene);return stopGardenSound;},[]);
 useEffect(()=>{setGardenScene(wallet.scene);},[wallet.scene]);
 const earnedIds=GARDEN_SPECIES.filter(s=>s.earn&&wallet.owned.has(s.id)).map(s=>s.id);
 const soundKey=rows.map(r=>r.key+':'+r.stage).join('|')+'#'+earnedIds.join(',');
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
 const [openReasons,setOpenReasons]=useState(null),reasonsId=useId();
 const reasonsOpen=!!current&&openReasons===current.key;
 const reasons=current?gardenReasons(current):[];
 const currentReview=reviews?.get(current?.key);
 const firstSize=gardenEnamRoundInfo(currentReview).count;
 const roundSizes=firstSize?(gardenEnamRoundInfo(currentReview,GARDEN_ENAM_LONG_ROUND).count===GARDEN_ENAM_LONG_ROUND?[firstSize,GARDEN_ENAM_LONG_ROUND]:[firstSize]):[];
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
   <GardenScene rows={rows} wallet={wallet}/>
   <div className="pg-audio" role="group" aria-label="Vivero y sonido del jardín">
    <Nursery wallet={wallet} onGardenAction={onGardenAction} preview={showcase&&{id:equippedGardenPlant(showcase,wallet),stage:showcase.stage}}/>
    <button type="button" className="pg-audio-music" aria-pressed={audio.music} aria-label="Música" title={audio.music?'Apagar música':'Encender música'} onClick={()=>setGardenAudio('music',!audio.music)}><Music size={19} aria-hidden="true"/></button>
    <button type="button" className="pg-audio-sound" aria-pressed={audio.sound} aria-label="Ambiente y efectos de sonido" title={audio.sound?'Apagar ambiente y efectos':'Encender ambiente y efectos'} onClick={()=>setGardenAudio('sound',!audio.sound)}><Volume2 size={20} aria-hidden="true"/></button>
   </div>
   <div className="pg-heading"><h1>Jardín del progreso</h1>
   {rows.length?<p className="pg-stats"><span data-tone="plots"><Sprout size={15} aria-hidden="true"/><b>{rows.length}</b><small> {rows.length===1?'parcela':'parcelas'}</small></span><span data-tone="adult"><Flower2 size={15} aria-hidden="true"/><b>{rows.filter(r=>r.stage===4).length}</b><small> adultas</small></span></p>:<p>Aquí crecerán tus especialidades.</p>}</div>
  </header>
  {rows.length?<>{current&&<section className="pg-detail" tabIndex={-1} ref={detail} aria-label={'Progreso en '+current.title}>
   <div className="pg-stage"><GardenBackdrop scene={wallet.scene}/><GardenPlant key={current.key+equippedGardenPlant(current,wallet)+current.stage+(current.wilted?'w':'')} stage={current.stage} id={equippedGardenPlant(current,wallet)} ambient wilted={current.wilted}/></div>
   <div className="pg-detail-copy">
    <h2>{current.title}</h2>
    <div className="pg-plot-status">
     <p><span className="pg-sr">{gardenStageLabel(current.stage,equippedGardenPlant(current,wallet))}. </span><strong>{current.covered}/{current.total}</strong> respondidas</p>
     {current.wilted&&<button type="button" className="pg-plot-drop" aria-label="Ver motivos de refuerzo" aria-expanded={reasonsOpen} aria-controls={reasonsId} onClick={()=>setOpenReasons(reasonsOpen?null:current.key)}><Droplet size={17} aria-hidden="true"/></button>}
    </div>
    {current.wilted&&<ul className="pg-need-reasons" id={reasonsId} hidden={!reasonsOpen}>{(reasons.length?reasons:['Refuerzo recomendado']).map(reason=><li key={reason}>{reason}</li>)}</ul>}
   </div>
    <div className="pg-detail-actions">
    {roundSizes.length>0&&<div className="pg-study-choices" role="group" aria-label="Elegir cantidad de preguntas del ENAM">{roundSizes.map(count=><button type="button" className="pg-review-needs" key={count} aria-label={`Estudiar ${count} ${count===1?'pregunta':'preguntas'} del ENAM en ${current.title}`} onClick={()=>onStudyNeeds(current,count)}><BookOpen size={17} aria-hidden="true"/><span>{count}</span></button>)}</div>}
    <PlantPicker row={current} wallet={wallet} onChange={onGardenAction}/>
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
     <span className="pg-vignette"><GardenPlant key={equippedGardenPlant(row,wallet)+row.stage+(row.wilted?'w':'')} stage={row.stage} id={equippedGardenPlant(row,wallet)} wilted={row.wilted} plotAligned/></span>
      <strong>{row.title}</strong><span className="pg-state">{gardenStageLabel(row.stage,equippedGardenPlant(row,wallet))}</span>
     </button>{row.wilted&&current?.key!==row.key&&<button type="button" className="pg-thirst-button" aria-label={'Ver motivos de refuerzo en '+row.title} onClick={()=>{setOpenReasons(row.key);open(row);}}><Droplet size={16} aria-hidden="true"/></button>}</li>)}</ul>
    </section>;
   })}
  </section>
  <details className="pg-key"><summary><Flower2 size={18} aria-hidden="true"/> Crecimiento y colección <ChevronDown className="pg-disclosure-icon" size={16} aria-hidden="true"/></summary><ol><li>Sin sembrar: menos del 5 % del banco respondido.</li><li>Brote: al responder el 5 % del banco.</li><li>En crecimiento: al responder el 25 %.</li><li>En flor o con capullos, según la planta: al responder la mitad del banco.</li><li>Adulta: al responder el 80 % del banco. Esta etapa se conserva durante los descansos.</li></ol><p>La gota azul señala las especialidades que conviene repasar primero. Tócala para ver por qué. Reforzar esos conocimientos actualiza la alerta sin cambiar la etapa de crecimiento ni las compras.</p>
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
  {calibration&&<details className="pg-analytics pg-calibration"><summary><Gauge size={18} aria-hidden="true"/> Calibración de tu confianza <ChevronDown className="pg-disclosure-icon" size={16} aria-hidden="true"/></summary>{calibration}</details>}
  <details className="pg-analytics"><summary><BarChart3 size={18} aria-hidden="true"/> Ver estadísticas e historial <ChevronDown className="pg-disclosure-icon" size={16} aria-hidden="true"/></summary>{onRapidHistory&&<div className="pg-rapid-history"><button type="button" onClick={onRapidHistory}><History size={16} aria-hidden="true"/> Historial de repasos rápidos</button></div>}{children}</details>
 </div>;
}
