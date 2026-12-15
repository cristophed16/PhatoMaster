import React,{useEffect,useId,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight,Flower2} from 'lucide-react';
import GardenPlant from './GardenPlant.jsx';
import {equippedGardenPlant,GARDEN_SPECIES} from '../core/gardenNursery.js';
import {gardenStageLabel} from '../core/progressGarden.js';
import './profile-garden.css';

const GRID_SIZES=[3,5,6];
const boards=new Map(GRID_SIZES.map(side=>{
 const dx=277/side,dy=129/side,xy=(c,r)=>[320+(c-r)*dx,95+(c+r)*dy];
 const batch=side*side,slots=Array.from({length:batch},(_,i)=>[i%side,Math.floor(i/side)])
  .sort((a,b)=>a[0]+a[1]-b[0]-b[1]||a[0]-b[0]).map(([c,r])=>xy(c+.5,r+.5));
 const grid=Array.from({length:side-1},(_,i)=>{
  const n=i+1;
  return 'M'+xy(n,0).join(' ')+'L'+xy(n,side).join(' ')+'M'+xy(0,n).join(' ')+'L'+xy(side,n).join(' ');
 }).join('');
 return [side,{batch,slots,grid}];
}));
function savedSize(key){
 try{const size=Number(localStorage.getItem(key));return GRID_SIZES.includes(size)?size:5;}catch{return 5;}
}
const names=new Map(GARDEN_SPECIES.map(p=>[p.id,p.name]));
const fieldScale=.94;
const point=([x,y])=>({left:((320+(x-320)*fieldScale)/6.4)+'%',top:((224+(y-224)*fieldScale)/3.94)+'%'});
const stage=row=>row.stage>0;

function Ground({grid}){
 const id=useId(),u=part=>id+'-'+part,ref=part=>'url(#'+u(part)+')';
 return <svg className="pm-vitrine-ground" viewBox="0 0 640 394" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={u('grass')} x1="0" x2="1" y1="0" y2="1">
    <stop stopColor="#daef84"/><stop offset=".52" stopColor="#a7d84c"/><stop offset="1" stopColor="#6eb138"/>
   </linearGradient>
   <linearGradient id={u('soil')} x1="0" x2="0" y1="0" y2="1">
    <stop stopColor="#a2794d"/><stop offset="1" stopColor="#6b4731"/>
   </linearGradient>
   <linearGradient id={u('side')} x1="0" x2="1" y1="1" y2="0">
    <stop stopColor="#5b3c28"/><stop offset="1" stopColor="#865a37"/>
   </linearGradient>
   <radialGradient id={u('shade')}><stop stopColor="#203b29" stopOpacity=".33"/><stop offset="1" stopColor="#203b29" stopOpacity="0"/></radialGradient>
   <pattern id={u('fibre')} width="25" height="22" patternUnits="userSpaceOnUse">
    <path d="M3 5l6 3m8 10 5 2M17 4l3 1" stroke="#edcea4" strokeWidth="1.25" opacity=".19" strokeLinecap="round"/>
   </pattern>
  </defs>
  <g transform={`translate(320 224) scale(${fieldScale}) translate(-320 -224)`}>
  <ellipse cx="320" cy="292" rx="286" ry="100" fill={ref('shade')}/>
  <path d="M43 224 320 353 597 224 597 251 320 379 43 251Z" fill={ref('soil')}/>
  <path d="M320 353 597 224v27L320 379Z" fill={ref('side')}/>
  <path d="M43 224 320 353 597 224 597 251 320 379 43 251Z" fill={ref('fibre')}/>
  <path d="M43 224 320 353 597 224 597 232 320 361 43 232Z" fill="#65952e"/>
  <path d="M43 224 320 95 597 224 320 353Z" fill={ref('grass')} stroke="#ddf597" strokeWidth="1.5"/>
  <path d={grid} fill="none" stroke="#3e6e3b" strokeOpacity=".22" strokeWidth="1"/>
  <path d="M178 224l1-5m4 7 4-3m265 4 2-6m4 5 4-4m-174 91-3-4m9 3 2-4m58-166 2-5m4 7 4-3m-135 33-2-3m7 4 3-4m137 94-1-4m7 4 4-4" fill="none" stroke="#486e3c" strokeWidth="1.4" strokeLinecap="round" opacity=".65"/>
  <g fill="#dbe7aa" opacity=".65"><circle cx="141" cy="222" r="2"/><circle cx="146" cy="225" r="1.6"/><circle cx="475" cy="230" r="2"/><circle cx="480" cy="227" r="1.4"/><circle cx="307" cy="324" r="2"/><circle cx="314" cy="325" r="1.6"/></g>
  </g>
 </svg>;
}

