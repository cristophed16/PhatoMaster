import React,{useEffect,useId,useMemo,useRef} from 'react';
import {makeKit,renderItems} from './kit.jsx';
import {blade,seeded,r} from './geom.js';
import {PotBack,PotFront,potDefs,potGeometry} from './pot.jsx';
import {SPECIES} from './species/index.js';
import './botanical.css';

const cache=new Map();
function scene(id,stage){
 const key=id+'|'+stage;
 if(cache.has(key))return cache.get(key);
 const spec=SPECIES[id];
 const kit=makeKit(id,stage,spec.palette);
 if(stage===0)(spec.seed||defaultSeed)(kit);
 else spec.grow(kit);
 if(stage>=3&&spec.ambient)spec.ambient(kit);
 if(stage>=2)addDrift(id,stage,kit);
 if(cache.size>400)cache.clear();
 cache.set(key,kit.items);
 return kit.items;
}
function defaultSeed(k){
 k.raw(<g key="s"><ellipse cx="66" cy="84.6" rx="3.2" ry=".9" fill="#2a1a10" opacity=".45"/><ellipse cx="66.4" cy="84" rx="1.8" ry="1.15" fill={k.pal.seed||'#c9a468'} stroke="#6a4a2c" strokeWidth=".3"/></g>,1);
}

// Hojas que el viento desprende: copias de hojas reales de la parte alta de la
// copa, así cada especie suelta su propia hoja (abanico, palma, aguja…).
const DRIFT={cinchona:3,peony:1,mimosa:1,chamomile:1,calendula:1,'insulin-plant':1,olive:3,jacaranda:3,magnolia:2,'copper-maple':4,ginkgo:4,baobab:2,ceibo:3,willow:3,'moon-bonsai':2,phoenix:3,jade:1,blueberry:2,camellia:2,hydrangea:1,bougainvillea:2,dahlia:1,tomato:1};
function addDrift(id,stage,kit){
 const n=Math.round((DRIFT[id]||0)*(stage===2?.5:1));
 if(!n)return;
 const rand=seeded(id+'~drift'+stage);
 const pool=kit.items.filter(it=>it.type==='leaf'&&it.sway||it.type==='part'&&it.grow==='leaf'&&it.sway&&!it.cls).sort((a,b)=>a.y-b.y);
 const top=pool.slice(0,Math.max(1,Math.ceil(pool.length*.55)));
 for(let i=0;i<n;i++){
  let src=top.length?top[Math.floor((i+.5)/n*top.length+rand()*2)%top.length]:null;
  const x=src?src.x:50+rand()*32,y=src?src.y:30+rand()*24;
  const dx=14+rand()*18,land=Math.abs(x+dx-66)>21?97:85.2;
  const style={'--bp-dx':r(dx)+'px','--bp-dy':r(Math.max(6,land-y))+'px','--bp-dr':Math.round((rand()<.5?-1:1)*(220+rand()*300))+'deg','--bp-dd':Math.round(180+i*520+rand()*260+Math.max(0,x-30)*13)+'ms','--bp-df':(4.2+rand()*1.6).toFixed(2)+'s'};
  const body=src?(ids=>renderItems([{...src,x:0,y:0,sway:0,grow:'none'}],ids)):(()=>{const g=blade({len:5,width:.24,shape:'lance'});return <path d={g.outline} fill={kit.pal.leaf?.[1]||'#6a9a4a'} stroke={kit.pal.ink||'#203020'} strokeWidth=".25"/>;});
  kit.items.push({type:'part',drift:true,z:19.5,o:9000+i,x,y,a:0,s:1,sway:0,grow:'none',render:ids=><g className="bp-drift" style={style}><g transform="scale(1.35)">{body(ids)}</g></g>});
 }
}

