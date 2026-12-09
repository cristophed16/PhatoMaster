import React from 'react';
import {DEG,blade,mix,polar,r,ribbon,seeded,smooth} from './geom.js';


// Taller de dibujo: cada especie describe su anatomía con estas piezas y el
// lienzo las ordena por profundidad. Nada aquí rota la planta completa.
export function makeKit(id,stage,pal){
 const rand=seeded(id+'#'+stage);
 const items=[];let order=0;
 const kit={id,stage,rand,pal,items,
  rnd:(a,b)=>a+(b-a)*rand(),
  pick:list=>list[Math.floor(rand()*list.length)],
  // Ramas, tallos y troncos: cinta con hombro, sombra propia, luz y corteza.
  limb(ctrl,w,o={}){
   const rb=ribbon(ctrl,w,{rand,...o});
   const kind=o.kind||'herb';
   const base=o.color||(kind==='wood'?pal.bark:pal.stem);
   const marks=[];
   if(kind==='wood'&&w>1.6){
    const n=Math.round(rb.spline.length/(o.barkStep||3.2));
    for(let i=0;i<n;i++){
     const k=Math.min(rb.center.length-2,Math.floor(rand()*rb.center.length*.92)),c=rb.center[k],nn=rb.normals[k],wd=rb.widths[k];
     if(wd<1.4)continue;
     const off=(rand()-.5)*.62*wd,len=wd*(.55+rand()*1.1),tg=[-nn[1],nn[0]],bow=(rand()-.5)*wd*.3;
     const a=[c[0]+nn[0]*off,c[1]+nn[1]*off],b=[a[0]+tg[0]*len,a[1]+tg[1]*len];
     if(Math.max(a[1],b[1])>84.2)continue;
     marks.push('M'+r(a[0])+' '+r(a[1])+'Q'+r((a[0]+b[0])/2+nn[0]*bow)+' '+r((a[1]+b[1])/2+nn[1]*bow)+' '+r(b[0])+' '+r(b[1]));
    }
   }
   if(o.hairs){
    for(let k=1;k<rb.center.length-1;k+=1){
     const c=rb.center[k],nn=rb.normals[k],wd=rb.widths[k];
     for(const s of [1,-1])marks.push('M'+r(c[0]+nn[0]*s*wd*.45)+' '+r(c[1]+nn[1]*s*wd*.45)+'l'+r(nn[0]*s*.9-nn[1]*.6)+' '+r(nn[1]*s*.9+nn[0]*.6));
    }
   }
   items.push({type:'limb',z:o.z??1,o:order++,rb,base,ink:o.ink||pal.ink,shade:o.shade||mix(base,pal.ink,.55),light:o.light||mix(base,'#fff6d8',.45),marks:marks.join(''),kind,hairs:o.hairs,grow:o.grow??ctrl[0]});
   const handle={
    at(t){
     const i=Math.round(t*(rb.center.length-1)),[x,y]=rb.center[i],[tx,ty]=rb.spline.tangent(t);
     return {x,y,a:Math.atan2(ty,tx)/DEG,w:rb.widths[i]};
    },
    tip(){return handle.at(1);},
   };
   return handle;
  },
  // Hoja con nervio, media lámina en sombra, brillo y venas secundarias.
  leaf(x,y,a,o={}){
   let ang=a;
   const tone=o.tone??rand();
   const tones=o.colors||pal.leaf;
   let fill=tone<.5?mix(tones[0],tones[1],tone*2):mix(tones[1],tones[2],(tone-.5)*2);
   if(o.depth)fill=mix(fill,pal.ink,Math.min(.55,o.depth*.28));
   const g=blade({...o,len:o.len||10});
   const spots=o.spots?Array.from({length:o.spots},()=>{const t=.12+rand()*.7,L=o.len||10;return [t*L,(rand()-.5)*(o.width||.3)*L*1.1*Math.sin(Math.PI*t),.25+rand()*.35];}):null;
   items.push({type:'leaf',spots,spotColor:o.spotColor,z:o.z??2,o:order++,x,y,a:ang,g,fill,edge:o.edge||mix(fill,pal.ink,.6),rib:o.rib||mix(fill,'#f4f7c6',.5),veins:o.veins!==false,half:o.half!==false,gloss:o.gloss,sway:o.sway??1,under:o.under});
  },
  // Pieza libre (flor, fruto, brote): render recibe las referencias del lienzo.
  part(x,y,render,o={}){
   items.push({type:'part',z:o.z??3,o:order++,x,y,a:o.a||0,s:o.s||1,render,sway:o.sway??.6,cls:o.cls,grow:o.grow??'crown'});
  },
  // Tierra apelmazada que asienta un tallo dentro del sustrato.
  base(x,w=4){
   items.push({type:'raw',z:.6,o:order++,el:<ellipse key={'b'+order} cx={r(x)} cy="84.3" rx={r(w*1.05)} ry={r(w*.32)} fill="#1d120c" opacity=".38"/>});
   items.push({type:'raw',z:4.5,o:order++,el:<path key={'c'+order} d={smooth([[x-w*.95,84.9],[x-w*.4,83.9],[x+w*.3,84.2],[x+w*.95,84.95]],false)+'Q'+r(x)+' 85.8 '+r(x-w*.95)+' 84.9Z'} fill={pal.soil?.[1]||'#5a3b28'} opacity=".95"/>});
  },
  raw(el,z=3){items.push({type:'raw',z,o:order++,el});},
  polar,
 };
 return kit;
}

