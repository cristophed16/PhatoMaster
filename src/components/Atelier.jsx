import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowLeft,Maximize2,X} from 'lucide-react';
import {atelierProgress} from '../core/atelier.js';
import {editAtelier,recordAtelierCompletions} from '../core/atelierLedger.js';
import {ATELIER_COLLECTIONS,ATELIER_SCENES,ATELIER_SCULPTURES,atelierImage,sculptureById} from '../core/atelierCatalog.js';
import {GoldCoin} from './GoldCoin.jsx';
import './atelier.css';

const PHASES={1:'Fase I · Bloque',2:'Fase II · Silueta',3:'Fase III · Tallado',4:'Fase IV · Refinado',5:'Fase V · Obra final'};
const CONSERVATION={impecable:'Impecable',limpieza:'Necesita limpieza',restauracion:'Necesita restauración'};
const collectionName=id=>ATELIER_COLLECTIONS.find(([c])=>c===id)?.[1]||'';
const pct=n=>n==null?'—':n.toLocaleString('es-PE',{maximumFractionDigits:1})+'\u00a0%';
const plural=(n,one,many)=>n+' '+(n===1?one:many);
const dateLabel=at=>at?new Intl.DateTimeFormat('es-PE',{dateStyle:'medium'}).format(new Date(at)):'—';
const SEEN_KEY='pm-atelier-visto';

function stateLine(s){
 if(s.status==='sin-evaluar')return 'Sin evaluar';
 if(s.status==='sin-errores'&&!s.finalUnlocked)return 'Sin errores registrados';
 if(s.finalUnlocked)return s.conservation==='impecable'?(s.P?plural(s.P,'error nuevo','errores nuevos'):'Obra terminada'):CONSERVATION[s.conservation];
 return plural(s.P,'error pendiente','errores pendientes');
}
const imagePhase=s=>s.phase||1;

/** Imagen de una obra en su fase, con la capa de conservación reutilizable (CSS, sin otra imagen). */
function Work({id,phase,conservation,alt,reveal,eager}){
 return <div className={'at-work'+(conservation&&conservation!=='impecable'?' at-dust at-dust-'+conservation:'')+(reveal?' at-reveal':'')}>
  {reveal&&<img className="at-work-before" src={atelierImage(id,reveal)} alt="" aria-hidden="true" loading="lazy" decoding="async"/>}
  <img src={atelierImage(id,phase)} alt={alt} loading={eager?'eager':'lazy'} decoding="async" width="480" height="600"/>
 </div>;
}

function Dialog({label,onClose,children,className=''}){
 const box=useRef(null),back=useRef(null);
 useEffect(()=>{
  back.current=document.activeElement;box.current?.focus();
  const key=e=>{if(e.key==='Escape'){e.preventDefault();onClose();}};
  document.addEventListener('keydown',key);
  return()=>{document.removeEventListener('keydown',key);back.current?.focus?.();};
 },[]);
 return <div className="at-overlay" onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <div className={'at-dialog '+className} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={box}>
   <button type="button" className="at-close" onClick={onClose} aria-label="Cerrar"><X size={18} aria-hidden="true"/></button>
   {children}
  </div>
 </div>;
}

function Zoom({id,onClose}){
 const s=sculptureById.get(id);
 const [frame,setFrame]=useState(s.retrato?'retrato':'detalle');
 return <Dialog label={'Ampliar '+s.name} onClose={onClose} className="at-zoom">
  <div className="at-zoom-head"><h2>{s.name}</h2><p>{s.author}{s.period&&' · '+s.period}</p></div>
  <div className="at-zoom-stage"><img src={atelierImage(id,frame)} alt={s.name+(frame==='retrato'?', retrato':', obra completa')} decoding="async"/></div>
  {s.retrato&&<div className="at-seg" role="group" aria-label="Encuadre">
   <button type="button" aria-pressed={frame==='retrato'} onClick={()=>setFrame('retrato')}>Retrato</button>
   <button type="button" aria-pressed={frame==='detalle'} onClick={()=>setFrame('detalle')}>Obra completa</button>
  </div>}
 </Dialog>;
}