// Mapa de flexión: desplazamiento horizontal nulo en el sustrato que crece con
// la altura (curva 1,5), de modo que la copa se dobla y el tronco bajo no.
const WIND_MAP=(()=>{
 const stops=[];
 for(let y=0;y<=116;y+=8){const h=Math.max(0,(84-y)/74),v=Math.round(128+127*Math.min(1,Math.pow(h,1.5)));stops.push('<stop offset="'+(y/116).toFixed(3)+'" stop-color="rgb('+v+',128,128)"/>');}
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="132" height="116"><linearGradient id="g" x2="0" y2="1">'+stops.join('')+'</linearGradient><rect width="132" height="116" fill="url(#g)"/></svg>';
 return 'data:image/svg+xml,'+encodeURIComponent(svg);
})();

// Flexión de la copa durante la ráfaga: un único bucle de animación anima la
// escala del desplazamiento de las plantas afectadas y lo retira al terminar.
const bending=new Map();
let bendFrame=0;
function bend(el,strength){
 const map=el.querySelector('feDisplacementMap'),groups=el.querySelectorAll('.bp-bend');
 if(!map||!groups.length)return;
 const fid=el.getAttribute('data-wind');
 groups.forEach(g=>g.setAttribute('filter','url(#'+fid+')'));
 bending.set(el,{map,groups,t0:performance.now(),amp:12*strength*(el.getAttribute('data-stage')==='2'?.6:1)});
 bendFrame||=requestAnimationFrame(bendStep);
}
function bendStep(now){
 bendFrame=0;
 for(const [el,b] of bending){
  const t=(now-b.t0)/1000;
  if(t>3.4){b.map.setAttribute('scale','0');b.groups.forEach(g=>g.removeAttribute('filter'));bending.delete(el);continue;}
  // Empuje rápido a favor del viento, rebote y asentamiento amortiguado.
  const s=b.amp*(1-Math.exp(-t/.16))*Math.exp(-t/1.05)*Math.cos(2*Math.PI*t/1.5);
  b.map.setAttribute('scale',s.toFixed(2));
 }
 if(bending.size)bendFrame=requestAnimationFrame(bendStep);
}

