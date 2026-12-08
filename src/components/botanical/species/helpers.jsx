import React from 'react';
import {blade,mix,polar,r,smooth,DEG} from '../geom.js';

// Degradado esférico para frutos y capullos: luz arriba a la izquierda.
export function sphere(id,c,{light='#fff4dc',k=.55}={}){
 return <radialGradient id={id} cx=".36" cy=".3" r=".75" fx=".32" fy=".26">
  <stop stopColor={mix(c,light,k)}/><stop offset=".45" stopColor={c}/><stop offset="1" stopColor={mix(c,'#1a0d10',.55)}/>
 </radialGradient>;
}
export function lin(id,stops,{x1=0,y1=0,x2=1,y2=0}={}){
 return <linearGradient id={id} x1={x1} y1={y1} x2={x2} y2={y2}>{stops.map(([o,c,a],i)=><stop key={i} offset={o} stopColor={c} stopOpacity={a??1}/>)}</linearGradient>;
}

// Hoja compuesta: raquis vivo con foliolos alternos de tamaño irregular.
export function compound(k,x,y,a,{len=18,pairs=3,leaflet={},w=.9,z=2,depth=0,terminal=1,droop=.12,spread=62,colorStem}={}){
 const bend=(k.rand()-.5)*.25+(Math.cos(a*DEG)>0?droop:-droop);
 const pts=[[x,y]];
 for(let i=1;i<=3;i++){const t=i/3,[px,py]=polar(x,y,a+bend*60*t,len*t);pts.push([px,py+(k.wilted?len*.12*t*t:0)+droop*len*t*t*.5]);}
 const rach=k.limb(pts,w,{z:z-.05,tip:.35,flare:.6,color:colorStem});
 for(let i=0;i<pairs;i++){
  const t=.3+.62*i/Math.max(1,pairs-1)*.92,p=rach.at(Math.min(.96,t)),size=(.6+.4*t)*(.85+k.rand()*.3);
  for(const s of [-1,1]){
   if(k.rand()<.08)continue;
   k.leaf(p.x,p.y,p.a+s*(spread+(k.rand()-.5)*22),{len:(leaflet.len||7)*size,width:leaflet.width||.34,shape:leaflet.shape||'ovate',serr:leaflet.serr??.12,teeth:leaflet.teeth||7,bend:(k.rand()-.5)*.3,twist:.55+k.rand()*.4,asym:(k.rand()-.5)*.2,z:z+(s>0?.01:-.01),depth,colors:leaflet.colors,gloss:leaflet.gloss,stalk:.06});
  }
 }
 if(terminal){const p=rach.tip();k.leaf(p.x,p.y,p.a+(k.rand()-.5)*14,{len:(leaflet.len||7)*1.12*terminal,width:leaflet.width||.34,shape:leaflet.shape||'ovate',serr:leaflet.serr??.12,teeth:leaflet.teeth||7,twist:.8,z:z+.02,depth,colors:leaflet.colors,stalk:.05});}
 return rach;
}

// Pétalo suelto en coordenadas locales (base en 0,0 hacia -y).
export function petalD(len,width,shape='petal',o={}){
 return blade({len,width,shape,bend:o.bend||0,twist:o.twist??1,asym:o.asym||0,notch:o.notch||0,serr:o.serr||0,teeth:o.teeth||5,wave:o.wave||0}).outline;
}

// Flor estrellada de cinco pétalos con pétalos reflejos y cono de anteras.
export function starFlower({petal='#ffd640',edge='#b57f17',center='#e2b22a',n=5,len=4.6,open=1,rot=0,width=.34,anther=true}){
 return <g transform={'rotate('+rot+')'}>
  {Array.from({length:n},(_,i)=>{
   const a=i*360/n-90+(i%2?6:-4);
   return <g key={i} transform={'rotate('+r(a)+') scale('+r(.45+.55*open)+' '+r(.6+.4*open)+')'}>
    <path d={petalD(len*(.92+(i%3)*.06),width,'tepal',{bend:(i%2?.12:-.1)})} fill={petal} stroke={edge} strokeWidth=".26"/>
    <path d={'M.6 0L'+r(len*.86)+' '+(i%2?.2:-.2)} stroke={mix(petal,'#fff',.4)} strokeWidth=".3" opacity=".7"/>
   </g>;
  })}
  {anther&&<><circle r={r(len*.34)} fill={center} stroke={edge} strokeWidth=".25"/><path d={'M0 '+r(-len*.32)+'L'+r(len*.12)+' 0 0 '+r(len*.32)+' '+r(-len*.12)+' 0Z'} fill={mix(center,'#7a4c0e',.35)}/></>}
 </g>;
}

// Partícula de ambiente que asciende y se desvanece.
export function mote(k,x,y,{color='#fff3b0',size=.7,dur=7,delay=0,dx=3,dy=-20,z=20}){
 k.part(x,y,()=> <circle className="bp-mote" r={size} fill={color} style={{'--bp-f':dur+'s','--bp-t':-delay+'s','--bp-x':dx+'px','--bp-y':dy+'px'}}/>,{z,sway:0,grow:'leaf'});
}
// Pétalo u hoja que cae lentamente desde su posición en la copa.
export function fall(k,x,y,draw,{dur=14,delay=0,dx=-8,dy=26,rot=150,z=19}){
 k.part(x,y,ids=> <g className="bp-fall" style={{'--bp-f':dur+'s','--bp-t':-delay+'s','--bp-x':dx+'px','--bp-y':dy+'px','--bp-r':rot+'deg'}}>{draw(ids)}</g>,{z,sway:0,grow:'leaf'});
}
export {blade,mix,polar,r,smooth,DEG};