const growOrigin=it=>it.type==='limb'?r(it.grow[0])+'px '+r(it.grow[1])+'px':'0px 0px';

export function renderItems(items,ids){
 const sorted=[...items].sort((a,b)=>a.z-b.z||a.o-b.o);
 return sorted.map((it,i)=>{
  const k=i;
  if(it.type==='raw')return React.cloneElement(it.el,{key:'r'+k});
  if(it.type==='limb'){
   const rb=it.rb;
   return <g key={k} className="bp-limb" style={{'--bp-i':Math.min(it.o,14),transformOrigin:growOrigin(it)}}>
    <path d={rb.body} fill={it.base} stroke={it.ink} strokeWidth={it.kind==='wood'?.42:.3} strokeLinejoin="round"/>
    <path d={rb.shade} fill={it.shade} opacity=".5"/>
    {it.kind==='wood'&&<path d={rb.core} fill={it.ink} opacity=".22"/>}
    <path d={rb.light} fill={it.light} opacity={it.kind==='wood'?.45:.55}/>
    {it.marks&&<path d={it.marks} fill="none" stroke={it.hairs?it.light:it.ink} strokeWidth={it.hairs?.22:.32} opacity={it.hairs?.55:.42} strokeLinecap="round"/>}
   </g>;
  }
  // Ráfaga: la onda cruza la copa de izquierda a derecha y dobla más lo alto.
  const lift=Math.min(1.5,Math.max(.45,(92-(it.y??80))/42));
  const sway={'--bp-d':(5.2+((it.o*37)%29)/10)+'s','--bp-t':-((it.o*53)%61)/10+'s','--bp-a':(it.sway*2.1).toFixed(2)+'deg','--bp-i':Math.min(it.o,18),
   '--bp-ga':(it.sway*6.5*lift).toFixed(2)+'deg','--bp-wd':Math.round(Math.max(0,(it.x??66)-30)*13+(it.o%5)*35)+'ms'};
  if(it.type==='leaf'){
   const g=it.g;
   return <g key={k} transform={'translate('+r(it.x)+' '+r(it.y)+') rotate('+r(it.a)+')'}>
    <g className="bp-grow-leaf" style={sway}><g className={it.sway&&it.o%2===0?(it.o%3===0?'bp-w bp-sway':'bp-w'):it.sway&&it.o%3===0?'bp-sway':undefined}>
     <path d={g.outline} fill={it.fill} stroke={it.edge} strokeWidth=".34" strokeLinejoin="round"/>
     <path d={g.outline} fill={'url(#'+ids.sheen+')'}/>
     {it.half&&<path d={g.half} fill={it.under||it.edge} opacity={it.under?.85:.3}/>}
     {it.gloss&&<path d={g.rib} fill="none" stroke="#fffbe6" strokeWidth=".9" opacity=".18" transform="translate(0 -.9)" strokeLinecap="round"/>}
     <path d={g.rib} fill="none" stroke={it.rib} strokeWidth=".42" opacity=".75" strokeLinecap="round"/>
     {it.veins&&g.veins&&<path d={g.veins} fill="none" stroke={it.rib} strokeWidth=".24" opacity=".45" strokeLinecap="round"/>}
     {it.spots&&it.spots.map(([x,y,s],j)=><ellipse key={j} cx={r(x)} cy={r(y)} rx={r(s*1.6)} ry={r(s*.7)} fill={it.spotColor||'#eef5e4'} opacity=".7"/>)}
    </g></g>
   </g>;
  }
  return <g key={k} transform={'translate('+r(it.x)+' '+r(it.y)+')'+(it.a?' rotate('+r(it.a)+')':'')+(it.s!==1?' scale('+r(it.s)+')':'')}>
   <g className={it.grow==='crown'?'bp-grow-crown':it.grow==='none'?undefined:'bp-grow-leaf'} style={sway}><g className={[it.sway?(it.grow==='crown'?'bp-w bp-nod':'bp-w bp-sway'):'',it.cls||''].join(' ').trim()||undefined}>{it.render(ids)}</g></g>
  </g>;
 });
}

// Utilidades para flores y frutos dibujados pieza a pieza.
export function petals(n,draw,{start=0,spread=360,jitter=0,rand}={}){
 return Array.from({length:n},(_,i)=>{
  const a=start+(spread===360?i*360/n:(n>1?-spread/2+i*spread/(n-1):0))+(jitter&&rand?(rand()-.5)*jitter:0);
  return draw(a,i);
 });
}
export const leafPath=o=>blade(o);
export {mix,polar,r,smooth,DEG};