// Ráfagas: cada pocos segundos una onda de viento cruza las plantas visibles
// de izquierda a derecha. Solo anima mientras pasa, así el coste es breve.
const live=new Set();
let windTimer=0;
function calm(){return typeof window==='undefined'||!window.matchMedia||window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
function scheduleWind(){
 if(windTimer||calm())return;
 windTimer=setTimeout(()=>{windTimer=0;gust();if(live.size)scheduleWind();},5200+Math.random()*5200);
}
function gust(){
 if(document.hidden||calm())return;
 const strength=(.75+Math.random()*.55).toFixed(2),width=window.innerWidth||1;
 // Cada ráfaga sacude como mucho cinco plantas visibles; la planta en detalle
 // siempre entra. Así el coste no crece con el tamaño del jardín.
 const seen=[...live].filter(el=>{const b=el.getBoundingClientRect();return b.bottom>0&&b.top<window.innerHeight&&b.width>0;});
 const chosen=seen.filter(el=>el.hasAttribute('data-ambient'));
 for(const el of seen.sort(()=>Math.random()-.5)){if(chosen.length>=5)break;if(!chosen.includes(el))chosen.push(el);}
 for(const el of chosen)setTimeout(()=>blow(el,strength),Math.round(el.getBoundingClientRect().left/width*1100));
}

export function blow(el,strength=1){
 if(!el||el.hasAttribute('data-gust'))return;
 el.style.setProperty('--bp-gs',strength);
 el.setAttribute('data-gust','');
 bend(el,+strength);
 setTimeout(()=>el.removeAttribute('data-gust'),7400);
}

// Un único observador detiene el movimiento ambiental fuera de pantalla.
let observer;
const watchers=new WeakMap();
function observe(el){
 if(typeof IntersectionObserver==='undefined'||!el)return ()=>{};
 observer??=new IntersectionObserver(entries=>{for(const e of entries)watchers.get(e.target)?.(e.isIntersecting);},{rootMargin:'80px'});
 watchers.set(el,on=>{if(on){el.setAttribute('data-live','');live.add(el);scheduleWind();}else{el.removeAttribute('data-live');live.delete(el);}});
 observer.observe(el);
 return ()=>{observer.unobserve(el);watchers.delete(el);live.delete(el);};
}

// La planta se recorta por el cuerpo de la maceta: lo que queda bajo el
// sustrato no se ve a través de la cerámica.
function plantClip(pot){
 const g=potGeometry(pot),ri=g.rx-.9,ry=g.ry-.35;
 return 'M-40 -60H172V140H-40Z'+g.body+'M'+(66-ri)+' 84A'+ri+' '+ry+' 0 0 0 '+(66+ri)+' 84Z';
}
export const hasBotanicalSpecies=id=>Object.hasOwn(SPECIES,id);

export default function BotanicalPlant({id,stage=4,animate=true,ambient=false,wilted=false,grounded=false,plotAligned=false}){
 const spec=SPECIES[id]||SPECIES.tomato;
 if(!SPECIES[id])id='tomato';
 const raw=useId().replace(/[^a-z0-9_-]/gi,'');
 const ids=useMemo(()=>({u:n=>'bp'+raw+'-'+n,url:n=>'url(#bp'+raw+'-'+n+')',sheen:'bp'+raw+'-sheen'}),[raw]);
 const items=scene(id,stage);
 const ref=useRef(null);
 useEffect(()=>grounded?undefined:observe(ref.current),[grounded]);
 const pot=spec.pot;
 // En cuadrícula, todas las macetas tocan el suelo a la misma altura.
 const {B,cb}=potGeometry(pot);
 const plotTop=B+Math.max(cb/2,pot.feet?2.4:0)-108;
 // Los brotes son diminutos; se muestran algo más grandes para que se lean en tarjetas pequeñas.
 const lift=stage===1?'matrix(1.45 0 0 1.45 -29.7 -37.8)':undefined;
 return <svg ref={ref} className="pg-plant bp" data-species={id} data-stage={stage} data-tier={spec.tier} data-grow={animate&&stage>0||undefined} data-ambient={ambient||undefined} data-wilted={wilted||undefined} data-wind={!grounded&&stage>=2?ids.u('wind'):undefined} viewBox={grounded?'12 0 108 86':plotAligned?`12 ${plotTop} 108 116`:'12 0 108 116'} preserveAspectRatio={plotAligned?'xMidYMax meet':undefined} aria-hidden="true" focusable="false">
  <defs>
   {!grounded&&potDefs(pot,ids)}
   <linearGradient id={ids.sheen} x1="0" x2="1" y1="0" y2="1">
    <stop stopColor="#0b2014" stopOpacity=".28"/><stop offset=".35" stopColor="#fff" stopOpacity="0"/><stop offset=".62" stopColor="#fffbe0" stopOpacity=".22"/><stop offset="1" stopColor="#fff" stopOpacity=".05"/>
   </linearGradient>
   <radialGradient id={ids.u('glow')}><stop stopColor="#fff6c8" stopOpacity=".85"/><stop offset=".45" stopColor="#ffe08a" stopOpacity=".28"/><stop offset="1" stopColor="#ffe08a" stopOpacity="0"/></radialGradient>
   {spec.defs?.(ids)}
   {!grounded&&<clipPath id={ids.u('plant')}><path clipRule="evenodd" d={plantClip(pot)}/></clipPath>}
   {!grounded&&stage>=2&&<filter id={ids.u('wind')} filterUnits="userSpaceOnUse" x="-20" y="-30" width="172" height="146" colorInterpolationFilters="sRGB">
    <feImage href={WIND_MAP} x="0" y="0" width="132" height="116" preserveAspectRatio="none" result="map"/>
    <feDisplacementMap in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G"/>
   </filter>}
  </defs>
  {!grounded&&spec.backdrop&&stage>=3?spec.backdrop(ids):null}
  {!grounded&&<PotBack p={pot} ids={ids} id={id}/> }
  <g className="bp-bend"><g clipPath={grounded?undefined:ids.url('plant')}><g transform={lift}>{renderItems(items.filter(i=>i.z<5),ids)}</g></g></g>
  {!grounded&&<PotFront p={pot}/> }
  <g className="bp-bend" transform={lift}>{renderItems(items.filter(i=>i.z>=5&&!i.drift),ids)}</g>
  {!grounded&&<g transform={lift}>{renderItems(items.filter(i=>i.drift),ids)}</g>}
 </svg>;
}
