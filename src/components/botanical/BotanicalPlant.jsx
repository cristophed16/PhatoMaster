import React,{useEffect,useId,useMemo,useRef} from 'react';
import {makeKit,renderItems} from './kit.jsx';
import {PotBack,PotFront,potDefs,potGeometry} from './pot.jsx';
import {SPECIES} from './species/index.js';
import './botanical.css';

const cache=new Map();
function scene(id,stage,wilted){
 const key=id+'|'+stage+'|'+(wilted?1:0);
 if(cache.has(key))return cache.get(key);
 const spec=SPECIES[id];
 const kit=makeKit(id,stage,wilted,spec.palette);
 if(stage===0)(spec.seed||defaultSeed)(kit);
 else spec.grow(kit);
 if(stage>=3&&!wilted&&spec.ambient)spec.ambient(kit);
 if(cache.size>400)cache.clear();
 cache.set(key,kit.items);
 return kit.items;
}
function defaultSeed(k){
 k.raw(<g key="s"><ellipse cx="66" cy="84.6" rx="3.2" ry=".9" fill="#2a1a10" opacity=".45"/><ellipse cx="66.4" cy="84" rx="1.8" ry="1.15" fill={k.pal.seed||'#c9a468'} stroke="#6a4a2c" strokeWidth=".3"/></g>,1);
}

// Un único observador detiene el movimiento ambiental fuera de pantalla.
let observer;
const watchers=new WeakMap();
function observe(el){
 if(typeof IntersectionObserver==='undefined'||!el)return ()=>{};
 observer??=new IntersectionObserver(entries=>{for(const e of entries)watchers.get(e.target)?.(e.isIntersecting);},{rootMargin:'80px'});
 watchers.set(el,on=>on?el.setAttribute('data-live',''):el.removeAttribute('data-live'));
 observer.observe(el);
 return ()=>{observer.unobserve(el);watchers.delete(el);};
}

// La planta se recorta por el cuerpo de la maceta: lo que queda bajo el
// sustrato no se ve a través de la cerámica.
function plantClip(pot){
 const g=potGeometry(pot),ri=g.rx-.9,ry=g.ry-.35;
 return 'M-40 -60H172V140H-40Z'+g.body+'M'+(66-ri)+' 84A'+ri+' '+ry+' 0 0 0 '+(66+ri)+' 84Z';
}
export const hasBotanicalSpecies=id=>Object.hasOwn(SPECIES,id);

export default function BotanicalPlant({id,stage=4,wilted=false,animate=true,ambient=false}){
 const spec=SPECIES[id]||SPECIES.tomato;
 if(!SPECIES[id])id='tomato';
 const raw=useId().replace(/[^a-z0-9_-]/gi,'');
 const ids=useMemo(()=>({u:n=>'bp'+raw+'-'+n,url:n=>'url(#bp'+raw+'-'+n+')',sheen:'bp'+raw+'-sheen'}),[raw]);
 const items=scene(id,stage,!!wilted);
 const ref=useRef(null);
 useEffect(()=>observe(ref.current),[]);
 const pot=spec.pot;
 // Los brotes son diminutos; se muestran algo más grandes para que se lean en tarjetas pequeñas.
 const lift=stage===1?'matrix(1.45 0 0 1.45 -29.7 -37.8)':undefined;
 return <svg ref={ref} className="pg-plant bp" data-species={id} data-stage={stage} data-wilted={wilted||undefined} data-tier={spec.tier} data-grow={animate&&stage>0||undefined} data-ambient={ambient||undefined} viewBox="12 0 108 116" aria-hidden="true" focusable="false">
  <defs>
   {potDefs(pot,ids)}
   <linearGradient id={ids.sheen} x1="0" x2="1" y1="0" y2="1">
    <stop stopColor="#0b2014" stopOpacity=".28"/><stop offset=".35" stopColor="#fff" stopOpacity="0"/><stop offset=".62" stopColor="#fffbe0" stopOpacity=".22"/><stop offset="1" stopColor="#fff" stopOpacity=".05"/>
   </linearGradient>
   <radialGradient id={ids.u('glow')}><stop stopColor="#fff6c8" stopOpacity=".85"/><stop offset=".45" stopColor="#ffe08a" stopOpacity=".28"/><stop offset="1" stopColor="#ffe08a" stopOpacity="0"/></radialGradient>
   {spec.defs?.(ids)}
   {wilted&&<filter id={ids.u('wilt')} colorInterpolationFilters="sRGB"><feColorMatrix type="saturate" values=".42"/><feColorMatrix values=".92 .1 0 0 .05  .05 .86 0 0 .04  0 .05 .7 0 0  0 0 0 1 0"/></filter>}
   <clipPath id={ids.u('plant')}><path clipRule="evenodd" d={plantClip(pot)}/></clipPath>
  </defs>
  {spec.backdrop&&stage>=3&&!wilted?spec.backdrop(ids):null}
  <PotBack p={pot} ids={ids} id={id}/>
  <g filter={wilted?ids.url('wilt'):undefined}><g clipPath={ids.url('plant')}><g transform={lift}>{renderItems(items.filter(i=>i.z<5),ids,{wilted})}</g></g></g>
  <PotFront p={pot}/>
  <g filter={wilted?ids.url('wilt'):undefined} transform={lift}>{renderItems(items.filter(i=>i.z>=5),ids,{wilted})}</g>
 </svg>;
}