function Chart({history}){
 if(history.length<3)return null;
 const pts=history.slice(-30),w=320,h=96;
 const xy=pts.map((p,i)=>[pts.length===1?w:i*w/(pts.length-1),h-6-(p.E?p.S/p.E:0)*(h-12)]);
 return <figure className="at-chart"><figcaption>Evolución de errores superados</figcaption>
  <svg viewBox={'0 0 '+w+' '+h} role="img" aria-label={'De '+pct(pts[0].E?Math.floor(pts[0].S*1000/pts[0].E)/10:0)+' a '+pct(Math.floor(pts.at(-1).S*1000/Math.max(1,pts.at(-1).E))/10)+' en '+pts.length+' días con actividad'}>
   <path d={'M0 '+(h-1)+'H'+w} className="at-chart-base"/>
   <polyline points={xy.map(p=>p.join(',')).join(' ')}/>
  </svg>
 </figure>;
}

function Ficha({spec,owned,onClose,onStudy,onEdit,busy}){
 const s=sculptureById.get(spec.sculpture);
 const [zoom,setZoom]=useState(false);
 const options=ATELIER_SCULPTURES.filter(x=>x.ready&&owned.has('sculpture:'+x.id));
 const act=spec.action==='Contemplar'||!spec.P?()=>setZoom(true):()=>onStudy(spec.id);
 return <Dialog label={'Ficha de '+s.name+' en '+spec.name} onClose={onClose} className="at-ficha">
  <div className="at-ficha-art">
   <button type="button" className="at-ficha-image" onClick={()=>setZoom(true)} aria-label={'Ampliar '+s.name}>
    <Work id={s.id} phase={imagePhase(spec)} conservation={spec.conservation} alt={s.name+', '+(PHASES[spec.phase]||'sin evaluar')} eager/>
    <span className="at-chip"><Maximize2 size={14} aria-hidden="true"/>Ampliar</span>
   </button>
  </div>
  <div className="at-ficha-copy">
   <p className="at-eyebrow">{collectionName(s.collection)}</p>
   <h2>{s.name}</h2>
   <p className="at-allegory">Alegoría de {s.allegory.toLowerCase()}</p>
   <p className="at-note">{[s.author,s.period].filter(Boolean).join(' · ')}{s.note&&<><br/>{s.note}</>}</p>
   <div className="at-rule"/>
   <h3 className="at-spec">{spec.name}</h3>
   <p className="at-pills"><span className="at-pill at-pill-dark">{PHASES[spec.phase]||'Sin fase'}</span>{spec.conservation&&<span className="at-pill">{CONSERVATION[spec.conservation]}</span>}</p>
   {spec.E>0?<>
    <div className="at-meter"><span>Errores superados</span><strong>{spec.S} de {spec.E} · {pct(spec.percent)}</strong></div>
    <div className="at-bar" role="progressbar" aria-label="Errores superados" aria-valuemin={0} aria-valuemax={spec.E} aria-valuenow={spec.S}><i style={{width:(spec.S/spec.E*100)+'%'}}/></div>
   </>:<p className="at-quiet">{spec.status==='sin-evaluar'?'Todavía no has respondido preguntas de esta especialidad.':'Has respondido preguntas, pero no tienes errores registrados. Eso no equivale a dominar la especialidad.'}</p>}
   <dl className="at-stats">
    <div><dt>Errores únicos históricos</dt><dd>{spec.E}</dd></div>
    <div><dt>Pendientes</dt><dd>{spec.P}</dd></div>
    <div><dt>Superados</dt><dd>{spec.S}</dd></div>
    <div><dt>Preguntas evaluadas</dt><dd>{spec.evaluated}</dd></div>
    <div><dt>Error en primeros intentos</dt><dd>{spec.firstAttemptErrorRate==null?'—':pct(Math.round(spec.firstAttemptErrorRate*1000)/10)}</dd></div>
    <div><dt>Primera finalización</dt><dd>{dateLabel(spec.completedAt)}</dd></div>
    <div><dt>Restauraciones completas</dt><dd>{spec.restorations}</dd></div>
   </dl>
   {spec.topics.length>0&&<><h4 className="at-mini">Temas con más errores pendientes</h4><ol className="at-topics">{spec.topics.map(t=><li key={t.title}>{t.title||'Sin capítulo'} <small>{t.pending}</small></li>)}</ol></>}
   <Chart history={spec.history}/>
   {spec.finalUnlocked&&<p className="at-disclaimer">Una obra terminada significa que superaste todos los errores que registraste en esta especialidad. No es una certificación de dominio de toda la disciplina.</p>}
   {spec.conservation&&spec.conservation!=='impecable'&&<p className="at-quiet">Tu obra necesita algunos cuidados. Su forma está intacta: resolver los errores pendientes le devolverá el brillo.</p>}
   <div className="at-actions">
    {spec.action&&<button type="button" className="at-primary" disabled={busy} onClick={act}>{spec.action}</button>}
    <label className="at-select">Obra en esta especialidad<select value={spec.sculpture} disabled={busy} onChange={e=>onEdit({kind:'equip',specialty:spec.id,id:e.target.value})}>
     {options.map(o=><option key={o.id} value={o.id}>{o.name}</option>)}
    </select></label>
   </div>
   <p className="at-quiet">Cambiar de obra conserva el progreso, la fase, la conservación y el historial.</p>
  </div>
  {zoom&&<Zoom id={s.id} onClose={()=>setZoom(false)}/>}
 </Dialog>;
}

