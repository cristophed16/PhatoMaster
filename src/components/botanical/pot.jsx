import React from 'react';
import {r,mix,seeded,smooth} from './geom.js';

// Macetas: cuerpo torneado con sombreado cilíndrico, borde con grosor,
// pared interior en sombra y sustrato con textura. El labio frontal se pinta
// después de la planta para que los tallos nazcan dentro del sustrato.
export function potGeometry(p){
 const rx=p.rx??24,bx=p.bx??rx*.72,h=p.h??16,bulge=p.bulge??0,cb=p.cb??3,ry=p.ry??rx*.2;
 const L=66-rx,R=66+rx,B=84+h;
 const body='M'+r(L)+' 84C'+r(L-bulge)+' '+r(84+h*.42)+' '+r(66-bx-bulge*.5)+' '+r(84+h*.86)+' '+r(66-bx)+' '+r(B)+'Q66 '+r(B+cb)+' '+r(66+bx)+' '+r(B)+'C'+r(66+bx+bulge*.5)+' '+r(84+h*.86)+' '+r(R+bulge)+' '+r(84+h*.42)+' '+r(R)+' 84Z';
 return {rx,bx,h,ry,body,L,R,B,cb};
}

export function PotBack({p,ids,id}){
 const g=potGeometry(p),{rx,ry,h,B,bx}=g;
 const [dark,mid,light]=p.colors,rim=p.rim||light,soil=p.soil||['#2d1d14','#5a3b28','#7d5a3c'];
 const lip=p.lip??1.3,ro=rx+lip,ri=rx-.9;
 const rand=seeded(id+'-soil');
 const crumbs=[];
 const top=p.top||'plain';
 const nCrumbs=top==='plain'?10:top==='bark'?14:20;
 for(let i=0;i<nCrumbs;i++){
  const a=rand()*Math.PI*2,d=Math.sqrt(rand())*.86,x=66+Math.cos(a)*(ri-1.6)*d,y=84.4+Math.sin(a)*(ry-.9)*d;
  if(top==='pebble'||top==='sand')crumbs.push(<ellipse key={i} cx={r(x)} cy={r(y)} rx={r(.55+rand()*.9)} ry={r(.35+rand()*.45)} fill={mix(p.pebble||'#cfc4ad','#7d7464',rand()*.6)} stroke="#5c5346" strokeWidth=".15"/>);
  else if(top==='moss')crumbs.push(<ellipse key={i} cx={r(x)} cy={r(y)} rx={r(.9+rand()*1.6)} ry={r(.4+rand()*.5)} fill={mix('#4f7d3a','#9cbf5a',rand())} opacity=".92"/>);
  else if(top==='bark')crumbs.push(<path key={i} d={'M'+r(x-1)+' '+r(y)+'l'+r(1.2+rand())+' '+r(-.4+rand()*.6)+'l.6 .6l-'+r(1.4+rand())+' .3Z'} fill={mix('#6c4a2f','#a37650',rand())}/>);
  else crumbs.push(<circle key={i} cx={r(x)} cy={r(y)} r={r(.25+rand()*.4)} fill={mix(soil[2],'#e8d2a8',rand()*.4)} opacity=".7"/>);
 }
 return <g className="bp-pot">
  <ellipse cx="66" cy={r(B+(p.feet?2.4:.6))} rx={r(Math.max(bx,rx*.8)+7)} ry="3.6" fill={'url(#'+ids.u('shadow')+')'}/>
  {p.feet&&[-1,1].map(s=><path key={s} d={'M'+r(66+s*bx*.78-2.4)+' '+r(B-1)+'h4.8l-.6 3.4h-3.6Z'} fill={dark} stroke={p.ink||mix(dark,'#000',.4)} strokeWidth=".35"/>)}
  <path d={g.body} fill={'url(#'+ids.u('pot')+')'} stroke={p.ink||mix(dark,'#000',.45)} strokeWidth=".45"/>
  <g clipPath={'url(#'+ids.u('potclip')+')'}>
   <path d={g.body} fill={'url(#'+ids.u('potshade')+')'}/>
   {p.decor?.(ids,g)}
   <ellipse cx="66" cy={r(84+(p.band||0)+.8)} rx={r(rx+3)} ry={r(ry+1.4)} fill="#000" opacity=".16"/>
  </g>
  {p.band?<path d={'M'+r(66-ro)+' 84L'+r(66-ro+.35)+' '+r(84+p.band)+'A'+r(ro-.35)+' '+r(ry+.5)+' 0 0 0 '+r(66+ro-.35)+' '+r(84+p.band)+'L'+r(66+ro)+' 84Z'} fill={'url(#'+ids.u('pot')+')'} stroke={p.ink||mix(dark,'#000',.45)} strokeWidth=".4"/>:null}
  {p.band?<path d={'M'+r(66-ro+.35)+' '+r(84+p.band)+'A'+r(ro-.35)+' '+r(ry+.5)+' 0 0 0 '+r(66+ro-.35)+' '+r(84+p.band)} fill="none" stroke="#000" strokeWidth=".7" opacity=".18"/>:null}
  <ellipse cx="66" cy="84" rx={r(ro)} ry={r(ry+.45)} fill={rim} stroke={p.ink||mix(dark,'#000',.45)} strokeWidth=".4"/>
  <ellipse cx="66" cy="84" rx={r(ri)} ry={r(ry-.35)} fill={mix(dark,'#000',.45)}/>
  <ellipse cx="66" cy="84.45" rx={r(ri-.15)} ry={r(ry-.5)} fill={'url(#'+ids.u('soil')+')'}/>
  {crumbs}
 </g>;
}

