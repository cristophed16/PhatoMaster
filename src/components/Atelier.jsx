import React,{useEffect,useMemo,useRef,useState} from 'react';
import {ArrowDown,ArrowDownWideNarrow,ArrowUp,Check,Eye,FlaskConical,Lamp,ListFilter,Maximize2,Replace,X} from 'lucide-react';
import {atelierProgress} from '../core/atelier.js';
import {errorReviewDayLabel} from '../core/errorBank.js';
import {editAtelier,recordAtelierCompletions} from '../core/atelierLedger.js';
import {ATELIER_COLLECTIONS,ATELIER_ORBIT_LUT,ATELIER_SCENES,ATELIER_SCULPTURES,atelierImage,atelierOrbitModel,atelierZoomImage,sculptureById} from '../core/atelierCatalog.js';
import {dragOrbit} from '../core/atelierOrbitMath.js';
import Study from './Study.jsx';
import {atelierPractice,atelierSources} from '../core/atelierSources.js';
import {GoldCoin} from './GoldCoin.jsx';
import './atelier.css';

const PHASES={1:'Fase I · Bloque',2:'Fase II · Silueta',3:'Fase III · Tallado',4:'Fase IV · Refinado',5:'Fase V · Obra final'};
const CONSERVATION={impecable:'Impecable',limpieza:'Necesita limpieza',restauracion:'Necesita restauración'};

const pct=n=>n==null?'—':n.toLocaleString('es-PE',{maximumFractionDigits:1})+'\u00a0%';
const plural=(n,one,many)=>n+' '+(n===1?one:many);
const dateLabel=at=>at?new Intl.DateTimeFormat('es-PE',{dateStyle:'medium'}).format(new Date(at)):'—';
const SEEN_KEY='pm-atelier-visto';

function stateLine(s){
 if(s.status==='sin-evaluar')return 'Sin evaluar';
 if(s.status==='sin-errores'&&!s.finalUnlocked)return 'Sin errores registrados';
 if(s.available)return plural(s.available,'error por repasar','errores por repasar');
 if(s.nextReviewDay&&!s.reinforcementIds.length)return 'Próximo repaso: '+errorReviewDayLabel(s.nextReviewDay);
 if(s.P)return plural(s.P,'refuerzo pendiente','refuerzos pendientes');
 if(s.finalUnlocked)return 'Obra terminada';
 return 'Al día';
}
const imagePhase=s=>s.phase||1;

/** Cincel y maza cruzados: acciones que abren una sesión con los errores pendientes. */
function ChiselIcon({size=24}){
 return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
  <path d="M11.9 12.6 4.6 19.9l-1.4.3.3-1.4 7.3-7.3"/>
  <rect x="14.2" y="2.6" width="3.4" height="9" rx="1.2" transform="rotate(45 15.9 7.1)"/>
  <path d="M20.5 20.5 10.2 10.2"/>
  <rect x="2.6" y="5.2" width="10.4" height="4.6" rx="1.6" transform="rotate(-45 7.8 7.5)"/>
 </svg>;
}