const SORTS=[
 ['pendientes','Más errores pendientes',(a,b)=>b.P-a.P],
 ['primeros','Mayor tasa de error inicial',(a,b)=>(b.firstAttemptErrorRate??-1)-(a.firstAttemptErrorRate??-1)],
 ['cuidados','Mayor necesidad de cuidados',(a,b)=>care(b)-care(a)],
 ['alfabetico','Orden alfabético',(a,b)=>a.name.localeCompare(b.name,'es')],
 ['terminadas','Obras terminadas primero',(a,b)=>Number(b.finalUnlocked)-Number(a.finalUnlocked)],
];
function care(s){return s.conservation==='restauracion'?3:s.conservation==='limpieza'?2:s.P?1:0;}

function Taller({progress,reveal,onOpen}){
 const [sort,setSort]=useState('pendientes');
 const by=SORTS.find(([id])=>id===sort)[2];
 const active=progress.specialties.filter(s=>s.status!=='sin-evaluar'||s.finalUnlocked).sort((a,b)=>by(a,b)||a.name.localeCompare(b.name,'es'));
 const idle=progress.specialties.filter(s=>s.status==='sin-evaluar'&&!s.finalUnlocked);
 const pending=active.reduce((n,s)=>n+s.P,0);
 return <section aria-labelledby="at-taller-title">
  <div className="at-head">
   <div><p className="at-eyebrow">El taller</p><h2 id="at-taller-title">Mi taller</h2>
   <p className="at-sub">{active.length?plural(pending,'error pendiente','errores pendientes')+' · '+plural(active.filter(s=>s.finalUnlocked).length,'obra terminada','obras terminadas'):'Responde preguntas para que tus especialidades lleguen al taller.'}</p></div>
   {active.length>1&&<label className="at-select">Ordenar<select value={sort} onChange={e=>setSort(e.target.value)}>{SORTS.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>}
  </div>
  <ul className="at-grid">{active.map(s=>{
   const art=sculptureById.get(s.sculpture);
   return <li key={s.id}><button type="button" className="at-niche" onClick={()=>onOpen(s.id)} aria-label={s.name+': '+art.name+', '+(PHASES[s.phase]||'sin fase')+', '+stateLine(s)}>
    <Work id={art.id} phase={imagePhase(s)} conservation={s.conservation} alt="" reveal={reveal[s.id]}/>
    <span className="at-plinth" aria-hidden="true"/>
    <span className="at-plaque"><strong>{s.name}</strong><small>{PHASES[s.phase]||'Sin fase'}{s.E?' · '+pct(s.percent):''}</small>
     <em className={'at-state at-state-'+(s.conservation&&s.conservation!=='impecable'?'care':s.finalUnlocked?'done':s.P?'work':'idle')}>{stateLine(s)}</em></span>
   </button></li>;
  })}</ul>
  {idle.length>0&&<p className="at-quiet at-idle">Sin evaluar: {idle.map(s=>s.name).join(', ')}.</p>}
 </section>;
}

function Museo({progress,owned,scene,onScene,onZoom,busy}){
 const [filter,setFilter]=useState('todas');
 const finishedBy=new Map();
 for(const s of progress.specialties)if(s.finalUnlocked)finishedBy.set(s.sculpture,[...(finishedBy.get(s.sculpture)||[]),s]);
 const works=ATELIER_SCULPTURES.filter(s=>s.ready&&owned.has('sculpture:'+s.id))
  .filter(s=>filter==='todas'||(filter==='terminadas'?finishedBy.has(s.id):!finishedBy.has(s.id)));
 const scenes=ATELIER_SCENES.filter(x=>owned.has('scene:'+x.id));
 return <section aria-labelledby="at-museo-title">
  <div className="at-head">
   <div><p className="at-eyebrow">Sala · {ATELIER_SCENES.find(x=>x.id===scene)?.name}</p><h2 id="at-museo-title">Mi museo</h2>
   <p className="at-sub">{plural(ATELIER_SCULPTURES.filter(s=>s.ready&&owned.has('sculpture:'+s.id)).length,'obra en tu colección','obras en tu colección')} · {plural(finishedBy.size,'terminada en el taller','terminadas en el taller')}</p></div>
   {scenes.length>1&&<label className="at-select">Escenario<select value={scene} disabled={busy} onChange={e=>onScene(e.target.value)}>{scenes.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></label>}
  </div>
  <div className="at-chips" role="group" aria-label="Filtrar obras">
   {[['todas','Toda la colección'],['terminadas','Terminadas'],['coleccion','Solo adquiridas']].map(([id,label])=><button key={id} type="button" aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}
  </div>
  {works.length?<ul className="at-grid at-grid-museo">{works.map(s=>{
   const done=finishedBy.get(s.id);
   return <li key={s.id}><button type="button" className="at-niche" onClick={()=>onZoom(s.id)} aria-label={'Ampliar '+s.name}>
    <Work id={s.id} phase={5} alt=""/>
    <span className="at-plinth" aria-hidden="true"/>
    <span className="at-plaque"><strong>{s.name}</strong><small>{s.allegory}</small>
     <em className={'at-state at-state-'+(done?'done':'idle')}>{done?'Terminada en '+done.map(x=>x.name).join(', '):'En tu colección'}</em></span>
   </button></li>;
  })}</ul>:<p className="at-quiet">No hay obras con este filtro.</p>}
  <p className="at-quiet">Adquirir una obra la añade a tu colección. Terminarla depende de superar los errores de la especialidad donde la expones.</p>
 </section>;
}

function Tienda({owned,balance,onBuy,busy}){
 const [collection,setCollection]=useState('todas'),[state,setState]=useState('todas'),[order,setOrder]=useState('coleccion'),[open,setOpen]=useState(null);
 const status=s=>s.free||owned.has('sculpture:'+s.id)?'adquirida':s.ready?'disponible':'proximamente';
 // Solo se muestran obras con sus cinco fases y recursos definitivos (sin huecos ni «próximamente»).
 let list=ATELIER_SCULPTURES.filter(s=>s.ready&&(collection==='todas'||s.collection===collection)&&(state==='todas'||status(s)===state));
 if(order==='precio')list=[...list].sort((a,b)=>a.price-b.price||a.name.localeCompare(b.name,'es'));
 const scenes=ATELIER_SCENES.filter(x=>!x.free);
 return <section aria-labelledby="at-tienda-title">
  <div className="at-head"><div><p className="at-eyebrow">Catálogo de adquisiciones</p><h2 id="at-tienda-title">Tienda de esculturas</h2>
   <p className="at-sub at-balance"><GoldCoin size={18}/> {balance} monedas de oro · las compras no adelantan fases ni resuelven errores</p></div></div>
  <div className="at-filters">
   <label className="at-select">Colección<select value={collection} onChange={e=>setCollection(e.target.value)}><option value="todas">Todas</option>{ATELIER_COLLECTIONS.filter(([id])=>ATELIER_SCULPTURES.some(x=>x.ready&&x.collection===id)).map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label>
   <label className="at-select">Estado<select value={state} onChange={e=>setState(e.target.value)}><option value="todas">Todos</option><option value="disponible">Disponibles</option><option value="adquirida">Adquiridas</option></select></label>
   <label className="at-select">Orden<select value={order} onChange={e=>setOrder(e.target.value)}><option value="coleccion">Por colección</option><option value="precio">Por precio</option></select></label>
  </div>
  <ul className="at-catalog">{list.map(s=>{
   const st=status(s);
   return <li key={s.id} className="at-item">
    <div className="at-item-art">{s.ready?<Work id={s.id} phase={5} alt={s.name}/>:<div className="at-soon" aria-hidden="true"/>}</div>
    <div className="at-item-copy">
     <p className="at-eyebrow">{collectionName(s.collection)}</p>
     <h3>{s.name}</h3><p className="at-allegory">{s.allegory}</p>
     {s.ready&&<p className="at-note">{[s.author,s.period].filter(Boolean).join(' · ')}</p>}
     <div className="at-item-foot">
      {st==='adquirida'?<span className="at-owned">{s.free?'Incluida':'En tu colección'}</span>
       :st==='proximamente'?<span className="at-owned">Próximamente</span>
       :<button type="button" className="at-buy" disabled={busy||balance<s.price} onClick={()=>onBuy('sculpture',s.id)} aria-label={'Adquirir '+s.name+' por '+s.price+' monedas de oro'}><GoldCoin size={16}/>{s.price}</button>}
      {s.ready&&<button type="button" className="at-link" aria-expanded={open===s.id} onClick={()=>setOpen(open===s.id?null:s.id)}>Ver sus cinco fases</button>}
     </div>
    </div>
    {open===s.id&&<ol className="at-phases" aria-label={'Fases de '+s.name}>{[1,2,3,4,5].map(n=><li key={n}><img src={atelierImage(s.id,n)} alt={PHASES[n]} loading="lazy" decoding="async"/><small>{PHASES[n].split(' · ')[1]}</small></li>)}</ol>}
   </li>;
  })}</ul>
  <h3 className="at-mini">Escenarios del museo</h3>
  <ul className="at-scenes">{scenes.map(x=><li key={x.id}><span className={'at-scene-swatch at-swatch-'+x.id} aria-hidden="true"/><span><strong>{x.name}</strong><small>{x.detail}</small></span>
   {owned.has('scene:'+x.id)?<span className="at-owned">En tu colección</span>:<button type="button" className="at-buy" disabled={busy||balance<x.price} onClick={()=>onBuy('scene',x.id)} aria-label={'Adquirir '+x.name+' por '+x.price+' monedas de oro'}><GoldCoin size={16}/>{x.price}</button>}</li>)}</ul>
 </section>;
}

export default function Atelier({data,wallet,commit,onStudy,onBack,notify}){
 const [view,setView]=useState('taller'),[open,setOpen]=useState(null),[zoom,setZoom]=useState(null),[busy,setBusy]=useState(false);
 const progress=useMemo(()=>atelierProgress(data,{wallet}),[data,wallet]);
 const owned=wallet.atelierOwned;
 // Fases o conservación nuevas desde la última visita: se revelan aquí, nunca durante una sesión.
 const [reveal]=useState(()=>{
  try{
   const seen=JSON.parse(localStorage.getItem(SEEN_KEY)||'{}'),out={};
   for(const s of progress.specialties){const was=seen[s.id];if(was&&s.phase&&was<s.phase)out[s.id]=was;}
   localStorage.setItem(SEEN_KEY,JSON.stringify(Object.fromEntries(progress.specialties.filter(s=>s.phase).map(s=>[s.id,s.phase]))));
   return out;
  }catch{return {};}
 });
 // La primera finalización queda registrada en la cuenta (permanencia de la fase V).
 useEffect(()=>{
  const next=recordAtelierCompletions(data,progress);
  if(next!==data)void commit(next).catch(()=>{});
 },[progress]);
 async function edit(action){
  if(busy)return;setBusy(true);
  try{await commit(editAtelier(data,action,wallet));if(action.kind==='buy')notify('Obra añadida a tu colección.');}
  catch(e){notify(e.message);}finally{setBusy(false);}
 }
 const spec=progress.specialties.find(s=>s.id===open);
 const tabs=[['taller','Mi taller'],['museo','Mi museo'],['tienda','Tienda']];
 return <div className="at" data-scene={progress.scene}>
  <header className="at-top">
   <button type="button" className="at-back" onClick={onBack}><ArrowLeft size={18} aria-hidden="true"/>Mi progreso</button>
   <div className="at-title"><p className="at-eyebrow">Atelier del conocimiento</p><h1>El conocimiento no se encuentra terminado. Se esculpe.</h1></div>
   <div className="at-tabs" role="tablist" aria-label="Atelier">{tabs.map(([id,label])=><button key={id} type="button" role="tab" id={'at-tab-'+id} aria-selected={view===id} aria-controls="at-panel" onClick={()=>setView(id)}>{label}</button>)}</div>
  </header>
  <div id="at-panel" role="tabpanel" aria-labelledby={'at-tab-'+view}>
   {view==='taller'&&<Taller progress={progress} reveal={reveal} onOpen={setOpen}/>}
   {view==='museo'&&<Museo progress={progress} owned={owned} scene={progress.scene} onScene={id=>edit({kind:'scene',id})} onZoom={setZoom} busy={busy}/>}
   {view==='tienda'&&<Tienda owned={owned} balance={wallet.balance} onBuy={(item,id)=>edit({kind:'buy',item,id})} busy={busy}/>}
  </div>
  {spec&&<Ficha spec={spec} owned={owned} busy={busy} onClose={()=>setOpen(null)} onStudy={onStudy} onEdit={edit}/>}
  {zoom&&<Zoom id={zoom} onClose={()=>setZoom(null)}/>}
 </div>;
}