export function PotFront({p}){
 const {rx,ry}=potGeometry(p),lip=p.lip??1.3,ro=rx+lip,ri=rx-.9;
 const rim=p.rim||p.colors[2];
 return <g className="bp-pot-lip">
  <path d={'M'+r(66-ro)+' 84A'+r(ro)+' '+r(ry+.45)+' 0 0 0 '+r(66+ro)+' 84L'+r(66+ri)+' 84A'+r(ri)+' '+r(ry-.35)+' 0 0 1 '+r(66-ri)+' 84Z'} fill={rim} stroke={p.ink||mix(p.colors[0],'#000',.45)} strokeWidth=".35"/>
  <path d={'M'+r(66-ro+2)+' '+r(84+ry*.55)+'Q'+r(66-ro*.45)+' '+r(84+ry+.6)+' '+r(66-ro*.05)+' '+r(84+ry+.5)} fill="none" stroke="#fff" strokeWidth=".6" opacity=".45" strokeLinecap="round"/>
 </g>;
}

export function potDefs(p,ids){
 const [dark,mid,light]=p.colors,{ry}=potGeometry(p),soil=p.soil||['#2d1d14','#5a3b28','#7d5a3c'];
 return <>
  <linearGradient id={ids.u('pot')} x1="0" x2="1">
   <stop stopColor={dark}/><stop offset=".2" stopColor={mid}/><stop offset=".36" stopColor={light}/><stop offset=".55" stopColor={mid}/><stop offset=".86" stopColor={mix(mid,dark,.6)}/><stop offset="1" stopColor={dark}/>
  </linearGradient>
  <linearGradient id={ids.u('potshade')} x1="0" x2="0" y1="0" y2="1">
   <stop stopColor="#000" stopOpacity="0"/><stop offset=".65" stopColor="#000" stopOpacity="0"/><stop offset="1" stopColor="#000" stopOpacity=".28"/>
  </linearGradient>
  <radialGradient id={ids.u('soil')} cx=".45" cy=".35" r=".7"><stop stopColor={soil[2]}/><stop offset=".6" stopColor={soil[1]}/><stop offset="1" stopColor={soil[0]}/></radialGradient>
  <radialGradient id={ids.u('shadow')}><stop stopColor="#1d2521" stopOpacity=".42"/><stop offset=".7" stopColor="#1d2521" stopOpacity=".12"/><stop offset="1" stopColor="#1d2521" stopOpacity="0"/></radialGradient>
  <clipPath id={ids.u('potclip')}><path d={potGeometry(p).body}/></clipPath>
 </>;
}
export {smooth};