/** Selector emergente: un botón con icono abre una lámina con las opciones (radio), sin menú nativo. */
function Picker({icon:Icon,label,summary,groups,align='start',bare}){
 const [open,setOpen]=useState(false);
 const wrap=useRef(null),btn=useRef(null),pop=useRef(null);
 useEffect(()=>{
  if(!open)return;
  const el=pop.current;
  const place=()=>{
   if(!el||!btn.current)return;
   const vv=window.visualViewport,pad=12,viewportLeft=vv?.offsetLeft||0,viewportTop=vv?.offsetTop||0,viewportWidth=vv?.width||window.innerWidth,viewportHeight=vv?.height||window.innerHeight;
   const trigger=btn.current.getBoundingClientRect();
   el.style.left='0px';el.style.top='0px';
   el.style.maxWidth=Math.max(0,viewportWidth-pad*2)+'px';
   el.style.maxHeight=Math.max(0,viewportHeight-pad*2)+'px';
   const rect=el.getBoundingClientRect(),menu={width:el.offsetWidth||rect.width,height:el.offsetHeight||rect.height},minLeft=viewportLeft+pad,maxLeft=viewportLeft+viewportWidth-pad-menu.width;
   const wantedLeft=align==='end'?trigger.right-menu.width:trigger.left;
   const left=Math.max(minLeft,Math.min(wantedLeft,maxLeft));
   const below=trigger.bottom+8,above=trigger.top-menu.height-8,minTop=viewportTop+pad,maxTop=viewportTop+viewportHeight-pad-menu.height;
   const top=below+menu.height<=viewportTop+viewportHeight-pad?below:above>=minTop?above:Math.max(minTop,Math.min(below,maxTop));
   el.style.left=Math.round(left)+'px';el.style.top=Math.round(top)+'px';el.style.transformOrigin=top< trigger.top?'bottom '+(align==='end'?'right':'left'):(align==='end'?'top right':'top left');
  };
  place();
  (el?.querySelector('[aria-checked=true]')||el?.querySelector('[role=radio]'))?.focus({preventScroll:true});
  const down=e=>{if(!wrap.current?.contains(e.target))setOpen(false);};
  const key=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();setOpen(false);btn.current?.focus();}};
  document.addEventListener('pointerdown',down);document.addEventListener('keydown',key,true);document.addEventListener('scroll',place,true);window.addEventListener('resize',place);window.visualViewport?.addEventListener('resize',place);window.visualViewport?.addEventListener('scroll',place);
  return()=>{document.removeEventListener('pointerdown',down);document.removeEventListener('keydown',key,true);document.removeEventListener('scroll',place,true);window.removeEventListener('resize',place);window.visualViewport?.removeEventListener('resize',place);window.visualViewport?.removeEventListener('scroll',place);};
 },[open,align]);
 function move(e){
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  e.preventDefault();
  const items=[...pop.current.querySelectorAll('[role=radio]')],i=items.indexOf(document.activeElement);
  const n=e.key==='Home'?0:e.key==='End'?items.length-1:(i+(e.key==='ArrowDown'?1:-1)+items.length)%items.length;
  items[n].focus();
 }
 function choose(g,v){g.onChange(v);if(groups.length===1){setOpen(false);btn.current?.focus();}}
 return <div className={'at-picker'+(bare?'':' at-tool')} ref={wrap}>
  <button type="button" ref={btn} className="at-tool-btn" aria-haspopup="dialog" aria-expanded={open} aria-label={label+': '+summary} onClick={()=>setOpen(o=>!o)}>
   <Icon size={18} aria-hidden="true"/><span>{summary}</span>
  </button>
  {open&&<div ref={pop} className={'at-pop at-pop-'+align} role="dialog" aria-label={label} onKeyDown={move}>
   {groups.map(g=><div key={g.id} className="at-pop-group" role="radiogroup" aria-label={g.label||label}>
    {g.label&&<p className="at-pop-label" aria-hidden="true">{g.label}</p>}
    {g.options.map(([v,l,image])=><button key={v} type="button" role="radio" aria-checked={g.value===v} onClick={()=>choose(g,v)}>
     {image&&<img className="at-picker-thumb" src={image} alt="" loading="lazy"/>}<span>{l}</span>{g.value===v&&<Check size={16} aria-hidden="true"/>}
    </button>)}
   </div>)}
  </div>}
 </div>;
}

/** Orden: selector emergente y flecha adyacente que invierte el sentido. */
function Sorter({options,value,onChange,dir,onDir,align}){
 const current=options.find(([v])=>v===value)?.[1]||'';
 return <div className="at-tool">
  <Picker bare icon={ArrowDownWideNarrow} label="Ordenar" summary={current} align={align} groups={[{id:'orden',value,onChange,options}]}/>
  <span className="at-tool-sep" aria-hidden="true"/>
  <button type="button" className="at-tool-dir" onClick={()=>onDir(dir==='asc'?'desc':'asc')} aria-label={dir==='asc'?'Orden ascendente; invertir':'Orden descendente; invertir'}>
   {dir==='asc'?<ArrowUp size={18} aria-hidden="true"/>:<ArrowDown size={18} aria-hidden="true"/>}
  </button>
 </div>;
}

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
  const key=e=>{if(e.key!=='Escape')return;const all=document.querySelectorAll('.at-dialog');if(all[all.length-1]!==box.current)return;e.preventDefault();onClose();};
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

// Encuadres de 2:3 recortados a 4:5 al exportar las imágenes (mismo recorte que build_assets.py).
const orbitCrop=cam=>cam.asp>1.25?{fullW:800,fullH:800*cam.asp,x:0,y:(800*cam.asp-1000)*0.6,w:800,h:1000}:null;
const ORBIT_KEY_STEP=2;