export default function ProfileGarden({rows,wallet,onOpen,profileKey='local'}){
 const storageKey='pm-garden-vitrine-size:'+profileKey;
 const [size,setSize]=useState(()=>savedSize(storageKey)),[seen,setSeen]=useState(false);
 const scene=useRef(null),{slots,grid,batch}=boards.get(size);
 function chooseSize(next){
  if(next===size)return;
  setSize(next);setIndex(0);setSelection(null);
  try{localStorage.setItem(storageKey,String(next));}catch{}
 }

 const [index,setIndex]=useState(0),[selection,setSelection]=useState(null);
 const ordered=rows.filter(row=>row.bank==='enam');
 const pages=Math.max(1,Math.ceil(ordered.length/batch)),page=Math.min(index,pages-1);
 const visible=ordered.slice(page*batch,(page+1)*batch).map((row,i)=>({row,plant:stage(row)?equippedGardenPlant(row,wallet):null,position:slots[i]}));
 useEffect(()=>{
  if(seen||!scene.current)return;
  if(typeof IntersectionObserver==='undefined'){setSeen(true);return;}
  const observer=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){setSeen(true);observer.disconnect();}
  },{threshold:.2});
  observer.observe(scene.current);
  return ()=>observer.disconnect();
 },[seen,size,page,visible.length]);
 const chosen=visible.find(({row})=>row.key===selection);
 const anchor=chosen&&point(chosen.position);
 const id=useId();
 function move(step){setIndex(page+step);setSelection(null);}
 return <section className="pm-profile-card pm-vitrine" aria-labelledby={id}>
  <header className="pm-vitrine-head">
   <h2 id={id}><Flower2 size={20} aria-hidden="true"/> Jardín ENAM</h2>
   <button type="button" className="pm-profile-inline-action" onClick={()=>onOpen(chosen?.row.key)}>Abrir Jardín</button>
  </header>
  {visible.length>0?<><div className="pm-vitrine-diorama" ref={scene} key={size+':'+page} data-grid={size} data-breeze={seen||undefined}
    onKeyDown={event=>{if(event.key==='Escape')setSelection(null);}}
    onClick={event=>{if(event.target===event.currentTarget)setSelection(null);}}>
   <Ground grid={grid}/>
   {visible.map(({row,plant,position},i)=><button type="button" key={row.key} className="pm-vitrine-specimen" data-unplanted={!plant||undefined} data-animated={Boolean(plant)&&i%3===0||undefined} style={{...point(position),'--plot-delay':(i%5)*85+'ms'}} aria-pressed={selection===row.key} aria-label={row.title+': '+(plant?(names.get(plant)||'Planta')+', '+gardenStageLabel(row.stage,plant):'Sin sembrar')} onClick={()=>setSelection(current=>current===row.key?null:row.key)}>
    <span className="pm-vitrine-contact" aria-hidden="true"/>
    {plant?<GardenPlant id={plant} stage={row.stage} grounded animate={false}/>:<span className="pm-vitrine-seedbed" aria-hidden="true"/>}
   </button>)}
   {chosen&&<span aria-hidden="true" className="pm-vitrine-specialty" data-unplanted={!chosen.plant||undefined}
    style={{'--anchor-x':anchor.left,'--anchor-y':anchor.top}}>{chosen.row.title}</span>}
  </div>
  <div className="pm-vitrine-caption">
   <p><strong>{ordered.length} {ordered.length===1?'especialidad':'especialidades'}</strong></p>
   <span className="pm-sr-only" role="status">{chosen&&(chosen.plant?names.get(chosen.plant)+' · '+gardenStageLabel(chosen.row.stage,chosen.plant):'Sin sembrar')}</span>
   <div className="pm-vitrine-format" role="group" aria-label="Tamaño del tablero">
    {GRID_SIZES.map(n=><button key={n} type="button" aria-pressed={size===n} onClick={()=>chooseSize(n)}>{n} × {n}</button>)}
   </div>
   {pages>1&&<div className="pm-vitrine-pages" role="group" aria-label="Tableros de especialidades ENAM">
    <button type="button" aria-label="Ver parcela anterior" disabled={page===0} onClick={()=>move(-1)}><ChevronLeft size={18}/></button><span aria-live="polite">{page+1} / {pages}</span><button type="button" aria-label="Ver parcela siguiente" disabled={page+1===pages} onClick={()=>move(1)}><ChevronRight size={18}/></button>
   </div>}
  </div></>:<p className="pm-vitrine-empty">El jardín aparecerá cuando esté disponible el banco ENAM.</p>}
 </section>;
}