// Visor con órbita limitada: la imagen se ve mientras carga la escena 3D y, si no hay WebGL2
// o falla la carga, la obra queda estática. El ángulo se conserva al soltar y al cambiar
// de encuadre; al cerrar el visor se descarta, así que siempre vuelve a abrir de frente.
function OrbitStage({id,frame,src,alt,className}){
 const model=atelierOrbitModel(id),canvas=useRef(null),orbit=useRef(null),angle=useRef([0,0]),drag=useRef(null);
 const [meta,setMeta]=useState(null),[ready,setReady]=useState(false),[moved,setMoved]=useState(false);
 useEffect(()=>{
  if(!model)return;
  let alive=true,ro=null;
  (async()=>{
   try{
    const [mod,info]=await Promise.all([import('./atelierOrbit.js'),fetch(model.replace(/\.glb$/,'.json')).then(r=>{if(!r.ok)throw new Error(r.status);return r.json();})]);
    const cam=info.cameras[frame]||info.cameras.detalle;
    const o=await mod.createOrbit(canvas.current,{model,lut:ATELIER_ORBIT_LUT,camera:cam,crop:orbitCrop(cam)});
    if(!alive){o.dispose();return;}
    orbit.current=o;setMeta(info);o.setAngle(...angle.current);o.renderNow();
    ro=new ResizeObserver(()=>o.resize());ro.observe(canvas.current);
    requestAnimationFrame(()=>alive&&setReady(true));
   }catch{/* sin WebGL2 o sin escena: la obra queda estática */}
  })();
  return()=>{alive=false;ro?.disconnect();orbit.current?.dispose();orbit.current=null;};
 },[model]);
 useEffect(()=>{
  const o=orbit.current,cam=meta&&(meta.cameras[frame]||meta.cameras.detalle);
  if(o&&cam){o.setCamera(cam,orbitCrop(cam));o.setAngle(...angle.current);}
 },[frame,meta]);
 // Abre con la imagen original; la escena 3D toma su lugar al primer movimiento (misma vista, sin salto).
 const move=(dx,dy,width)=>{if(!orbit.current)return;angle.current=orbit.current.setAngle(...dragOrbit(angle.current,dx,dy,width));setMoved(true);};
 const down=e=>{
  if(!ready||drag.current||(e.pointerType==='mouse'&&e.button!==0))return;
  drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId);
 };
 const over=e=>{
  const d=drag.current;if(!d||d.id!==e.pointerId)return;
  e.preventDefault();move(e.clientX-d.x,e.clientY-d.y,e.currentTarget.clientWidth);d.x=e.clientX;d.y=e.clientY;
 };
 const up=e=>{if(drag.current?.id===e.pointerId)drag.current=null;};
 const key=e=>{
  const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!k||!orbit.current)return;
  e.preventDefault();const w=e.currentTarget.clientWidth,px=ORBIT_KEY_STEP*w*0.35/10;move(k[0]*px,k[1]*px,w);
 };
 const live=model&&ready;
 return <div className={className+(live?' at-orbit is-ready':'')+(live&&moved?' is-moved':'')} onPointerDown={live?down:undefined} onPointerMove={live?over:undefined} onPointerUp={live?up:undefined} onPointerCancel={live?up:undefined} onLostPointerCapture={live?up:undefined}
  tabIndex={live?0:undefined} onKeyDown={live?key:undefined} onDragStart={live?e=>e.preventDefault():undefined} aria-label={live?alt+'. Arrastra o usa las flechas para verla desde otro ángulo.':undefined} role={live?'img':undefined}>
  <img src={src} alt={live?'':alt} aria-hidden={live||undefined} decoding="async" draggable={live?false:undefined}/>
  {model&&<canvas ref={canvas} className="at-orbit-canvas" aria-hidden="true"/>}
 </div>;
}

function Zoom({id,phase=5,conservation,orbit=false,onClose}){
 const s=sculptureById.get(id),final=phase>=5,leg=s.legend;
 const [frame,setFrame]=useState(final&&s.retrato?'retrato':'detalle');
 const src=final?atelierImage(id,frame):atelierZoomImage(id,phase);
 const dust=conservation&&conservation!=='impecable'?' at-dust at-dust-'+conservation:'';
 const alt=s.name+', '+(PHASES[phase]||'');
 return <Dialog label={'Ampliar '+s.name} onClose={onClose} className="at-zoom">
  <div className="at-zoom-body">
   <div className="at-zoom-art">
    {orbit&&final&&!dust?<OrbitStage id={id} frame={frame} src={src} alt={alt} className="at-zoom-stage"/>
     :<div className={'at-zoom-stage'+dust}><img src={src} alt={alt} decoding="async"/></div>}
    {final&&s.retrato&&<div className="at-seg" role="group" aria-label="Encuadre">
     <button type="button" aria-pressed={frame==='retrato'} onClick={()=>setFrame('retrato')}>Retrato</button>
     <button type="button" aria-pressed={frame==='detalle'} onClick={()=>setFrame('detalle')}>Obra completa</button>
    </div>}
   </div>
   <aside className="at-label">
    <h2>{s.name}</h2>
    <p className="at-label-meta">{[s.author,s.period].filter(Boolean).join(', ')}</p>
    {leg?.material&&<p className="at-label-meta">{leg.material}</p>}
    {leg?.place&&<p className="at-label-meta">{leg.place}</p>}
    {leg?.text&&<p className="at-label-text">{leg.text}</p>}
   </aside>
  </div>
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

function Ficha({spec,owned,onClose,onStudy,onEdit,onZoom,onPractice,busy}){
 const s=sculptureById.get(spec.sculpture);
 const setZoom=()=>onZoom({id:s.id,phase:spec.phase||1,conservation:spec.conservation});
 const options=ATELIER_SCULPTURES.filter(x=>x.ready&&owned.has('sculpture:'+x.id));
 const contemplate=spec.available===0&&!spec.reinforcementIds.length;
 const act=contemplate?setZoom:()=>onStudy(spec.id);
 return <Dialog label={'Ficha de '+s.name+' en '+spec.name} onClose={onClose} className="at-ficha">
  <div className="at-ficha-art">
   <button type="button" className="at-ficha-image" onClick={setZoom} aria-label={'Ampliar '+s.name}>
    <Work id={s.id} phase={imagePhase(spec)} conservation={spec.conservation} alt={s.name+', '+(PHASES[spec.phase]||'sin evaluar')} eager/>
    <span className="at-chip"><Maximize2 size={14} aria-hidden="true"/>Ampliar</span>
   </button>
  </div>
  <div className="at-ficha-copy">
   <h2>{s.name}</h2>
   <p className="at-note">{[s.author,s.period].filter(Boolean).join(' · ')}{s.note&&<><br/>{s.note}</>}</p>
   <div className="at-rule"/>
   <h3 className="at-spec">{spec.name}</h3>
   <p className="at-pills"><span className="at-pill at-pill-dark">{PHASES[spec.phase]||'Sin fase'}</span>{spec.conservation&&<span className="at-pill">{CONSERVATION[spec.conservation]}</span>}</p>
   {spec.phase!=null&&<div className="at-meter"><span>Etapas de repaso espaciado</span><strong>{spec.spacedPassed} de {spec.spacedTotal}</strong></div>}
   {spec.nextReviewDay&&!spec.available&&<p className="at-quiet">Próximo repaso: {errorReviewDayLabel(spec.nextReviewDay)}</p>}
   <dl className="at-stats">
    <div><dt>Errores únicos históricos</dt><dd>{spec.errorCount}</dd></div>
    <div><dt>Por repasar ahora</dt><dd>{spec.available}</dd></div>
    <div><dt>Refuerzos pendientes</dt><dd>{spec.P}</dd></div>
    <div><dt>Ciclos completados</dt><dd>{spec.errorCycles}</dd></div>
    <div><dt>Preguntas distintas</dt><dd>{spec.evaluated}</dd></div>
    <div><dt>Respuestas registradas</dt><dd>{spec.answerCount}</dd></div>
    <div><dt>Error en primeros intentos</dt><dd>{spec.firstAttemptErrorRate==null?'—':pct(Math.round(spec.firstAttemptErrorRate*1000)/10)}</dd></div>
    <div><dt>Primera finalización</dt><dd>{dateLabel(spec.completedAt)}</dd></div>
    <div><dt>Restauraciones completas</dt><dd>{spec.restorations}</dd></div>
   </dl>
   {spec.topics.length>0&&<><h4 className="at-mini">Temas con más refuerzos pendientes</h4><ol className="at-topics">{spec.topics.map(t=><li key={t.title}>{t.title||'Sin capítulo'} <small>{t.pending}</small></li>)}</ol></>}
   <Chart history={spec.history}/>
   {spec.finalUnlocked&&<p className="at-disclaimer">Superaste todos tus errores registrados; no certifica el dominio de toda la disciplina.</p>}
   {spec.conservation&&spec.conservation!=='impecable'&&<p className="at-quiet">Tu obra necesita algunos cuidados.</p>}
   <div className="at-actions">
    {spec.action&&<button type="button" className="at-act" disabled={busy} onClick={act} aria-label={contemplate?'Contemplar':spec.action} title={contemplate?'Contemplar':spec.action}>{contemplate?<Eye size={24} aria-hidden="true"/>:<ChiselIcon/>}</button>}
    <button type="button" className="at-act" disabled={busy} onClick={()=>onPractice(spec.id)} aria-label="Practicar por adelantado" title="Practicar por adelantado"><FlaskConical size={24} aria-hidden="true"/></button>
    {options.length>1&&<Picker icon={Replace} label="Escultura" summary="Cambiar escultura" groups={[{id:'obra',value:spec.sculpture,onChange:v=>{if(!busy&&v!==spec.sculpture)onEdit({kind:'equip',specialty:spec.id,id:v});},options:options.map(o=>[o.id,o.name,atelierImage(o.id,5)])}]}/>}
   </div>
   
  </div>
 </Dialog>;
}

const SORTS=[ // [id, etiqueta, clave, sentido por defecto]
 ['pendientes','Refuerzos por repasar',s=>s.available+s.P,'desc'],
 ['primeros','Error en primeros intentos',s=>s.firstAttemptErrorRate??-1,'desc'],
 ['cuidados','Cuidados',s=>care(s),'desc'],
 ['nombre','Nombre',s=>s.name,'asc'],
 ['terminadas','Terminadas',s=>Number(s.finalUnlocked),'desc'],
];
const cmp=(a,b)=>typeof a==='string'?a.localeCompare(b,'es'):a-b;
function care(s){return s.conservation==='restauracion'?3:s.conservation==='limpieza'?2:s.available?1:0;}

function Taller({progress,reveal,onOpen}){
 const [sort,setSort]=useState('pendientes'),[dir,setDir]=useState('desc');
 const key=SORTS.find(([id])=>id===sort)[2],sign=dir==='asc'?1:-1;
 const active=progress.specialties.filter(s=>s.phase!=null||s.P>0).sort((a,b)=>sign*cmp(key(a),key(b))||a.name.localeCompare(b.name,'es'));
 const pending=active.reduce((n,s)=>n+s.available,0);
 return <section>
  <div className="at-bar-row">
   <p className="at-sub">{active.length?plural(pending,'error por repasar','errores por repasar')+' · '+plural(active.filter(s=>s.finalUnlocked).length,'obra terminada','obras terminadas'):'El taller mostrará las especialidades cuando haya errores registrados.'}</p>
   {active.length>1&&<Sorter align="end" options={SORTS.map(([id,l])=>[id,l])} value={sort} dir={dir} onDir={setDir} onChange={v=>{setSort(v);setDir(SORTS.find(([id])=>id===v)[3]);}}/>}
  </div>
  <ul className="at-grid">{active.map(s=>{
   const art=sculptureById.get(s.sculpture);
   return <li key={s.id}><button type="button" className="at-niche" onClick={()=>onOpen(s.id)} aria-label={s.name+': '+art.name+', '+(PHASES[s.phase]||'sin fase')+', '+stateLine(s)}>
    <Work id={art.id} phase={imagePhase(s)} conservation={s.conservation} alt="" reveal={reveal[s.id]}/>
    <span className="at-plaque"><strong>{s.name}</strong><small>{PHASES[s.phase]||'Sin fase'}</small>
     <em className={'at-state at-state-'+(s.conservation&&s.conservation!=='impecable'?'care':s.finalUnlocked?'done':s.available?'work':'idle')}>{stateLine(s)}</em></span>
   </button></li>;
  })}</ul>
 </section>;
}

function Museo({progress,owned,scene,onScene,onZoom,busy}){
 const [filter,setFilter]=useState('todas'),[order,setOrder]=useState('coleccion'),[dir,setDir]=useState('asc');
 const finishedBy=new Map();
 for(const s of progress.specialties)if(s.finalUnlocked)finishedBy.set(s.sculpture,[...(finishedBy.get(s.sculpture)||[]),s]);
 const works=ATELIER_SCULPTURES.filter(s=>s.ready&&owned.has('sculpture:'+s.id))
  .filter(s=>filter==='todas'||(filter==='terminadas'?finishedBy.has(s.id):!finishedBy.has(s.id)));
 if(order==='nombre')works.sort((a,b)=>a.name.localeCompare(b.name,'es'));
 if(dir==='desc')works.reverse();
 const FILTERS=[['todas','Toda la colección'],['terminadas','Terminadas'],['coleccion','Sin terminar']];
 const scenes=ATELIER_SCENES.filter(x=>owned.has('scene:'+x.id));
 return <section>
  <div className="at-bar-row">
   <div className="at-filters">
    <Picker icon={ListFilter} label="Filtrar obras" summary={FILTERS.find(([v])=>v===filter)[1]} groups={[{id:'filtro',value:filter,onChange:setFilter,options:FILTERS}]}/>
    <Sorter options={[['coleccion','Colección'],['nombre','Nombre']]} value={order} onChange={setOrder} dir={dir} onDir={setDir}/>
   </div>
   {scenes.length>1&&<Picker icon={Lamp} label="Escenario" align="end" summary={scenes.find(x=>x.id===scene)?.name||''} groups={[{id:'escenario',value:scene,onChange:v=>{if(!busy)onScene(v);},options:scenes.map(x=>[x.id,x.name])}]}/>}
  </div>
  {works.length?<ul className="at-grid at-grid-museo">{works.map(s=>{
   const done=finishedBy.get(s.id);
   return <li key={s.id}><button type="button" className="at-niche" onClick={()=>onZoom(s.id)} aria-label={'Ampliar '+s.name}>
    <Work id={s.id} phase={5} alt=""/>
    <span className="at-plaque"><strong>{s.name}</strong><small>{[s.author,s.period].filter(Boolean).join(' · ')}</small>
     <em className={'at-state at-state-'+(done?'done':'idle')}>{done?'Terminada en '+done.map(x=>x.name).join(', '):'En tu colección'}</em></span>
   </button></li>;
  })}</ul>:<p className="at-quiet">No hay obras con este filtro.</p>}
  
 </section>;
}

function Tienda({owned,balance,onBuy,busy}){
 const [collection,setCollection]=useState('todas'),[state,setState]=useState('todas'),[order,setOrder]=useState('coleccion'),[dir,setDir]=useState('asc');
 const status=s=>s.free||owned.has('sculpture:'+s.id)?'adquirida':s.ready?'disponible':'proximamente';
 // Solo se muestran obras con sus cinco fases y recursos definitivos (sin huecos ni «próximamente»).
 let list=ATELIER_SCULPTURES.filter(s=>s.ready&&(collection==='todas'||s.collection===collection)&&(state==='todas'||status(s)===state));
 if(order==='precio')list=[...list].sort((a,b)=>a.price-b.price||a.name.localeCompare(b.name,'es'));
 if(order==='nombre')list=[...list].sort((a,b)=>a.name.localeCompare(b.name,'es'));
 if(dir==='desc')list=[...list].reverse();
 const COLS=[['todas','Todas'],...ATELIER_COLLECTIONS.filter(([id])=>ATELIER_SCULPTURES.some(x=>x.ready&&x.collection===id))];
 const STATES=[['todas','Todas'],['disponible','Disponibles'],['adquirida','Adquiridas']];
 const summary=[collection!=='todas'&&COLS.find(([v])=>v===collection)?.[1],state!=='todas'&&STATES.find(([v])=>v===state)[1]].filter(Boolean).join(' · ')||'Todas';
 const scenes=ATELIER_SCENES.filter(x=>!x.free);
 return <section>
  <div className="at-bar-row">
   <p className="at-balance" aria-label={balance+' monedas de oro'}><GoldCoin size={20}/>{balance}</p>
   <div className="at-filters">
    <Picker icon={ListFilter} label="Filtrar" summary={summary} align="end" groups={[{id:'coleccion',label:'Colección',value:collection,onChange:setCollection,options:COLS},{id:'estado',label:'Estado',value:state,onChange:setState,options:STATES}]}/>
    <Sorter align="end" options={[['coleccion','Colección'],['precio','Precio'],['nombre','Nombre']]} value={order} onChange={v=>{setOrder(v);setDir('asc');}} dir={dir} onDir={setDir}/>
   </div>
  </div>
  <ul className="at-catalog">{list.map(s=>{
   const st=status(s);
   return <li key={s.id} className="at-item">
    <div className="at-item-art">{s.ready?<Work id={s.id} phase={5} alt={s.name}/>:<div className="at-soon" aria-hidden="true"/>}</div>
    <div className="at-item-copy">
     <h3>{s.name}</h3>
     {s.ready&&<p className="at-note">{[s.author,s.period].filter(Boolean).join(' · ')}</p>}
     <div className="at-item-foot">
      {st==='adquirida'?<span className="at-owned">{s.free?'Incluida':'En tu colección'}</span>
       :st==='proximamente'?<span className="at-owned">Próximamente</span>
       :<button type="button" className="at-buy" disabled={busy||balance<s.price} onClick={()=>onBuy('sculpture',s.id)} aria-label={'Adquirir '+s.name+' por '+s.price+' monedas de oro'}><GoldCoin size={16}/>{s.price}</button>}
      
     </div>
    </div>
    
   </li>;
  })}</ul>
  <h3 className="at-group">Escenarios</h3>
  <ul className="at-scenes">{scenes.map(x=><li key={x.id}><span className={'at-scene-swatch at-swatch-'+x.id} aria-hidden="true"/><span><strong>{x.name}</strong><small>{x.detail}</small></span>
   {owned.has('scene:'+x.id)?<span className="at-owned">En tu colección</span>:<button type="button" className="at-buy" disabled={busy||balance<x.price} onClick={()=>onBuy('scene',x.id)} aria-label={'Adquirir '+x.name+' por '+x.price+' monedas de oro'}><GoldCoin size={16}/>{x.price}</button>}</li>)}</ul>
 </section>;
}

export default function Atelier({data,wallet,commit,onStudy,onPracticeMiss,notify,reviewClock}){
 const [view,setView]=useState('taller'),[open,setOpen]=useState(null),[zoom,setZoom]=useState(null),[busy,setBusy]=useState(false);
 const [practice,setPractice]=useState(null);
 const progress=useMemo(()=>atelierProgress(data,{wallet}),[data,wallet,reviewClock]);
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
 function startPractice(specialty){
  const source=atelierSources(data).data;
  const queue=atelierPractice(data,progress.bank,specialty,data.settings.sessionSize);
  if(!queue.length){notify('No hay preguntas nuevas ni errores previos para esta práctica.');return;}
  setPractice({source,session:{queue,index:0,mode:'exam',stage:'options',attemptId:crypto.randomUUID(),atelierPractice:true}});
 }
 if(practice){
  const end=()=>setPractice(null);
  return <Study data={practice.source} session={practice.session} setSession={updater=>setPractice(current=>current?{...current,session:typeof updater==='function'?updater(current.session):updater}:null)} exit={end} onFinish={end} notify={notify} onPracticeMiss={onPracticeMiss}/>;
 }
 const tabs=[['taller','Mi taller'],['museo','Mi museo'],['tienda','Tienda']];
 return <div className="at" data-scene={progress.scene}>
  <header className="at-top">
   <h1 className="at-sr">Atelier del conocimiento</h1>
   <div className="at-tabs" role="tablist" aria-label="Atelier">{tabs.map(([id,label])=><button key={id} type="button" role="tab" id={'at-tab-'+id} aria-selected={view===id} aria-controls="at-panel" onClick={()=>setView(id)}>{label}</button>)}</div>
  </header>
  <div id="at-panel" role="tabpanel" aria-labelledby={'at-tab-'+view}>
   {view==='taller'&&<Taller progress={progress} reveal={reveal} onOpen={setOpen}/>}
   {view==='museo'&&<Museo progress={progress} owned={owned} scene={progress.scene} onScene={id=>edit({kind:'scene',id})} onZoom={id=>setZoom({id,orbit:true})} busy={busy}/>}
   {view==='tienda'&&<Tienda owned={owned} balance={wallet.balance} onBuy={(item,id)=>edit({kind:'buy',item,id})} busy={busy}/>}
  </div>
  {spec&&<Ficha spec={spec} owned={owned} busy={busy} onClose={()=>setOpen(null)} onStudy={onStudy} onEdit={edit} onPractice={startPractice} onZoom={setZoom}/>}
  {zoom&&<Zoom {...zoom} onClose={()=>setZoom(null)}/>}
 </div>;
}


