import React from 'react';
import {lin,mix,petalD,polar,r,sphere,fall,mote,DEG} from './helpers.jsx';
import {growBranches,leafTwig} from './trees.jsx';

/* Plantas de especialidad: no se compran. Cada una se gana al acertar 30
   preguntas distintas de una especialidad y guarda un guiño a ella en su
   maceta. Las fases siguen la misma anatomía de crecimiento que el resto:
   semilla, brote, desarrollo vegetativo, capullos y madurez. */

const seedMound=(k,draw)=>k.raw(<g key="seed"><ellipse cx="66" cy="84.9" rx="5" ry="1.1" fill="#21130b" opacity=".45"/>{draw}</g>,1);
// Azar fijo por índice para dibujos que se repiten dentro de un render.
const hash=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const droop=a=>(a+90)*.006;

/* ───────── Hongo de Fleming · Infectología ─────────
   Micelio blanco, primordios, botones cerrados y por último un racimo de
   setas de sombrero ámbar con láminas luminosas y manchas de moho azul
   verdoso, el guiño a la penicilina. Crecen junto a un tronco caído. */
function capArt(ids,w,open,bloom){
 const h=w*(open?.58:.95);
 if(!open)return <g>
  <path d={'M'+r(-w)+' .2C'+r(-w)+' '+r(-h*1.35)+' '+r(w)+' '+r(-h*1.35)+' '+r(w)+' .2Q0 '+r(w*.32)+' '+r(-w)+' .2Z'} fill={ids.url('fm-cap')} stroke="#5a3a1e" strokeWidth=".3"/>
  <ellipse cx={r(-w*.32)} cy={r(-h*.7)} rx={r(w*.28)} ry={r(h*.22)} fill="#fff" opacity=".35" transform={'rotate(-25 '+r(-w*.32)+' '+r(-h*.7)+')'}/>
 </g>;
 const gills=[];
 for(let i=1;i<18;i++){const t=i/18*Math.PI;gills.push('M0 .6L'+r(-Math.cos(t)*w*.95)+' '+r(.3+Math.sin(t)*w*.2));}
 return <g>
  <ellipse cy="1.6" rx={r(w*.95)} ry={r(w*.32)} fill={ids.url('fm-glow')} className="bp-flicker"/>
  <ellipse cy=".3" rx={r(w)} ry={r(w*.22)} fill="#f4deb0" stroke="#7a5a32" strokeWidth=".25"/>
  <path d={gills.join('')} stroke="#b88a52" strokeWidth=".18" opacity=".85"/>
  <path d={'M'+r(-w)+' .3C'+r(-w*.98)+' '+r(-h*.8)+' '+r(-w*.45)+' '+r(-h*1.12)+' 0 '+r(-h*1.12)+'C'+r(w*.45)+' '+r(-h*1.12)+' '+r(w*.98)+' '+r(-h*.8)+' '+r(w)+' .3Q'+r(w*.75)+' -.5 '+r(w*.5)+' 0Q'+r(w*.2)+' -.6 0 -.1Q'+r(-w*.25)+' -.6 '+r(-w*.5)+' 0Q'+r(-w*.78)+' -.5 '+r(-w)+' .3Z'} fill={ids.url('fm-cap')} stroke="#5a3a1e" strokeWidth=".32"/>
  {bloom&&[[-.42,-.6,.26],[.2,-.88,.2],[.52,-.46,.15]].map(([x,y,s],i)=><g key={i}>
   <ellipse cx={r(x*w)} cy={r(y*h)} rx={r(s*w)} ry={r(s*w*.55)} fill="#7cc8b0" opacity=".6"/>
   <ellipse cx={r(x*w)} cy={r(y*h)} rx={r(s*w*.5)} ry={r(s*w*.28)} fill="#2f8a7a" opacity=".55"/>
   <ellipse cx={r(x*w)} cy={r(y*h)} rx={r(s*w)} ry={r(s*w*.55)} fill="none" stroke="#f4fff8" strokeWidth=".22" strokeDasharray=".3 .35" opacity=".85"/>
  </g>)}
  <path d={'M'+r(-w*.72)+' '+r(-h*.45)+'Q'+r(-w*.48)+' '+r(-h*1)+' '+r(w*.05)+' '+r(-h*1.04)} fill="none" stroke="#fff8e4" strokeWidth={r(Math.max(.3,w*.1))} opacity=".38" strokeLinecap="round"/>
 </g>;
}
const flemingMushroom={
 tier:'logro',
 palette:{ink:'#3a2a1e',stem:'#efe2c6',bark:'#6e5440',leaf:['#3f6e34','#6a9a42','#a8c862'],seed:'#d8c8a8',soil:['#1e1a12','#3e3424','#5e5038']},
 pot:{rx:22,bx:19,h:9,bulge:1,band:1.2,cb:1,colors:['#4e7e86','#9fcdd0','#eefafa'],rim:'#d4eeee',ink:'#2f5a60',top:'moss',
  decor:(ids,g)=><g fill="none" stroke="#2f5a60" strokeWidth=".35" opacity=".5">{[[52,89.6,1.6],[58,91.8,1],[73,90,1.3],[80,91.4,1.9],[66,91.2,.8]].map(([x,y,rr],i)=><g key={i}><circle cx={x} cy={y} r={rr}/><circle cx={x} cy={y} r={r(rr*.45)} fill="#2f5a60" opacity=".45"/></g>)}<path d={'M'+(g.L+1)+' 87.4q'+(g.rx-1)+' 2.4 '+(2*g.rx-2)+' 0'} stroke="#ffffff" opacity=".8"/></g>},
 defs:ids=><>
  <radialGradient id={ids.u('fm-cap')} cx=".42" cy=".22" r=".95"><stop stopColor="#fff1cf"/><stop offset=".32" stopColor="#efc07a"/><stop offset=".72" stopColor="#b8703a"/><stop offset="1" stopColor="#6e3a1a"/></radialGradient>
  <radialGradient id={ids.u('fm-glow')}><stop stopColor="#e2fff4" stopOpacity=".85"/><stop offset=".6" stopColor="#8ef0d0" stopOpacity=".25"/><stop offset="1" stopColor="#8ef0d0" stopOpacity="0"/></radialGradient>
 </>,
 seed(k){seedMound(k,<g><path d="M59 84.6q3.4-1.6 7 0t7 .2M62 85.3q2 1 4 0" fill="none" stroke="#f4efe2" strokeWidth=".3" opacity=".8"/>{[[62,84],[64.4,83.4],[66.6,84.2],[68.8,83.6],[70.4,84.4],[65,85],[67.8,85.1]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%3?.35:.5} fill={i%2?'#7a5a32':'#4aa890'}/>)}</g>);},
 grow(k){
  const s=k.stage;
  k.raw(<path key="myc" d="M49 84.8q4-1.4 8-.2t8-.4 8 .6 7-.6M53 85.6q5 .8 10-.2m4 .4q5 .9 9-.4M58 84q2-.8 4-.2" fill="none" stroke="#f6f2e6" strokeWidth=".3" opacity=".72"/>,4.6);
  if(s>=2){
   const L=s===2?.7:1;
   k.limb([[66-20*L,84.2],[60,82.2-.6*L],[72,82.4-.8*L],[66+20*L,83.8]],3.4+2.2*L,{kind:'wood',tip:.9,flare:0,z:.9,color:'#7a5a40',barkStep:1.8});
   k.raw(<g key="logcut"><ellipse cx={r(66-20*L)} cy="83.4" rx={r(1.2+.6*L)} ry={r(1.8+1.1*L)} fill="#c8a070" stroke="#4a3020" strokeWidth=".3"/><ellipse cx={r(66-20*L)} cy="83.4" rx={r(.6+.3*L)} ry={r(1+.6*L)} fill="none" stroke="#8a6440" strokeWidth=".25"/></g>,.95);
   k.raw(<g key="logmoss">{[[54,80.6,3],[61,79.4,2.4],[70,79.4,3.2],[78,80.6,2.2]].slice(0,s===2?2:4).map(([x,y,w],i)=><ellipse key={i} cx={x} cy={r(y+(1-L)*2)} rx={w} ry=".9" fill={i%2?'#6a9a42':'#8ab84e'} opacity=".9"/>)}</g>,.96);
  }
  // [x, alto, ancho del sombrero, inclinación, grosor del pie, abierto, moho]
  const caps=s===1?[[62,82,1.1,0,.8],[66.5,81.2,1.4,1,1],[70,82.4,1,0,.7]]
   :s===2?[[60,74,3.2,-1,1.8],[68,70,3.8,1,2.2],[74,77,2.6,2,1.5],[64,79,1.8,0,1]]
   :s===3?[[58,62,6,-2,2.6,1],[70,56,7,2,3,1],[76,70,3.4,3,1.8],[52,72,3,-2,1.6],[65,76,2,0,1.1]]
   :[[61,40,11,-3,3.8,1,1],[73,50,8.5,3,3,1,0],[52,58,6.4,-4,2.4,1,1],[80,62,6,4,2.2,1,0],[67,68,4.2,1,1.6,1,0],[46,70,3.4,-2,1.3],[86,74,2.4,2,1]];
  caps.forEach(([x,y,w,dx,sw,open,bloom],i)=>{
   const z=2+i*.1;
   const st=k.limb([[x,85.3],[x+dx*.25,(85+y)/2],[x+dx,y+(open?w*.08:0)]],sw,{color:'#f0e4ca',ink:'#7a6448',tip:.78,flare:.6,z});
   if(open&&w>6){const q=st.at(.74);k.part(q.x,q.y,()=><path d={'M'+r(-sw*.62)+' 0Q0 '+r(sw*.5)+' '+r(sw*.62)+' 0L'+r(sw*.75)+' 1.1Q0 '+r(1.1+sw*.5)+' '+r(-sw*.75)+' 1.1Z'} fill="#f6ead0" stroke="#8a7050" strokeWidth=".25"/>,{z:z+.05,sway:0,grow:'leaf'});}
   k.part(x+dx,y,ids=>capArt(ids,w,!!open,!!bloom),{z:z+.06,a:dx*2.2,sway:.22});
  });
 },
 ambient(k){
  if(k.stage<3)return;
  mote(k,61,44,{color:'#dffff2',size:.5,dur:9,delay:0,dx:-4,dy:-26});
  mote(k,73,53,{color:'#fff3d6',size:.45,dur:8,delay:3,dx:5,dy:-24});
  if(k.stage===4){mote(k,55,60,{color:'#dffff2',size:.4,dur:10,delay:6,dx:-6,dy:-22});mote(k,80,64,{color:'#bff5e4',size:.4,dur:9,delay:4.5,dx:4,dy:-24});}
  // Soplo de esporas: una nube breve que sale de las láminas.
  const puff=(x,y,d)=>k.part(x,y,()=><g>{[[-5,-3],[-3,-6],[0,-7],[3,-6],[5,-3],[-1.5,-4],[2,-2.5]].map(([dx,dy],i)=><circle key={i} className="bp-puff" r={i%2?.35:.5} fill={i%3?'#e6fff4':'#9ef0d4'} style={{'--bp-x':dx+'px','--bp-y':dy+'px','--bp-t':-(d+i*.08)+'s'}}/>)}</g>,{z:19,sway:0,grow:'none'});
  if(k.stage===4){puff(58,42,0);puff(76,51.6,3.4);puff(48,59.6,5.2);}else puff(68,57,1);
 },
};

/* ───────── Dedalera (digital) · Cardiología ─────────
   Roseta de hojas aterciopeladas y una espiga alta de campanas tubulares,
   moteadas por dentro, que se abren de abajo arriba. La digital, el
   glucósido cardiaco clásico. Maceta con un trazo de ritmo sinusal. */
function bell(ids,L,open){
 if(!open)return <g><ellipse cx={r(L*.5)} rx={r(L*.55)} ry={r(L*.28)} fill={ids.url('fx-bud')} stroke="#2e3a22" strokeWidth=".25"/><path d={'M'+r(L*.15)+' '+r(-L*.12)+'Q'+r(L*.5)+' '+r(-L*.26)+' '+r(L*.85)+' '+r(-L*.1)} fill="none" stroke="#fff" strokeWidth=".3" opacity=".35"/></g>;
 const m=L*.3;
 return <g>
  <path d={'M0 0l1.2-.9.4 1.8Z'} fill="#5a7a42"/>
  <path d={'M0 '+r(-L*.12)+'C'+r(L*.4)+' '+r(-L*.16)+' '+r(L*.78)+' '+r(-m*.85)+' '+r(L)+' '+r(-m)+'Q'+r(L*1.12)+' 0 '+r(L)+' '+r(m)+'C'+r(L*.78)+' '+r(m*.85)+' '+r(L*.4)+' '+r(L*.16)+' 0 '+r(L*.12)+'Z'} fill={ids.url('fx-bell')} stroke="#3a1240" strokeWidth=".3"/>
  <path d={'M'+r(L*.2)+' '+r(-L*.06)+'C'+r(L*.5)+' '+r(-L*.12)+' '+r(L*.8)+' '+r(-m*.55)+' '+r(L*.96)+' '+r(-m*.72)} fill="none" stroke="#f6c4ea" strokeWidth=".45" opacity=".6"/>
  <ellipse cx={r(L*.98)} rx={r(L*.13)} ry={r(m*.92)} fill="#f8e8f2" stroke="#7a3a7e" strokeWidth=".25"/>
  <ellipse cx={r(L*.99)} cy={r(m*.25)} rx={r(L*.07)} ry={r(m*.5)} fill="#e6bcd8"/>
  {[[-.45,.5],[-.1,.7],[.3,.55],[.05,.35],[-.28,.2],[.55,.3]].map(([y,s],i)=><circle key={i} cx={r(L*(.93+(i%2)*.05))} cy={r(y*m)} r={r(.25*s+.1)} fill="#5a1a52"/>)}
  <path d={'M'+r(L*1.03)+' '+r(m*.15)+'q'+r(L*.14)+' '+r(m*.35)+' '+r(L*.07)+' '+r(m*.85)} fill="none" stroke="#c674b4" strokeWidth=".45"/>
 </g>;
}
const foxglove={
 tier:'logro',
 palette:{ink:'#2a2236',stem:'#6e8a52',leaf:['#46663e','#6e8e56','#a9c088'],seed:'#6a4a2a',soil:['#2a1a12','#4f3626','#74563a']},
 pot:{rx:15,bx:11,h:21,bulge:1.6,band:2,colors:['#3e2246','#80508e','#d0aed8'],rim:'#b08abc',ink:'#2a1632',top:'bark',
  decor:(ids,g)=><g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={'M'+(g.L)+' 95.6h7.4l1.2-1.4 1 1.4h1.6l.9 2.2 1.4-9.2 1.6 11 1.2-4h2.8l1.4-2 1.2 2h'+(g.rx*2-21)} stroke="#f0d27a" strokeWidth=".6"/><path className="bp-trace" pathLength="100" d={'M'+(g.L)+' 95.6h7.4l1.2-1.4 1 1.4h1.6l.9 2.2 1.4-9.2 1.6 11 1.2-4h2.8l1.4-2 1.2 2h'+(g.rx*2-21)} stroke="#fff6c8" strokeWidth=".7"/><path d={'M'+(g.L+1)+' 89q'+(g.rx-1)+' 2.6 '+(2*g.rx-2)+' 0'} stroke="#e6c8ee" strokeWidth=".35" opacity=".6"/></g>},
 defs:ids=><>
  {lin(ids.u('fx-bell'),[[0,'#5a1a5e'],[.45,'#a4409a'],[.85,'#de7cc4'],[1,'#f2a8dc']])}
  {lin(ids.u('fx-bud'),[[0,'#4e7a3e'],[.6,'#7a6a6a'],[1,'#b0609e']])}
 </>,
 seed(k){seedMound(k,<g>{[[63.6,84],[65,83.4],[66.4,84.1],[67.8,83.5],[69,84.2],[65.6,84.8],[67.2,84.9]].map(([x,y],i)=><rect key={i} x={x-.35} y={y-.3} width=".7" height=".6" rx=".15" fill="#7a5432" transform={'rotate('+(i*37)+' '+x+' '+y+')'}/>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const ros=(n,len,z=2)=>{
   for(let i=0;i<n;i++){
    const t=i/(n-1),a=-174+168*t+(k.rand()-.5)*10,back=Math.abs(a+90)<38;
    k.leaf(66+(t-.5)*5,84.6,a,{len:len*(back?.78:1)*(.85+k.rand()*.3),width:.3,shape:'lance',serr:.05,teeth:11,wave:.07,bend:droop(a)*.9,twist:.65,z:back?z-.8:z,depth:back?.7:0,sway:.3});
   }
  };
  if(s===1){ros(3,7);return;}
  ros(9,s===2?15:17);
  if(s===2){ros(4,9,2.2);return;}
  const H=s===3?.85:1;
  const spike=(x,top,lean,w,nb,nOpen,z,big)=>{
   const sp=k.limb([[x,85],[x+lean*.2,70],[x+lean*.6,(70+top)/2],[x+lean,top]],w,{tip:.35,flare:.4,hairs:true,z});
   for(let i=0;i<3;i++){const p=sp.at(.12+i*.1);k.leaf(p.x,p.y,p.a+(i%2?1:-1)*(48+k.rand()*10),{len:8-i*1.8,width:.28,shape:'lance',bend:(i%2?.12:-.12),z:z+.02,sway:.25});}
   for(let i=0;i<nb;i++){
    const t=.32+.64*i/(nb-1),p=sp.at(t),side=i%3===1?-1:1,open=i<nOpen;
    const L=open?(big-i*.28)*(.94+k.rand()*.12):Math.max(2.2,(nOpen?4.2:5.2)-(i-nOpen)*.3);
    const a=open?(side>0?62:118)+(k.rand()-.5)*12:(t>.86?(side>0?-48:-132):(side>0?28:152));
    const sw=-(i*.55)+'s';
    k.part(p.x+side*.9,p.y,ids=>open?<g className="bp-pend" style={{'--bp-t':sw}}>{bell(ids,L,open)}</g>:bell(ids,L,open),{z:z+.1+(side>0?.02:0)+i*.001,a,sway:.35});
   }
  };
  spike(66,84-62*H,1,2.6,14,s===4?8:0,3,7.4);
  if(s===4)spike(58,40,-4,1.8,9,5,2.6,5.6);
 },
 ambient(k){
  if(k.stage<3)return;
  mote(k,72,40,{color:'#ffe9a8',size:.45,dur:8,delay:1,dx:6,dy:-18});
  if(k.stage===4){
   fall(k,74,50,ids=><g transform="scale(.6) rotate(70)">{bell(ids,6,1)}</g>,{dur:15,delay:2,dx:10,dy:34,rot:160});
   mote(k,58,50,{color:'#fff1c0',size:.4,dur:9,delay:5,dx:-5,dy:-20});
  }
 },
};

/* ───────── Pulmonaria · Neumología ─────────
   Hojas elípticas salpicadas de plata, como alvéolos, y cimas colgantes de
   flores que se abren rosas y viran a azul violeta en la misma rama. */
const LUNG=[['#ec8fba','#9e4676'],['#a68ce2','#5a3e9a'],['#6aa0f2','#2e4e9a']];
function lungFlower(c,open,t=0){
 if(!open)return <g><path d="M0 1.6C-1 .6-1.1-1.4 0-2.4 1.1-1.4 1-.6 0 1.6Z" fill={c[0]} stroke={c[1]} strokeWidth=".22"/><path d="M-.9 1.4q.9.8 1.8 0" stroke="#5a7a3e" strokeWidth=".5" fill="none"/></g>;
 return <g>
  <path d="M-.7 2.8L-.9.3h1.8l-.2 2.5Z" fill="#7a9a5a" stroke="#3e5a2e" strokeWidth=".2"/>
  {[0,1,2,3,4].map(i=><path key={i} className="bp-shift" style={{'--bp-t':-t+'s'}} transform={'rotate('+(i*72-90)+')'} d={petalD(2.5,.56,'round')} fill={c[0]} stroke={c[1]} strokeWidth=".2"/>)}
  {[0,1,2,3,4].map(i=><path key={'v'+i} transform={'rotate('+(i*72-90)+')'} d="M.7 0h1.3" stroke="#fff" strokeWidth=".22" opacity=".45"/>)}
  <circle r=".65" fill="#fff4f8" opacity=".9"/><circle r=".26" fill={c[1]}/>
 </g>;
}
const lungwort={
 tier:'logro',
 palette:{ink:'#1f2c36',stem:'#5f7a4e',leaf:['#2f5a3e','#4e7d52','#86a872'],seed:'#3a2a1e',soil:['#221a14','#463626','#685238']},
 pot:{rx:20,bx:15,h:13,bulge:2.2,band:0,cb:2,colors:['#4a5a6e','#8a9eb4','#d4e0ec'],rim:'#b4c4d6',ink:'#2a3646',top:'moss',
  decor:(ids,g)=><g fill="none" stroke="#eef4fa" strokeWidth=".38" opacity=".55" className="bp-flicker">{[[55,90.6],[61,92.4],[71,92.2],[77,90.4]].map(([x,y],i)=><g key={i}>{[[0,0],[1.4,.6],[.2,1.5],[-1.2,.9],[-.9,-.7],[1.1,-.9]].map(([a,b],j)=><circle key={j} cx={r(x+a)} cy={r(y+b)} r=".8"/>)}<path d={'M'+x+' '+(y+2)+'v3'}/></g>)}<path d={'M66 94.4v2.4M66 96.8l-6.4-4.4M66 96.8l6.4-4.6'} strokeWidth=".5"/></g>},
 defs:()=>null,
 seed(k){seedMound(k,<g>{[[63.4,84.2],[65.4,83.6],[67.4,84],[69,84.6]].map(([x,y],i)=><g key={i}><ellipse cx={x} cy={y} rx=".9" ry=".6" fill="#3a2a1e" stroke="#1a120c" strokeWidth=".2"/><ellipse cx={x-.5} cy={y} rx=".3" ry=".25" fill="#e8dcc0"/></g>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,6);
  const lf=(a,len,z=2,depth=0)=>k.leaf(66+Math.cos(a*DEG)*1.4,84.6,a,{len,width:.32,shape:'ovate',stalk:.22,spots:Math.round(len*.7),spotColor:'#e4eedd',twist:.7,bend:droop(a)*.7,z,depth,sway:.3});
  if(s===1){lf(-128,7);lf(-58,8);return;}
  for(const [a,l,z,d] of [[-170,15,2],[-146,17,2],[-118,14,1.3,.6],[-96,12,1.2,.8],[-70,15,1.4,.5],[-40,17,2],[-12,15,2]])lf(a+(k.rand()-.5)*8,l*(s===2?.85:1)*(.9+k.rand()*.2),z,d||0);
  if(s===2)return;
  const tops=s===3?[[54,60],[66,54],[79,62]]:[[52,54],[66,46],[80,56]];
  tops.forEach(([tx,ty],j)=>{
   const st=k.limb([[64+j*2,84.8],[(64+j*2+tx)/2,(85+ty)/2+3],[tx,ty]],1.3,{tip:.55,hairs:true,z:2.4+j*.01});
   for(const t of [.35,.62]){const p=st.at(t);k.leaf(p.x,p.y,p.a+(t<.5?-56:56),{len:4.8,width:.36,shape:'ovate',spots:3,spotColor:'#e4eedd',z:2.5,sway:.3});}
   const fl=[[0,0],[-2.6,1.4],[2.4,1.8],[-1.2,-2.4],[1.8,-2],[-3.4,3.8],[3.2,4]];
   fl.forEach(([dx,dy],i)=>{
    const fx=tx+dx,fy=ty+dy-1.2;
    k.limb([[tx,ty],[fx,fy]],.42,{tip:.8,z:2.55,color:'#6a7a4e'});
    const open=s===4&&i<5,c=open?LUNG[(i+j)%3]:LUNG[0];
    const lt=((i+j)%3)*3.7+i*.4;
    k.part(fx,fy,()=>lungFlower(c,open,lt),{z:2.6+i*.01,a:dx*7,sway:.4});
   });
  });
 },
 ambient(k){
  if(k.stage<4)return;
  mote(k,60,46,{color:'#d8ecff',size:.55,dur:10,delay:0,dx:-3,dy:-30});
  mote(k,72,44,{color:'#eef6ff',size:.45,dur:11,delay:4,dx:4,dy:-28});
  mote(k,66,40,{color:'#cfe4ff',size:.5,dur:12,delay:7.5,dx:0,dy:-26});
 },
};

/* ───────── Mimosa sensitiva · Neurología ─────────
   Tallos rojizos con aguijones, hojas bipinnadas de foliolos diminutos (una
   se ha plegado al tacto) y cabezuelas rosas como pompones. Chispas de
   sinapsis en la madurez. */
function pinnaD(L,n,fold){
 let d='';
 for(let i=0;i<n;i++){
  const x=.5+i*(L-.6)/n,lw=fold?.3:1.25*(1-.3*i/n),lx=fold?.8:.62;
  for(const s of [-1,1])d+='M'+r(x)+' 0Q'+r(x-.15)+' '+r(s*lw*.75)+' '+r(x+lx)+' '+r(s*lw)+'Q'+r(x+lx*.95)+' '+r(s*lw*.35)+' '+r(x+.25)+' 0Z';
 }
 return d;
}
const POM=Array.from({length:34},(_,i)=>{const a=(i*137.5)%360*DEG,l=2.5+((i*7)%5)*.26;return [Math.cos(a)*l,Math.sin(a)*l*.92];});
function pompom(ids,sz,open){
 if(!open)return <g><circle r={r(1.3*sz)} fill={ids.url('mi-bud')} stroke="#7a2a52" strokeWidth=".2"/>{[[-.5,-.4],[.4,-.6],[.6,.3],[-.3,.5],[0,0]].map(([x,y],i)=><circle key={i} cx={r(x*sz)} cy={r(y*sz)} r=".22" fill="#f6b8d6"/>)}</g>;
 return <g transform={'scale('+sz+')'}>
  <circle r="3.4" fill={ids.url('mi-halo')}/>
  <circle r="1" fill="#b8407a"/>
  <path d={POM.map(([x,y])=>'M0 0L'+r(x)+' '+r(y)).join('')} stroke="#ec6aae" strokeWidth=".22"/>
  {POM.map(([x,y],i)=><circle key={i} cx={r(x)} cy={r(y)} r=".3" fill={i%3?'#ffd2ec':'#fff4b8'}/>)}
 </g>;
}
const mimosa={
 tier:'logro',
 palette:{ink:'#2a2030',stem:'#8a4a40',bark:'#7a4a3a',leaf:['#3e7448','#5e9a5a','#9cc87a'],seed:'#6a4a2a',soil:['#2a1c14','#4c3426','#6e523a']},
 pot:{rx:17,bx:12,h:17,bulge:2.4,band:1.8,colors:['#25234e','#55519a','#a8a6e0'],rim:'#8c88cc',ink:'#16143a',top:'pebble',pebble:'#d6d2ec',
  decor:()=><g fill="none" stroke="#f0d27a" strokeWidth=".45" strokeLinecap="round" opacity=".85"><circle cx="66" cy="93.6" r="1.5" fill="#f0d27a"/><path d="M64.6 93q-3-2.6-6.2-2.2m3.2.4q-1.4-1.6-3-1.6M64.8 94.6q-3.4 1.8-7 1.2m3.6-.2-1.8 2M67.4 93q3.2-2.8 6.6-2.4m-3.2.2 1.4-1.8M67.4 94.4q3 2.4 6.8 2.2m-3-.4 1.6 1.8M66 95.1v3.6l2.6 1.6"/></g>},
 defs:ids=><>
  {sphere(ids.u('mi-bud'),'#d0609a',{k:.45})}
  <radialGradient id={ids.u('mi-halo')}><stop stopColor="#ff9ad0" stopOpacity=".5"/><stop offset=".7" stopColor="#ff9ad0" stopOpacity=".12"/><stop offset="1" stopColor="#ff9ad0" stopOpacity="0"/></radialGradient>
 </>,
 seed(k){seedMound(k,<g>{[[63.6,84],[66,83.5],[68.4,84.1]].map(([x,y],i)=><g key={i}><ellipse cx={x} cy={y} rx="1.1" ry=".7" fill="#7a5a3a" stroke="#3e2a1a" strokeWidth=".2" transform={'rotate('+(i*30-20)+' '+x+' '+y+')'}/><path d={'M'+(x-.5)+' '+y+'q.5-.4 1 0'} stroke="#3e2a1a" strokeWidth=".18" fill="none"/></g>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,4);
  const bip=(x,y,a,sz,z,fold=false)=>{
   const e=polar(x,y,a,6.4*sz);
   k.limb([[x,y],[(x+e[0])/2,(y+e[1])/2-.4],e],.55,{z:z-.05,tip:.7,color:'#9a5a48'});
   [-40,-13,13,40].forEach((j,i)=>{
    const ft=-(((x*7+y*3)%9)+i*.12).toFixed(2)+'s',L=10.5*sz*(Math.abs(j)>20?.84:1)*(.92+k.rand()*.14),c=mix(k.pal.leaf[0],k.pal.leaf[2],.15+k.rand()*.5),ang=a+(fold?j*.35:j)+(k.rand()-.5)*6,edge=mix(c,'#1a3020',.55);
    k.part(e[0],e[1],()=><g><path d={'M0 0L'+r(L)+' 0'} stroke="#6a5a3a" strokeWidth=".22"/><path className={fold?undefined:'bp-fold'} style={{'--bp-t':ft}} d={pinnaD(L,14,fold)} fill={c} stroke={edge} strokeWidth=".12"/></g>,{z:z+i*.002,a:ang,sway:.5,grow:'leaf'});
   });
  };
  if(s===1){
   const st=k.limb([[66,85],[66.4,80],[66,75]],1,{tip:.6,color:'#8a5a48'});
   const t=st.tip();
   k.leaf(66,78.4,-150,{len:3,width:.55,shape:'round',veins:false,z:2});k.leaf(66,78.4,-30,{len:3,width:.55,shape:'round',veins:false,z:2});
   bip(t.x,t.y,-80,.6,2.2);return;
  }
  const stems=s===2?[[[66,85],[62,74],[56,62]],[[67,85],[71,72],[76,64]]]
   :[[[65,85],[60,70],[50,56],[44,50]],[[67,85],[70,66],[68,46],[72,36]],[[67.5,85],[76,72],[84,60],[90,56]]];
  const nodes=[];
  stems.forEach((pts,j)=>{
   const st=k.limb(pts,s===2?1.7:2.3,{tip:.45,flare:.4,hairs:true,z:1.6+j*.01});
   const n=s===2?3:4;
   for(let i=0;i<n;i++){const t=.3+.66*i/(n-1||1),p=st.at(t),side=(i+j)%2?1:-1;nodes.push({p,side,j});
    bip(p.x,p.y,p.a+side*(52+k.rand()*14),s===2?.9:1,2+j*.02+i*.01,s===4&&j===2&&i===1);}
   const tp=st.tip();bip(tp.x,tp.y,tp.a,s===2?.8:.9,2.05+j*.02);
  });
  if(s===2)return;
  nodes.slice(0,4).forEach(({p,side},i)=>{
   const e=polar(p.x,p.y,-90+side*(18+i*4),7+i);
   k.limb([[p.x,p.y],[(p.x+e[0])/2+side,(p.y+e[1])/2],e],.4,{z:2.6,tip:.8,color:'#9a5a48'});
   k.part(e[0],e[1],ids=>pompom(ids,s===4&&i<3?1.55:1.4,s===4&&i<3),{z:2.7+i*.01,sway:.5});
  });
 },
 ambient(k){
  if(k.stage<4)return;
  mote(k,52,40,{color:'#bfe8ff',size:.38,dur:5,delay:0,dx:-3,dy:-14});
  mote(k,80,48,{color:'#ffe6f4',size:.4,dur:6,delay:2.2,dx:3,dy:-16});
  mote(k,68,34,{color:'#bfe8ff',size:.34,dur:5.5,delay:3.8,dx:1,dy:-12});
 },
};

/* ───────── Drago · Hematología ─────────
   Tronco plateado que se bifurca dos veces en un paraguas de rosetas de
   hojas espadiformes. Su resina roja, la «sangre de drago», brota y gotea
   por la corteza. Maceta de basalto con vetas de lava. */
function dragonRosette(k,x,y,sz,z,n=13){
 for(let i=0;i<n;i++){
  const t=i/(n-1),a=-174+168*t+(k.rand()-.5)*8,len=11*sz*(.72+.28*Math.sin(Math.PI*t))*(.9+k.rand()*.2),back=Math.abs(a+90)<45;
  k.leaf(x,y,a,{len,width:.085,shape:'linear',bend:droop(a)*.9,twist:.6,veins:false,z:back?z-.1:z,depth:back?.5:0,sway:.35});
 }
 for(const [a,old] of [[24,0],[62,1],[118,0],[156,1]]){
  k.leaf(x,y,a+(k.rand()-.5)*10,{len:8.6*sz,width:.08,shape:'linear',bend:(a<90?.1:-.1),twist:.6,veins:false,z:z-.15,depth:.9,sway:.2,colors:old?['#7a7a4a','#a8a05a','#c8b46a']:undefined});
 }
 for(const a of [-104,-90,-76])k.leaf(x,y,a,{len:5.6*sz,width:.09,shape:'linear',veins:false,z:z+.05,sway:.3});
}
const dragonTree={
 tier:'logro',
 palette:{ink:'#26221c',bark:'#b0a894',stem:'#7a8a6a',leaf:['#356458','#5a8a7a','#9ebca8'],seed:'#d86a2a',soil:['#1a1410','#3a2a20','#5a4232']},
 pot:{rx:19,bx:14,h:16,bulge:2.8,band:1.4,colors:['#1a181a','#3c383a','#766e72'],rim:'#5a5456',ink:'#0c0a0c',top:'pebble',pebble:'#4a4446',
  decor:(ids,g)=><g fill="none" strokeLinecap="round"><path d={'M'+(g.L+3)+' 88.6l3 2.6 1.6-.8 2.6 3.4 3-1.2M75 87.8l-1.6 3 2 1.6-.6 3.2 2.4 2.4M60 100l1.4-2.4 3 .4M81 92.6l2.6 1.6'} stroke="#c8301e" strokeWidth=".7"/><path className="bp-flicker" d={'M'+(g.L+3)+' 88.6l3 2.6 1.6-.8 2.6 3.4 3-1.2M75 87.8l-1.6 3 2 1.6-.6 3.2 2.4 2.4'} stroke="#ffb070" strokeWidth=".25"/></g>},
 defs:ids=><>
  {sphere(ids.u('dt-berry'),'#e8782a',{k:.5})}
  <radialGradient id={ids.u('dt-glow')}><stop stopColor="#ff5a4a" stopOpacity=".6"/><stop offset="1" stopColor="#ff5a4a" stopOpacity="0"/></radialGradient>
 </>,
 seed(k){seedMound(k,<g><circle cx="65" cy="84" r="1.5" fill="#e8782a" stroke="#7a3a12" strokeWidth=".3"/><circle cx="64.5" cy="83.5" r=".45" fill="#ffc890"/><circle cx="67.8" cy="84.5" r="1.1" fill="#c8601e" stroke="#7a3a12" strokeWidth=".25"/></g>);},
 grow(k){
  const s=k.stage;
  if(s===1){k.limb([[66,85],[66.4,77],[66,70]],2.2,{tip:.75,color:'#8a9a7a',z:1.5});k.base(66,2.4);dragonRosette(k,66,70,.62,2,9);return;}
  const br=(a,b,w,z=1)=>k.limb([a,[(a[0]+b[0])/2+(b[0]-a[0])*.1,(a[1]+b[1])/2+1.4],b],w,{kind:'wood',tip:.74,flare:.3,z,barkStep:2.2});
  if(s===2){k.limb([[66,86],[65.4,72],[66.4,56]],6.4,{kind:'wood',tip:.72,flare:.7,barkStep:2.2});k.base(66,5);dragonRosette(k,66.4,56,.95,2);return;}
  const top=s===3?[66,58]:[66,60];
  k.limb([[66,86.5],[64.6,74],top],s===3?8:10,{kind:'wood',tip:.7,flare:.8,barkStep:2});
  k.base(66,7);
  k.raw(<path key="roots" d="M58.6 84.6q2.4-2.6 4.6-2.6M73.6 84.8q-2.2-2.8-4.6-2.8" fill="none" stroke="#6e6656" strokeWidth="1.4" strokeLinecap="round"/>,1.05);
  if(s===3){
   for(const [b,w,z,sz] of [[[52,44],4.4,1.1,.85],[[80,42],4.4,1.12,.9],[[67,46],3,1.05,.7]]){br(top,b,w,z);dragonRosette(k,b[0],b[1],sz,2+z*.1);}
  }else{
   const L=[52,48],R=[80,47],M=[66.5,46];
   br(top,L,5.2,1.1);br(top,R,5.2,1.12);br(top,M,4,1.05);
   const tips=[[L,[41,36],3.2,1.2],[L,[56,33],3,1.18],[R,[77,32],3,1.19],[R,[91,37],3.2,1.21],[M,[66,30],2.8,1.16]];
   tips.forEach(([a,b,w,z])=>br(a,b,w,z));
   tips.forEach(([,b],i)=>dragonRosette(k,b[0],b[1],i===4?.8:.86,2+i*.02));
   [[41,36],[77,32],[91,37]].forEach(([x,y],i)=>k.part(x+(i%2?-2:2),y+3,ids=><g>{[[0,0],[1.4,.8],[-1.2,1],[.4,2],[-.6,3],[1.2,2.8],[-1.8,2.4]].map(([bx,by],j)=><g key={j}><path d={'M0 -1L'+bx+' '+by} stroke="#8a6a3a" strokeWidth=".2"/><circle cx={bx} cy={by+.6} r=".75" fill={ids.url('dt-berry')}/></g>)}</g>,{z:1.9,sway:.4}));
  }
  const drops=s===3?[[63.4,70]]:[[63,72],[69.4,66]];
  drops.forEach(([x,y],i)=>k.part(x,y,ids=><g><circle cy="1.8" r="2.4" fill={ids.url('dt-glow')} className="bp-flicker"/><path d="M-.9-.4q.9-.8 1.8 0C.9 1 .9 2.2 0 3.2-.9 2.2-.9 1-.9-.4Z" fill="#a8101a" stroke="#4a060a" strokeWidth=".22"/><path d="M-.4.2q-.2 1 .2 2" stroke="#ff9080" strokeWidth=".3" fill="none" strokeLinecap="round"/></g>,{z:1.4+i*.01,sway:0,grow:'leaf'}));
 },
 ambient(k){
  if(k.stage<3)return;
  fall(k,63,74.6,()=><path d="M0-.8C.6.2.7.7 0 1.2-.7.7-.6.2 0-.8Z" fill="#b8141e"/>,{dur:11,delay:2,dx:0,dy:10,rot:0});
  if(k.stage===4)mote(k,70,30,{color:'#ffd8a8',size:.4,dur:10,delay:5,dx:3,dy:-18});
 },
};

/* ───────── Manzanilla · Pediatría ─────────
   Mata ligera de hojas finamente divididas y muchas margaritas pequeñas de
   lígulas blancas y disco amarillo abombado. La maceta lleva una regla y
   una curva de crecimiento. */
function featherD(L,seed){
 let d='M0 0Q'+r(L*.5)+' '+r(-L*.05)+' '+r(L)+' 0';
 for(let i=1;i<7;i++){
  const t=i/7,x=L*t,y=-L*.1*t*(1-t),len=L*.3*(1-t*.55)*(.85+hash(seed+i)*.3);
  for(const sd of [-1,1]){
   const ex=x+len*.62,ey=y+sd*len*.78,mx=x+len*.3,my=y+sd*len*.38;
   d+='M'+r(x)+' '+r(y)+'L'+r(ex)+' '+r(ey)+'M'+r(mx)+' '+r(my)+'l'+r(len*.42)+' '+r(sd*len*.08);
  }
 }
 return d;
}
const DOME=Array.from({length:11},(_,i)=>{const a=i*137.5*DEG,d=Math.sqrt(i/11)*1.2;return [Math.cos(a)*d,Math.sin(a)*d*.8-.6];});
function daisy(ids,sz,open){
 if(!open)return <g transform={'scale('+sz+')'}><path d="M-1.6.6Q-1.8-1.8 0-2.2 1.8-1.8 1.6.6Z" fill={ids.url('ch-dome')} stroke="#7a8a2a" strokeWidth=".2"/><path d="M-1.7.5q1.7.8 3.4 0" stroke="#6a8a3a" strokeWidth=".6" fill="none"/></g>;
 return <g transform={'scale('+sz+')'}><g transform="scale(1 .84)"><g className="bp-bloom" style={{'--bp-t':-(sz*7%6).toFixed(2)+'s'}}>
  {Array.from({length:15},(_,i)=>{const a=i*24+(i%2?5:-3);return <path key={i} transform={'rotate('+a+')'} d={petalD(i%3?3.7:3.3,.24,'petal',{notch:.35,bend:(i%2?.06:-.04)})} fill="#fffdf7" stroke="#c4bca6" strokeWidth=".18"/>;})}
 </g></g>
  <ellipse cy="-.5" rx="1.75" ry="1.55" fill={ids.url('ch-dome')} stroke="#a8781a" strokeWidth=".2"/>
  {DOME.map(([x,y],i)=><circle key={i} cx={r(x)} cy={r(y)} r=".2" fill="#d8920e" opacity=".8"/>)}
  <ellipse cx="-.6" cy="-1.3" rx=".55" ry=".35" fill="#fff6c0" opacity=".7"/>
 </g>;
}
const chamomile={
 tier:'logro',
 palette:{ink:'#26301e',stem:'#7a9a5a',leaf:['#5a8a46','#7eac5a','#b2d27e'],seed:'#a88a5a',soil:['#2a1e14','#54402c','#7c6244']},
 pot:{rx:16,bx:12,h:16,bulge:2,band:1.6,colors:['#c4b494','#f2e8d4','#fffdf6'],rim:'#f6efdf',ink:'#8a7a5c',top:'plain',
  decor:(ids,g)=><g fill="none" strokeLinecap="round"><path d={'M'+(g.L+2.4)+' 88v12'} stroke="#8a7a5c" strokeWidth=".35"/>{[0,1,2,3,4,5].map(i=><path key={i} d={'M'+(g.L+2.4)+' '+(88.6+i*2)+'h'+(i%2?1:1.8)} stroke="#8a7a5c" strokeWidth=".3"/>)}<path d={'M'+(g.L+5)+' 99.4C59 99 62 96.6 66 94.4S74 90.8 79 90.2'} stroke="#7ab0d8" strokeWidth=".6"/><path className="bp-trace" pathLength="100" d={'M'+(g.L+5)+' 99.4C59 99 62 96.6 66 94.4S74 90.8 79 90.2'} stroke="#e6f4ff" strokeWidth=".7"/><path d={'M'+(g.L+5)+' 100.6C60 100 63 98.4 67 96.6S75 93.6 80 93.2'} stroke="#e8a0b4" strokeWidth=".45" strokeDasharray=".9 .6"/></g>},
 defs:ids=><>
  <radialGradient id={ids.u('ch-dome')} cx=".4" cy=".3" r=".8"><stop stopColor="#fff2a0"/><stop offset=".55" stopColor="#f2c22a"/><stop offset="1" stopColor="#c48a0e"/></radialGradient>
 </>,
 seed(k){seedMound(k,<g>{[[63,84.1],[64.6,83.5],[66.2,84.2],[67.6,83.6],[69,84.3],[65.4,84.9],[68,85]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx=".5" ry=".25" fill="#a88a5a" transform={'rotate('+(i*45)+' '+x+' '+y+')'}/>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const fe=(x,y,a,L,z=2)=>{const c=mix(k.pal.leaf[0],k.pal.leaf[2],.15+k.rand()*.55),sd=Math.floor(k.rand()*90);k.part(x,y,()=><path d={featherD(L,sd)} stroke={c} strokeWidth=".5" fill="none" strokeLinecap="round"/>,{z,a,sway:.6,grow:'leaf'});};
  if(s===1){k.limb([[66,85],[66.2,80]],.8,{tip:.7});k.leaf(66.2,80.2,-150,{len:2.8,width:.4,shape:'ovate',veins:false});k.leaf(66.2,80.2,-30,{len:2.8,width:.4,shape:'ovate',veins:false});fe(66.2,80,-110,5);fe(66.2,80,-70,4.4);return;}
  const tops=s===2?[[56,68],[62,62],[70,62],[77,68],[66,66]]
   :s===3?[[50,54],[58,46],[66,40],[74,46],[82,54],[62,58],[72,58]]
   :[[50,46],[58,36],[66,28],[74,36],[82,46],[61,52],[71,52],[54,60],[79,60]];
  tops.forEach(([tx,ty],i)=>{
   const bx=64.4+i%4*1.1,st=k.limb([[bx,85],[(bx*2+tx)/3+(k.rand()-.5)*2,(85*2+ty)/3],[tx,ty]],s===2?.9:1.05,{tip:.6,z:1.8+i*.01});
   const nl=s===2?3:4;
   for(let j=0;j<nl;j++){const t=.2+j*(s===2?.24:.17),p=st.at(t),sd=(i+j)%2?1:-1;fe(p.x,p.y,p.a+sd*(50+k.rand()*16),(s===2?6.5:6)*(1-t*.4)*(.9+k.rand()*.2),2+i*.01);}
   if(s===2){fe(tx,ty,-90+(tx-66)*1.6,5);return;}
   const open=s===4&&i<7;
   k.part(tx,ty,ids=>daisy(ids,open?(i===2?1.65:1.45):1.15,open),{z:3+i*.01,a:(tx-66)*.6,sway:.5});
  });
 },
 ambient(k){
  if(k.stage<4)return;
  fall(k,74,38,()=><path d={petalD(3.4,.26,'petal')} fill="#fffdf7" stroke="#c4bca6" strokeWidth=".2"/>,{dur:14,delay:1,dx:9,dy:46,rot:200});
  fall(k,56,40,()=><path d={petalD(3.2,.26,'petal')} fill="#fffdf7" stroke="#c4bca6" strokeWidth=".2"/>,{dur:16,delay:8,dx:-8,dy:44,rot:-180});
  mote(k,64,30,{color:'#fff6c8',size:.45,dur:9,delay:3,dx:2,dy:-18});
 },
};

/* ───────── Cola de caballo · Nefrología ─────────
   Tallos huecos articulados, con vainas oscuras en cada nudo y verticilos
   de ramillas finas; los fértiles rematan en estróbilos. Maceta de agua
   con ondas y gotas que caen de las ramillas, como un filtrado. */
function whorlD(len,seed){
 let d='';
 const n=7;
 for(let j=0;j<n;j++){
  const sd=j%2?1:-1,b=(14+hash(seed+j)*34)*DEG,l=len*(.55+.45*hash(seed+j*3)),ex=sd*Math.cos(b)*l,ey=Math.sin(b)*l*.9;
  d+='M0 0Q'+r(ex*.55)+' '+r(ey*.1-.4)+' '+r(ex)+' '+r(ey);
 }
 return d;
}
const horsetail={
 tier:'logro',
 palette:{ink:'#1c2a22',stem:'#5e8a4a',leaf:['#4e7a3e','#6e9a52','#a6c47a'],seed:'#8a7a4a',soil:['#1e2a2a','#3a4a46','#5a6e66']},
 pot:{rx:18,bx:15,h:12,bulge:1.4,band:0,cb:1.6,colors:['#1a4452','#3a7688','#9ad0dc'],rim:'#7ab8c8',ink:'#103240',top:'pebble',pebble:'#c8dcd4',
  decor:(ids,g)=><g fill="none" strokeLinecap="round"><path d={'M'+(g.L+1)+' 90q3-1.6 6 0t6 0 6 0 6 0 6 0'} stroke="#d6f2f8" strokeWidth=".45" opacity=".75"/><path d={'M'+(g.L+3)+' 93.4q3-1.4 6 0t6 0 6 0 6 0'} stroke="#d6f2f8" strokeWidth=".35" opacity=".5"/><path d="M63.4 95.2c-1.8.2-2.6 2-1.8 3.4.8 1.2 2.4.8 2.6-.4.2-.8-.6-1.2-.2-2 .2-.4.4-.8-.6-1Z" fill="#9ad0dc" stroke="#d6f2f8" strokeWidth=".3" opacity=".8"/><path d="M68.6 95.2c1.8.2 2.6 2 1.8 3.4-.8 1.2-2.4.8-2.6-.4-.2-.8.6-1.2.2-2-.2-.4-.4-.8.6-1Z" fill="#9ad0dc" stroke="#d6f2f8" strokeWidth=".3" opacity=".8"/></g>},
 defs:ids=><>
  {lin(ids.u('hs-cone'),[[0,'#5a4418'],[.4,'#b08a3a'],[.7,'#d8b860'],[1,'#7a5a22']])}
 </>,
 seed(k){seedMound(k,<g><path d="M64 84.6q2-2.6 4.4-.2" fill="none" stroke="#6a5a3a" strokeWidth="1" strokeLinecap="round"/>{[[62.6,84.2],[69.6,84.4],[66,83.4]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r=".5" fill="#8ab05a"/>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const shoot=(x,top,lean,nodes,wl,cone,z,w=1.9)=>{
   const st=k.limb([[x,85.4],[x+lean*.25,(85+top)/2],[x+lean,top]],w,{tip:.5,flare:.25,z});
   for(let i=0;i<nodes;i++){
    const t=.1+.84*i/nodes,p=st.at(t),sd=Math.floor(k.rand()*80),len=wl*(1.15-t*.75);
    if(i>0&&wl>0){const c=mix(k.pal.leaf[0],k.pal.leaf[2],.2+k.rand()*.5);k.part(p.x,p.y,()=><path d={whorlD(len,sd)} stroke={c} strokeWidth=".3" fill="none" strokeLinecap="round"/>,{z:z+.02,a:p.a+90,sway:.7,grow:'leaf'});}
    const sw=p.w*1.15;
    k.part(p.x,p.y,()=><g><path d={'M'+r(-sw/2)+' -.3h'+r(sw)+'v.9h'+r(-sw)+'Z'} fill="#24301e"/><path d={'M'+r(-sw/2)+' -.3l.3-.7.3.7.3-.7.3.7.3-.7.3.7'} fill="#24301e" transform={'scale('+r(sw/2.1)+' 1)'}/><path d={'M'+r(-sw/2)+' .6h'+r(sw)} stroke="#c8d8a8" strokeWidth=".25" opacity=".7"/></g>,{z:z+.03,a:p.a+90,sway:0,grow:'leaf'});
   }
   if(cone){const t=st.tip();k.part(t.x,t.y,ids=><g><ellipse cy="-3" rx="1.55" ry="3.4" fill={ids.url('hs-cone')} stroke="#4a3a1a" strokeWidth=".25"/>{[-4.8,-3.6,-2.4,-1.2].map((y,i)=><path key={i} d={'M-1.4 '+y+'q.7.5 1.4 0t1.4 0'} fill="none" stroke="#5a4418" strokeWidth=".2"/>)}<ellipse cx="-.5" cy="-4" rx=".35" ry="1.1" fill="#fff0c0" opacity=".45"/></g>,{z:z+.05,a:t.a+90,sway:.3});}
  };
  if(s===1){shoot(64.4,74,-1,3,1.6,0,2,1.4);shoot(68,77,1,2,1.2,0,2.1,1.2);return;}
  const list=s===2?[[60,58,-3,5],[66,50,1,6],[72,56,4,5],[63,64,-1,4]]
   :s===3?[[60,36,-3,8],[66,28,1,9],[72,34,4,8],[55,46,-6,7],[78,46,7,7],[63,54,-2,6]]
   :[[60,30,-3,9],[66,20,1,10],[72,28,4,9],[55,42,-6,8],[78,40,7,8],[63,50,-2,7],[70,52,2,7]];
  list.forEach(([x,top,lean,n],i)=>shoot(x,top,lean,n,s===2?3.6:5.2,s===4&&(i===1||i===4),1.8+i*.03,i<3?1.9:1.6));
 },
 ambient(k){
  if(k.stage<3)return;
  const drop=()=><path d="M0-1.2C.7 0 .9.6 0 1.2-.9.6-.7 0 0-1.2Z" fill="#c4ecff" stroke="#4a8aa8" strokeWidth=".15"/>;
  fall(k,56,44,drop,{dur:9,delay:0,dx:0,dy:38,rot:0});
  const ripple=(x,d)=>k.part(x,84.6,()=><ellipse className="bp-ripple" style={{'--bp-t':-d+'s'}} rx="2.6" ry=".7" fill="none" stroke="#d6f2f8" strokeWidth=".3"/>,{z:4.7,sway:0,grow:'none'});
  ripple(56,0);ripple(62.5,1.6);
  if(k.stage===4){ripple(76,.8);ripple(69,2.4);fall(k,76,40,drop,{dur:10,delay:4,dx:0,dy:42,rot:0});fall(k,64,34,drop,{dur:11,delay:7,dx:0,dy:48,rot:0});mote(k,68,30,{color:'#e6f8ff',size:.4,dur:8,delay:2,dx:2,dy:-14});}
 },
};

/* ───────── Hepática · Gastroenterología ─────────
   Hojas trilobuladas como un hígado, jaspeadas de plata y púrpura, sobre
   pecíolos peludos, y flores de siete tépalos azul lila con estambres
   blancos que asoman antes que las hojas nuevas. */
function hepLeafD(s){
 return 'M0 0C'+r(-s*.4)+' '+r(-s*.1)+' '+r(-s*1.02)+' '+r(-s*.2)+' '+r(-s*1.02)+' '+r(-s*.66)+'C'+r(-s*1.02)+' '+r(-s*1.04)+' '+r(-s*.62)+' '+r(-s*1.12)+' '+r(-s*.36)+' '+r(-s*.95)+'C'+r(-s*.46)+' '+r(-s*1.38)+' '+r(s*.46)+' '+r(-s*1.38)+' '+r(s*.36)+' '+r(-s*.95)+'C'+r(s*.62)+' '+r(-s*1.12)+' '+r(s*1.02)+' '+r(-s*1.04)+' '+r(s*1.02)+' '+r(-s*.66)+'C'+r(s*1.02)+' '+r(-s*.2)+' '+r(s*.4)+' '+r(-s*.1)+' 0 0Z';
}
function hepLeaf(ids,s,c,fs){
 const d=hepLeafD(s);
 return <g transform={'scale(1 '+fs+')'}>
  <path d={d} fill={c} stroke="#1e3a24" strokeWidth=".3"/>
  <path d={d} fill={ids.url('hp-marble')}/>
  <path d={'M0 0L'+r(-s*.66)+' '+r(-s*.7)+'M0 0L0 '+r(-s*1.16)+'M0 0L'+r(s*.66)+' '+r(-s*.7)} stroke="#c4d8a8" strokeWidth=".32" opacity=".65"/>
  <path d={'M'+r(-s*.8)+' '+r(-s*.5)+'Q'+r(-s*.7)+' '+r(-s*.95)+' '+r(-s*.4)+' '+r(-s*.92)} fill="none" stroke="#fffbe6" strokeWidth=".5" opacity=".25" strokeLinecap="round"/>
 </g>;
}
function hepFlower(ids,open,sz,col){
 if(!open)return <g transform={'scale('+sz+')'}><path d="M0 0C-1.4-.4-1.6-3-.2-4.2 1.4-3 1.4-.4 0 0Z" fill={ids.url(col)} stroke="#2a2a6a" strokeWidth=".22"/>{[-1,0,1].map(i=><path key={i} d={'M0 .2Q'+(i*1.6)+' -.6 '+(i*1.1)+' -2'} stroke="#4a7a3a" strokeWidth=".8" fill="none" strokeLinecap="round"/>)}</g>;
 return <g transform={'scale('+sz+')'}><g transform="scale(1 .86)"><g className="bp-bloom" style={{'--bp-t':col==='hp-blue'?'-1.2s':col==='hp-pink'?'-3.6s':'-2.4s'}}>
  {Array.from({length:7},(_,i)=><path key={i} transform={'rotate('+(i*51.4-90)+')'} d={petalD(3.8,.4,'tepal',{bend:(i%2?.05:-.05)})} fill={ids.url(col)} stroke="#2a2a6a" strokeWidth=".2"/>)}
  {Array.from({length:7},(_,i)=><path key={'v'+i} transform={'rotate('+(i*51.4-90)+')'} d="M.8 0h2.2" stroke="#fff" strokeWidth=".2" opacity=".35"/>)}</g>
  {Array.from({length:14},(_,i)=>{const a=i*25.7*DEG;return <g key={'s'+i}><path d={'M0 0L'+r(Math.cos(a)*1.4)+' '+r(Math.sin(a)*1.4)} stroke="#f4f2ff" strokeWidth=".14"/><circle cx={r(Math.cos(a)*1.45)} cy={r(Math.sin(a)*1.45)} r=".2" fill="#fff"/></g>;})}
  <circle r=".7" fill="#a8c868" stroke="#5a7a3a" strokeWidth=".15"/>
 </g></g>;
}
const hepatica={
 tier:'logro',
 palette:{ink:'#24203a',stem:'#8a5a5a',leaf:['#2e5a3a','#4a7a4e','#86a46a'],seed:'#5a4a3a',soil:['#201812','#3e2e22','#5e4834']},
 pot:{rx:17,bx:13,h:13,bulge:2.6,band:1.2,colors:['#463626','#86664a','#c8a67e'],rim:'#a8865e',ink:'#281c10',top:'moss',
  decor:()=><g fill="none" stroke="#f2e2c2" strokeWidth=".4" opacity=".6"><path d={hepLeafD(4.2)} transform="translate(66 98.6)"/><path d="M66 98.6v-4" /></g>},
 defs:ids=><>
  {lin(ids.u('hp-blue'),[[0,'#3a40a8'],[.6,'#6a7ae6'],[1,'#aab6ff']])}
  {lin(ids.u('hp-lilac'),[[0,'#6a3aa0'],[.6,'#9a72dc'],[1,'#d2b8f4']])}
  {lin(ids.u('hp-pink'),[[0,'#a03a7a'],[.6,'#d877b0'],[1,'#f6c0dc']])}
  <radialGradient id={ids.u('hp-marble')} cx=".5" cy=".9" r=".95"><stop stopColor="#000" stopOpacity="0"/><stop offset=".38" stopColor="#d8e6cc" stopOpacity="0"/><stop offset=".5" stopColor="#d8e6cc" stopOpacity=".5"/><stop offset=".62" stopColor="#d8e6cc" stopOpacity="0"/><stop offset=".86" stopColor="#6a2a5a" stopOpacity=".1"/><stop offset="1" stopColor="#6a2a5a" stopOpacity=".55"/></radialGradient>
 </>,
 seed(k){seedMound(k,<g>{[[64,84],[66,83.6],[68,84.2]].map(([x,y],i)=><g key={i}><ellipse cx={x} cy={y} rx="1" ry=".6" fill="#7a6a4a" stroke="#3a2e1e" strokeWidth=".2"/><path d={'M'+(x+.9)+' '+y+'l.9-.4'} stroke="#c8b88a" strokeWidth=".25"/></g>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const leaf=(tx,ty,sz,z,fs=.9)=>{
   const bx=65+k.rand()*2,st=k.limb([[bx,85],[(bx+tx)/2+(tx<66?-2:2),(85+ty)/2],[tx,ty]],.75,{tip:.7,hairs:true,z,color:'#7a5a4a'});
   const t=st.tip(),c=mix(k.pal.leaf[0],k.pal.leaf[1],k.rand());
   k.part(t.x,t.y,ids=>hepLeaf(ids,sz,c,fs),{z:z+.02,a:(t.a+90)*.55,sway:.3,grow:'leaf'});
  };
  if(s===1){k.leaf(66,82,-150,{len:3,width:.45,shape:'ovate',veins:false});k.leaf(66,82,-30,{len:3,width:.45,shape:'ovate',veins:false});k.limb([[66,85],[66,82]],.6,{tip:.8});leaf(68,74,4.4,2.2);return;}
  const leaves=[[50,68,6.4,1.6,.75],[57,60,6.8,1.5,.85],[71,58,7,1.55,.85],[81,66,6.4,1.65,.75],[64,72,6,2.3,.95],[76,74,5.4,2.35,1]];
  (s===2?leaves.slice(0,5):leaves).forEach(([x,y,sz,z,fs])=>leaf(x,y+(s===2?4:0),sz*(s===2?.88:1),z,fs));
  if(s===2)return;
  const fl=[[58,50,'hp-blue'],[66,44,'hp-lilac'],[74,49,'hp-blue'],[52,58,'hp-pink'],[81,57,'hp-lilac'],[63,56,'hp-blue']];
  (s===3?fl.slice(0,4):fl).forEach(([fx,fy,col],i)=>{
   const bx=64.6+i*.6,st=k.limb([[bx,85],[(bx+fx)/2,(85+fy)/2+4],[fx,fy+(s===3?6:0)]],.6,{tip:.8,hairs:true,z:2.6+i*.01,color:'#8a5a5a'});
   const t=st.tip();
   k.part(t.x,t.y,ids=>hepFlower(ids,s===4,s===4?1.05:1,col),{z:2.7+i*.01,a:s===3?(fx-66)*2+20:(fx-66)*.8,sway:.45});
  });
 },
 ambient(k){
  if(k.stage<4)return;
  fall(k,74,50,ids=><path d={petalD(3.4,.4,'tepal')} fill={ids.url('hp-blue')}/>,{dur:15,delay:3,dx:9,dy:36,rot:180});
  mote(k,60,46,{color:'#e6e8ff',size:.4,dur:9,delay:6,dx:-3,dy:-18});
 },
};

/* ───────── Planta de la insulina · Endocrinología ─────────
   Cañas que se enroscan en espiral con hojas lanceoladas brillantes de
   envés púrpura, y conos de brácteas de los que brotan flores naranjas
   arrugadas. Maceta de miel con celdas hexagonales. */
function insCone(ids,open,sz){
 return <g transform={'scale('+sz+')'}>
  {open&&[[-150,1.2],[-28,1],[-96,1.1]].map(([a,s],i)=><g key={i} transform={'translate(0 -2.4) rotate('+a+') scale('+s+')'}><g className="bp-pend" style={{'--bp-t':-(i*1.3)+'s'}}><path d={petalD(4.2,.48,'round',{wave:.22})} fill={ids.url('ip-fl')} stroke="#a8400a" strokeWidth=".22"/><path d="M.6 0q1.6-.3 3 .2" stroke="#ffe0a0" strokeWidth=".3" fill="none" opacity=".7"/></g></g>)}
  <ellipse cy="-2.4" rx="2" ry="3" fill="#3e6a32" stroke="#1e3a1a" strokeWidth=".25"/>
  {[[-4.4,0],[-3.4,-.9],[-3.4,.9],[-2.2,0],[-2,-1.4],[-2,1.4],[-1,-.7],[-1,.7],[0,-1.3],[0,0],[0,1.3]].map(([y,x],i)=><path key={i} d={'M'+r(x-.75)+' '+r(y+.2)+'Q'+r(x)+' '+r(y-.9)+' '+r(x+.75)+' '+r(y+.2)+'Z'} fill={i<3?'#8ab05a':'#5a8a46'} stroke="#c84a3a" strokeWidth=".18"/>)}
 </g>;
}
const insulinPlant={
 tier:'logro',
 palette:{ink:'#26221a',stem:'#7a6a3a',leaf:['#2a6236','#468a46','#8ab85a'],seed:'#8a5a2a',soil:['#2a1c10','#4e3620','#74543a']},
 pot:{rx:17,bx:13,h:18,bulge:2,band:2,colors:['#84520e','#d0962e','#ffe29a'],rim:'#e8b656',ink:'#583808',top:'bark',
  decor:()=><g fill="none" stroke="#7a4a0a" strokeWidth=".38" opacity=".55">{[[58,91],[62.2,93.4],[66.4,91],[70.6,93.4],[74.8,91],[62.2,98.2],[66.4,95.8],[70.6,98.2],[58,95.8],[74.8,95.8]].map(([x,y],i)=><path key={i} className={i===4||i===6?'bp-twinkle':undefined} style={{'--bp-t':-i*.4+'s'}} d={'M'+(x-2.1)+' '+y+'l1.05-1.8h2.1l1.05 1.8-1.05 1.8h-2.1Z'} fill={i===4||i===6?'#ffe29a':'none'} fillOpacity=".6"/>)}</g>},
 defs:ids=><>{lin(ids.u('ip-fl'),[[0,'#d85a0e'],[.6,'#ff9a2a'],[1,'#ffd27a']])}</>,
 seed(k){seedMound(k,<g>{[[64,84],[66.4,83.4],[68.4,84.2]].map(([x,y],i)=><path key={i} d={'M'+(x-.9)+' '+y+'l.9-.9.9.9-.9.9Z'} fill="#4a2a1a" stroke="#1e1008" strokeWidth=".2"/>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const cane=(x,top,lean,n,z,cone)=>{
   const st=k.limb([[x,85.4],[x+lean*.3,(85+top)/2+2],[x+lean,top]],2.4,{tip:.55,flare:.3,z,color:'#7a5a38'});
   for(let i=0;i<n;i++){
    const t=.16+.78*i/n,p=st.at(t),ph=i*2.25,side=Math.cos(ph)>=0?1:-1,front=Math.sin(ph)>0;
    const len=(9.6+(1-t)*3.6)*(.72+.28*Math.abs(Math.cos(ph)))*(.92+k.rand()*.16);
    k.part(p.x,p.y,()=><path d={'M'+r(-p.w*.6)+' 0h'+r(p.w*1.2)+'l-.2 1.2h'+r(-p.w*.8)+'Z'} fill="#9a3a3a" opacity=".85"/>,{z:z+.01,a:p.a+90,sway:0,grow:'leaf'});
    k.leaf(p.x,p.y,p.a+side*(58+k.rand()*16),{len,width:.26,shape:'lance',under:'#6e2a4e',gloss:true,twist:.62,bend:side*.16,z:front?z+.3:z-.3,depth:front?0:.7,sway:.4});
   }
   const t=st.tip();
   if(cone)k.part(t.x,t.y,ids=>insCone(ids,s===4,s===4?1.15:.95),{z:z+.4,a:(t.a+90)*.6,sway:.3});
   else k.leaf(t.x,t.y,t.a+(k.rand()-.5)*20,{len:5,width:.18,shape:'lance',z:z+.35,sway:.4});
  };
  if(s===1){cane(66,72,.4,4,2);return;}
  if(s===2){cane(66,46,1,8,2);cane(58,70,-3,3,1.6);return;}
  cane(66,s===3?30:24,1,10,2,true);
  cane(55,s===3?46:40,-7,7,1.6,true);
  if(s===4)cane(78,44,6,7,1.7,true);
  else cane(77,64,4,4,1.7);
 },
 ambient(k){
  if(k.stage<4)return;
  mote(k,66,20,{color:'#ffd56a',size:.5,dur:8,delay:0,dx:3,dy:-14});
  mote(k,55,36,{color:'#ffe9a0',size:.42,dur:9,delay:3.5,dx:-4,dy:-16});
  mote(k,78,40,{color:'#ffd56a',size:.42,dur:10,delay:6,dx:4,dy:-16});
 },
};

/* ───────── Caléndula · Dermatología ─────────
   Mata ramosa de hojas espatuladas pegajosas y capítulos naranjas de tres
   coronas de lígulas con disco castaño; deja semillas curvas en anzuelo.
   La maceta lleva estratos ondulados, como las capas de la piel. */
function calFlower(ids,sz,open){
 if(!open)return <g transform={'scale('+sz+')'}><path d="M0 .8C-2 .4-2.4-2.4-.8-3.4h1.6C2.4-2.4 2 .4 0 .8Z" fill="#5e8a3e" stroke="#2e4a22" strokeWidth=".22"/><path d="M-.7-3.2Q0-4.6.7-3.2" fill="#ff9a2a" stroke="#b8500a" strokeWidth=".2"/>{[-1.2,0,1.2].map(x=><path key={x} d={'M'+x+' .4L'+(x*.7)+' -2.6'} stroke="#3e6a2e" strokeWidth=".22"/>)}</g>;
 const ring=(n,len,id,off,key)=>Array.from({length:n},(_,i)=><g key={key+i} transform={'rotate('+(i*360/n+off)+')'}><path d={petalD(len*(i%3?1:.92),.2,'petal',{notch:.42})} fill={ids.url(id)} stroke="#9a3a0a" strokeWidth=".18"/><path d={'M'+r(len*.2)+' 0h'+r(len*.62)} stroke="#ffe2a0" strokeWidth=".2" opacity=".55"/></g>);
 return <g transform={'scale('+sz+')'}><g transform="scale(1 .86)"><g className="bp-turn" style={{'--bp-t':-(sz*11%9).toFixed(2)+'s'}}>
  {ring(17,5.2,'cal-r2',0,'a')}{ring(14,4.3,'cal-r1',7,'b')}{ring(10,3,'cal-r1',15,'c')}
  <circle r="1.9" fill={ids.url('cal-disc')} stroke="#5a2006" strokeWidth=".22"/>
  {Array.from({length:9},(_,i)=>{const a=i*40*DEG;return <circle key={'d'+i} cx={r(Math.cos(a)*1.25)} cy={r(Math.sin(a)*1.25)} r=".22" fill="#ffb040"/>;})}
 </g></g></g>;
}
const calendula={
 tier:'logro',
 palette:{ink:'#2a2a16',stem:'#7a9a4a',leaf:['#5a8a3a','#7aaa4a','#b4d06a'],seed:'#8a6a3a',soil:['#2a1c12','#523a26','#7a5a3c']},
 pot:{rx:17,bx:12,h:17,bulge:2.8,band:2.2,colors:['#843618','#c4663a','#f2a46a'],rim:'#d47a4a',ink:'#5a220e',top:'plain',
  decor:(ids,g)=><g><path d={'M'+(g.L-3)+' 90.4q6-1.6 11 0t11 0 11 0 11 0V102H'+(g.L-3)+'Z'} fill="#f2b088" opacity=".28"/><path d={'M'+(g.L-3)+' 95q6-1.4 11 0t11 0 11 0 11 0V102H'+(g.L-3)+'Z'} fill="#a84a22" opacity=".3"/><path d={'M'+(g.L-3)+' 90.4q6-1.6 11 0t11 0 11 0 11 0'} fill="none" stroke="#ffe0c0" strokeWidth=".35" opacity=".7"/></g>},
 defs:ids=><>
  {lin(ids.u('cal-r1'),[[0,'#e05a0a'],[.6,'#ff9a1a'],[1,'#ffc44a']])}
  {lin(ids.u('cal-r2'),[[0,'#c03e06'],[.6,'#f27a12'],[1,'#ffae3a']])}
  <radialGradient id={ids.u('cal-disc')} cx=".4" cy=".35"><stop stopColor="#c8601a"/><stop offset=".7" stopColor="#8a3a0a"/><stop offset="1" stopColor="#5a2006"/></radialGradient>
 </>,
 seed(k){seedMound(k,<g>{[[63.4,84],[66,83.4],[68.6,84.2]].map(([x,y],i)=><path key={i} d={'M'+(x-1)+' '+y+'q.2-1.4 1.4-1.2 1 .3.6 1.4'} fill="none" stroke="#8a6a3a" strokeWidth=".7" strokeLinecap="round"/>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,6);
  const lv=(x,y,a,len,z=2,depth=0)=>k.leaf(x,y,a,{len,width:.3,shape:'spoon',twist:.7,bend:droop(a)*.6,veins:false,z,depth,sway:.4});
  if(s===1){k.limb([[66,85],[66,80.4]],.9,{tip:.7});lv(66,80.6,-158,5.6);lv(66,80.6,-22,5.6);lv(66,80.4,-96,3.4,2.1);return;}
  for(const a of [-168,-140,-112,-68,-40,-12])lv(66,84.6,a+(k.rand()-.5)*10,(s===2?11:10)*(.9+k.rand()*.2),Math.abs(a+90)<40?1.3:2,Math.abs(a+90)<40?.6:0);
  if(s===2){const st=k.limb([[66,85],[66.6,74],[66,64]],1.5,{tip:.6,hairs:true});for(let i=0;i<4;i++){const p=st.at(.3+i*.2);lv(p.x,p.y,p.a+(i%2?60:-60),7-i,2.1);}return;}
  const tops=s===3?[[56,48,0],[72,42,0],[64,56,0],[82,54,0]]
   :[[56,40,1.05],[72,34,1.15],[63,52,.9],[82,50,.88],[48,56,.76],[76,58,0],[60,64,0]];
  tops.forEach(([tx,ty,sz],i)=>{
   const bx=64.6+(i%4)*.9,st=k.limb([[bx,85],[(bx+tx)/2+(k.rand()-.5)*3,(85+ty)/2+2],[tx,ty]],1.25,{tip:.6,hairs:true,z:2+i*.01});
   for(let j=0;j<2;j++){const p=st.at(.36+j*.26),sd=(i+j)%2?1:-1;lv(p.x,p.y,p.a+sd*(50+k.rand()*12),6.4-j*1.2,2.05+i*.01);}
   const open=s===4&&sz>0;
   k.part(tx,ty,ids=>calFlower(ids,open?sz:.95,open),{z:3+i*.01,a:(tx-66)*.5,sway:.45});
  });
  if(s===4){const st=k.limb([[64,85],[54,74],[45,66]],1,{tip:.6,z:1.9});const t=st.tip();k.part(t.x,t.y,()=><g>{Array.from({length:9},(_,i)=>{const a=i*40;return <path key={i} transform={'rotate('+a+')'} d="M.6 0q1.6-.8 2.2.4.4 1-.6 1.2" fill="none" stroke={i%2?'#8a6a3a':'#a8884a'} strokeWidth=".55" strokeLinecap="round"/>;})}<circle r=".8" fill="#6a5a2a"/></g>,{z:2,sway:.3});}
 },
 ambient(k){
  if(k.stage<4)return;
  fall(k,74,36,ids=><path d={petalD(4.4,.2,'petal',{notch:.42})} fill={ids.url('cal-r1')}/>,{dur:14,delay:2,dx:10,dy:46,rot:220});
  fall(k,56,42,ids=><path d={petalD(4.2,.2,'petal',{notch:.42})} fill={ids.url('cal-r2')}/>,{dur:17,delay:9,dx:-9,dy:40,rot:-200});
  mote(k,66,30,{color:'#ffd9a0',size:.45,dur:9,delay:5,dx:3,dy:-16});
 },
};

/* ───────── Peonía · Ginecología y obstetricia ─────────
   Las yemas rojas brotan del suelo como lanzas, se despliegan en hojas
   biternadas de pecíolo granate, forman capullos esféricos y se abren en
   copas de pétalos fruncidos con estambres dorados. Porcelana rosa. */
const PEONY_RINGS=[[9,7.2,0,'pe-1'],[8,6.2,20,'pe-2'],[7,4.8,8,'pe-2'],[6,3.4,30,'pe-3']];
function peonyFlower(ids,open,sz){
 if(!open)return <g transform={'scale('+sz+')'}><g className="bp-bloom" style={{'--bp-t':'-2s'}}>
  <circle cy="-2.6" r="2.8" fill={ids.url('pe-bud')} stroke="#7a1a3a" strokeWidth=".25"/>
  <path d="M-2.4-1.4Q-2.8 1.2 0 .8 2.8 1.2 2.4-1.4" fill="#4e7a3e" stroke="#2a4a22" strokeWidth=".22"/>
  <path d="M-2.6-.6q-2 .4-2.4-1.6M2.6-.6q2 .4 2.4-1.6" fill="none" stroke="#5a8a46" strokeWidth=".7" strokeLinecap="round"/>
  <ellipse cx="-.9" cy="-3.6" rx=".8" ry=".5" fill="#fff" opacity=".35"/>
 </g></g>;
 return <g transform={'scale('+sz+')'}><g className="bp-bloom" style={{'--bp-t':-(sz*13%6).toFixed(2)+'s'}}>
  {PEONY_RINGS.map(([n,len,off,id],ri)=>Array.from({length:n},(_,i)=>{
   const a=-90+(i-(n-1)/2)*(ri===0?32:ri===3?26:28)+off*.2;
   return <g key={ri+'-'+i} transform={'translate(0 '+r(-ri*.9)+') rotate('+r(a)+')'}><path d={petalD(len*(i%2?1:.92),.62,'round',{wave:.2,bend:(i%2?.06:-.06)})} fill={ids.url(id)} stroke="#a83a62" strokeWidth=".2"/></g>;
  }))}
  <path d="M-4.4-3.4Q-2.6-5.4 0-5.2T4.4-3.4" fill="none" stroke="#ffe2ec" strokeWidth=".5" opacity=".7"/>
  {[-1.6,-.8,0,.8,1.6,-1.2,1.2].map((x,i)=><circle key={i} cx={x} cy={-4.4-(i%3)*.45} r=".32" fill="#f2c02a"/>)}
  <path d="M-3.2-2.6Q0-1.4 3.2-2.6Q2-6.4 0-6.4-2-6.4-3.2-2.6Z" fill={ids.url('pe-3')} stroke="#a83a62" strokeWidth=".2"/>
  <path d="M-2-2.6Q0-3.8 2-2.6M-1.4-4Q0-4.8 1.4-4" fill="none" stroke="#b84a72" strokeWidth=".22" opacity=".7"/>
 </g></g>;
}
const peony={
 tier:'logro',
 palette:{ink:'#2a1c24',stem:'#8a3a4a',leaf:['#2e5a36','#4a7e46','#8ab060'],seed:'#3a2a3a',soil:['#241812','#46301e','#6a4c34']},
 pot:{rx:17,bx:12.5,h:17,bulge:2.8,band:1.8,colors:['#b0707e','#efc2cc','#fff2f4'],rim:'#f6d6dc',ink:'#7a3a4a',top:'plain',
  decor:()=><g fill="none" stroke="#c89a3a" strokeWidth=".45" strokeLinecap="round"><path d="M50 89.6h32" strokeDasharray="1 .7"/><path d="M56 98q4-5 10-4.6T76 98"/><path d="M60 95.2q-1.6-1.6-.4-3 1.6 1 .4 3ZM66 93.6q0-2.2 1.6-2.8.6 1.8-1.6 2.8ZM72 95q.8-2.2 2.6-2-.2 1.8-2.6 2Z" fill="#c89a3a" fillOpacity=".45"/></g>},
 defs:ids=><>
  {lin(ids.u('pe-1'),[[0,'#c8406e'],[.6,'#ee86a8'],[1,'#fcc8d8']])}
  {lin(ids.u('pe-2'),[[0,'#d85a84'],[.6,'#f6a2bc'],[1,'#ffdae6']])}
  {lin(ids.u('pe-3'),[[0,'#e87a9c'],[.6,'#ffc4d4'],[1,'#fff0f4']])}
  {sphere(ids.u('pe-bud'),'#d84a7a',{k:.45,light:'#ffe0ea'})}
 </>,
 seed(k){seedMound(k,<g><path d="M63 84.6q-1-1.8.6-2.6 1.8-.6 2.2 1.2M68.6 84.6q1-1.6-.4-2.4" fill="none" stroke="#c8a888" strokeWidth=".9" strokeLinecap="round"/><ellipse cx="66" cy="84.2" rx="2.6" ry="1.2" fill="#9a7a5a" stroke="#4a3220" strokeWidth=".3"/><path d="M65 83.6l.4-1.4.5 1.4M66.8 83.5l.6-1.2.2 1.3" fill="#c8304e" stroke="#7a1a2a" strokeWidth=".2"/></g>);},
 grow(k){
  const s=k.stage;
  k.base(66,6);
  if(s===1){
   for(const [x,h,l] of [[62.4,9,-6],[66,12,1],[69.6,8,7]])k.part(x,85,()=><g transform={'rotate('+l+')'}><path d={'M-1.1 0C-1.2-'+(h*.5)+' -.6-'+(h*.9)+' 0-'+h+' .6-'+(h*.9)+' 1.2-'+(h*.5)+' 1.1 0Z'} fill="#b42a4a" stroke="#5a0e22" strokeWidth=".25"/><path d={'M-.3-.6V-'+(h*.85)} stroke="#ff8aa0" strokeWidth=".3" opacity=".6"/><path d={'M.2-'+(h*.55)+'q.9-.6 1.2-1.8'} stroke="#5a8a46" strokeWidth=".5" fill="none" strokeLinecap="round"/></g>,{z:2,sway:.15,grow:'leaf'});
   return;
  }
  const H=s===2?.6:1;
  const tops=s===2?[[54,64],[66,58],[78,63]]:s===3?[[52,46],[62,38],[71,36],[81,46]]:[[51,44],[61,32],[72,34],[82,46],[66,52]];
  tops.forEach(([tx,ty],i)=>{
   const bx=64.6+i*.7,st=k.limb([[bx,85],[(bx+tx)/2+(k.rand()-.5)*2,(85+ty)/2+3],[tx,ty]],1.4,{tip:.6,z:1.8+i*.01,color:'#8a3a4a'});
   for(const t of [.3,.52,.74]){
    const p=st.at(t),sd=(i+(t>.5?1:0))%2?1:-1;
    k.limb([[p.x,p.y],polar(p.x,p.y,p.a+sd*48,3.2*H+1)],.5,{z:2+i*.01,tip:.7,color:'#8a3a4a'});
    const e=polar(p.x,p.y,p.a+sd*48,3.2*H+1);
    for(const [d,l] of [[-34,8],[0,9.4],[30,7.6]])k.leaf(e[0],e[1],p.a+sd*48+d+(k.rand()-.5)*10,{len:l*(s===2?.8:1)*(.9+k.rand()*.2),width:.2,shape:'lance',twist:.65,bend:sd*.12,z:2.05+i*.01,sway:.4,rib:'#e8a0b0'});
   }
   if(s===2){const t=st.tip();k.leaf(t.x,t.y,t.a,{len:5,width:.22,shape:'lance',z:2.1,rib:'#e8a0b0'});return;}
   const open=s===4&&i<3;
   k.part(tx,ty,ids=>peonyFlower(ids,open,open?(i===1?1.32:1.18):(s===3?.95+i*.06:1)),{z:3+i*.01,a:(tx-66)*.5,sway:.4});
  });
 },
 ambient(k){
  if(k.stage<4)return;
  fall(k,74,34,ids=><path d={petalD(5,.62,'round',{wave:.2})} fill={ids.url('pe-2')}/>,{dur:16,delay:2,dx:10,dy:48,rot:200});
  fall(k,54,40,ids=><path d={petalD(4.4,.62,'round',{wave:.2})} fill={ids.url('pe-1')}/>,{dur:18,delay:9,dx:-8,dy:42,rot:-170});
  mote(k,62,28,{color:'#ffe2ec',size:.45,dur:10,delay:5,dx:-2,dy:-16});
 },
};

/* ───────── Árbol de la quina · Medicina interna ─────────
   Cinchona andina: corteza rojiza que se desprende en tiras canela (la
   fuente de la quinina), hojas opuestas elípticas y brillantes de nervio
   rosado, y panículas de flores tubulares rosas de lóbulos con flecos.
   Maceta de barro con franjas de tejido andino. */
const PANICLE=Array.from({length:13},(_,i)=>{const row=Math.floor(Math.sqrt(i*1.6)),x=(hash(i+3)-.5)*(2+row*2.2),y=-6.8+row*2.1+hash(i+9)*.9;return [x,y,(hash(i*5)-.5)*40];});
function panicle(ids,open,sz){
 return <g transform={'scale('+sz+')'}>
  <path d={PANICLE.map(([x,y])=>'M0 0Q'+r(x*.3)+' '+r(y*.6)+' '+r(x)+' '+r(y)).join('')} stroke="#7a4a3a" strokeWidth=".2" fill="none"/>
  {PANICLE.map(([x,y,a],i)=>open&&i%4!==3?<g key={i} transform={'translate('+r(x)+' '+r(y)+') rotate('+r(a)+')'}><g className="bp-bloom" style={{'--bp-t':-(i*.9)+'s'}}>
   <path d="M-.35 1.6L-.3 0h.6l.05 1.6Z" fill="#e88aa8" stroke="#a84a6a" strokeWidth=".12"/>
   {[0,1,2,3,4].map(j=><g key={j} transform={'rotate('+(j*72-90)+')'}><path d={petalD(1.2,.42,'round')} fill="#fff0f4" stroke="#e08aa8" strokeWidth=".12"/><circle cx="1.25" r=".12" fill="#ffffff"/></g>)}
   <circle r=".22" fill="#d84a7a"/>
  </g></g>:<ellipse key={i} cx={r(x)} cy={r(y)} rx=".4" ry=".75" fill={ids.url('cq-bud')} stroke="#a84a6a" strokeWidth=".12" transform={'rotate('+r(a)+' '+r(x)+' '+r(y)+')'}/>)}
 </g>;
}
const cinchona={
 tier:'logro',
 palette:{ink:'#2a1a14',bark:'#8a4a32',stem:'#7a4a3a',leaf:['#215a2e','#3a8040','#86b65a'],seed:'#a87a4a',soil:['#2a1a10','#4e321e','#765234']},
 pot:{rx:18,bx:13,h:17,bulge:2.6,band:2,colors:['#8a4a1e','#c8783a','#f0b47a'],rim:'#d88a4e',ink:'#5a2a0e',top:'bark',
  decor:(ids,g)=><g fill="none" strokeLinejoin="round"><path d={'M'+(g.L-2)+' 91.4h40'} stroke="#f6e2c0" strokeWidth="1.1" opacity=".7"/><path d={'M'+(g.L-2)+' 94l2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2 2-2 2 2'} stroke="#3a6a5a" strokeWidth=".7"/><path d={'M'+(g.L-2)+' 96.6h40'} stroke="#b8283a" strokeWidth="1"/>{[54,60,66,72,78].map(x=><path key={x} d={'M'+x+' 99l1.2-1.2 1.2 1.2-1.2 1.2Z'} fill="#f6e2c0" stroke="#5a2a0e" strokeWidth=".25"/>)}</g>},
 defs:ids=><>{sphere(ids.u('cq-bud'),'#e06a94',{k:.5})}{lin(ids.u('cq-cap'),[[0,'#5a3a1a'],[.5,'#9a6a3a'],[1,'#5a3a1a']])}</>,
 seed(k){seedMound(k,<g>{[[63.6,84],[66,83.4],[68.4,84.1]].map(([x,y],i)=><g key={i}><ellipse cx={x} cy={y} rx="1.3" ry=".5" fill="#c8a070" stroke="#6a4a2a" strokeWidth=".2" transform={'rotate('+(i*25-25)+' '+x+' '+y+')'}/><ellipse cx={x} cy={y} rx=".5" ry=".3" fill="#7a5a32" transform={'rotate('+(i*25-25)+' '+x+' '+y+')'}/></g>)}</g>);},
 grow(k){
  const s=k.stage,leaf={len:7.2,width:.42,shape:'ovate',gloss:true,rib:'#e07a8a',twist:.6};
  const pairs=(limb,n,o,from=.3)=>{for(let i=0;i<n;i++){const p=limb.at(from+(1-from)*i/Math.max(1,n-1));for(const sd of [-1,1])k.leaf(p.x,p.y,p.a+sd*(52+k.rand()*14),{...o,len:o.len*(.8+k.rand()*.3),tone:k.rand(),bend:sd*.12,z:k.rand()<.3?.9:2,depth:k.rand()<.3?.7:0});}};
  if(s===1){const st=k.limb([[66,85],[65.6,78],[66.2,70]],1.5,{kind:'wood',tip:.55,color:'#8a4a3a'});k.base(66,2);pairs(st,3,{...leaf,len:5.4},.4);return;}
  const H=s===2?.64:s===3?.9:1;
  const trunk=k.limb([[66,86.5],[64.6,76],[67,66],[65.6,84-34*H]],6.6*H+.8,{kind:'wood',tip:.45,flare:.6,barkStep:1.6});
  k.base(66,6);
  if(s>=3){const p=trunk.at(.38);k.part(p.x,p.y-3.4,()=><g className="bp-pend"><g transform="translate(0 3.4)"><path d="M-1 -3.4Q.2-1 -.4 2.6L.9 2.2Q1.4-1 .4-3.4Z" fill="#d89a5a" stroke="#6a3a1a" strokeWidth=".2"/><path d="M.4-3.4q1.8.6 2.4 2.2-.6-.2-1.4-.4" fill="#a85a32" stroke="#5a2a12" strokeWidth=".2"/></g></g>,{z:1.3,sway:0,grow:'leaf'});}
  const top=trunk.tip(),ends=[];
  for(const [a,l] of [[-128,19],[-90,15],[-52,19]])growBranches(k,top.x,top.y,a,l*H,3.4*H,{depth:s===2?1:2,bend:14,jitter:10,split:d=>d===0?[[.55,-26,.66,.6],[1,18,.56,.5]]:[[.7,-24,.6,.6],[1,16,.5,.5]]},0,ends);
  ends.forEach(({limb,inner})=>pairs(limb,inner?1:3,leaf,inner?.6:.25));
  if(s===2)return;
  ends.filter(e=>!e.inner).forEach(({limb},i)=>{
   if(s===3&&i%2)return;
   const t=limb.tip();
   if(s===4&&i%5===4){k.part(t.x,t.y,ids=><g>{[[-1.4,1.6],[0,2.6],[1.4,1.4]].map(([x,y],j)=><g key={j}><path d={'M0 0L'+x+' '+(y-1.4)} stroke="#6a4a2a" strokeWidth=".2"/><ellipse cx={x} cy={y} rx=".7" ry="1.4" fill={ids.url('cq-cap')} stroke="#3a2412" strokeWidth=".15"/></g>)}</g>,{z:3,sway:.3});return;}
   k.part(t.x,t.y,ids=>panicle(ids,s===4,s===4?1.45:1.15),{z:3+i*.01,a:(t.a+90)*.4,sway:.45});
  });
 },
 ambient(k){
  if(k.stage<4)return;
  fall(k,76,34,()=><g>{[0,1,2,3,4].map(j=><path key={j} transform={'rotate('+(j*72)+')'} d={petalD(1.2,.42,'round')} fill="#fff0f4" stroke="#e08aa8" strokeWidth=".12"/>)}</g>,{dur:13,delay:2,dx:10,dy:48,rot:240});
  fall(k,54,36,()=><g>{[0,1,2,3,4].map(j=><path key={j} transform={'rotate('+(j*72)+')'} d={petalD(1.2,.42,'round')} fill="#ffe0ea" stroke="#e08aa8" strokeWidth=".12"/>)}</g>,{dur:15,delay:8,dx:-8,dy:44,rot:-200});
  mote(k,66,24,{color:'#fff0f4',size:.4,dur:10,delay:4,dx:2,dy:-16});
 },
};

/* ───────── Hierba de San Juan · Psiquiatría ─────────
   Tallos erguidos de dos aristas con hojas opuestas punteadas de glándulas
   translúcidas y corimbos de flores amarillas en molinillo, con un estallido
   de estambres. Luz cálida y serena en la madurez. */
const STAMEN=Array.from({length:28},(_,i)=>{const a=i*137.5*DEG,l=1.6+((i*5)%7)*.2;return [Math.cos(a)*l,Math.sin(a)*l*.9];});
function sjFlower(ids,sz,open){
 if(!open)return <g transform={'scale('+sz+')'}><path d="M0 .6C-1.2 0-1.3-2.4 0-3.4 1.3-2.4 1.2 0 0 .6Z" fill={ids.url('sj-bud')} stroke="#8a5a0a" strokeWidth=".2"/>{[[-.4,-1.6],[.3,-2.4],[.4,-.8]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r=".16" fill="#2a1a0a"/>)}<path d="M-.9.4l-.5-1M.9.4l.5-1" stroke="#4a7a2e" strokeWidth=".4" strokeLinecap="round"/></g>;
 return <g transform={'scale('+sz+')'}><g transform="scale(1 .9)">
  {[0,1,2,3,4].map(i=><g key={i} transform={'rotate('+(i*72-82)+')'}><path d={petalD(3.9,.42,'obovate',{asym:.35})} fill={ids.url('sj-p')} stroke="#b07a0a" strokeWidth=".2"/><circle cx="3.4" cy="-.9" r=".17" fill="#2a1a0a"/><circle cx="3.7" cy="-.3" r=".14" fill="#2a1a0a"/></g>)}
  <g className="bp-bloom" style={{'--bp-t':-(sz*17%6).toFixed(2)+'s'}}><path d={STAMEN.map(([x,y])=>'M0 0L'+r(x)+' '+r(y)).join('')} stroke="#f6c62a" strokeWidth=".14"/>
  {STAMEN.map(([x,y],i)=><circle key={i} cx={r(x)} cy={r(y)} r=".19" fill={i%4?'#f2901a':'#ffd24a'}/>)}</g>
  <circle r=".5" fill="#8ab84a"/>
 </g></g>;
}
const stJohnsWort={
 tier:'logro',
 palette:{ink:'#24261a',stem:'#8a5a3a',leaf:['#3e6a36','#5e8a46','#9ab866'],seed:'#3a2a1a',soil:['#22180e','#44321e','#6a5034']},
 pot:{rx:16,bx:12,h:17,bulge:1.8,band:1.6,colors:['#55557a','#9a98b8','#dcdaf0'],rim:'#c0bed8',ink:'#30304a',top:'pebble',pebble:'#e6e2f0',
  decor:()=><g fill="none" stroke="#f2d06a" strokeLinecap="round" opacity=".8"><path d="M61.6 96.4a4.4 4.4 0 0 1 8.8 0" strokeWidth=".55"/>{[-60,-30,0,30,60].map((a,i)=><path key={a} className="bp-twinkle" style={{'--bp-t':-i*.45+'s'}} transform={'rotate('+a+' 66 96.4)'} d="M66 90.6v-1.6" strokeWidth=".45"/>)}<path d="M56 98.4q5 1.4 10 0t10 0" strokeWidth=".4" stroke="#e6e2f0"/></g>},
 defs:ids=><>
  {lin(ids.u('sj-p'),[[0,'#e8a20a'],[.6,'#ffd21e'],[1,'#fff07a']])}
  {sphere(ids.u('sj-bud'),'#f2b81a',{k:.5})}
 </>,
 seed(k){seedMound(k,<g>{[[63.4,84.1],[64.8,83.6],[66.2,84.2],[67.6,83.6],[69,84.2],[65.6,84.9],[68.2,85]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx=".42" ry=".22" fill="#2a1a10"/>)}</g>);},
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const pair=(p,len,z)=>{for(const sd of [-1,1])k.leaf(p.x,p.y,p.a+sd*(58+k.rand()*14),{len:len*(.9+k.rand()*.2),width:.27,shape:'lance',spots:Math.round(len*.9),spotColor:'#f6f8c4',veins:false,twist:.7,bend:sd*.08,z,sway:.35});};
  if(s===1){const st=k.limb([[66,85],[66.2,78],[66,72]],.9,{tip:.6});pair(st.at(.5),4.4,2);pair(st.tip(),3.6,2.1);return;}
  const stems=s===2?[[60,52,-4],[66,46,0],[72,54,4]]
   :s===3?[[57,44,-6],[64,36,-1],[70,38,3],[77,48,7]]
   :[[54,42,-8],[62,32,-2],[69,30,2],[76,38,6],[60,50,-4]];
  stems.forEach(([tx,ty,lean],i)=>{
   const bx=64.4+(i%4)*1.1,st=k.limb([[bx,85],[(bx*2+tx)/3,(85*2+ty)/3],[tx,ty]],1.3,{tip:.55,z:1.8+i*.01});
   const np=s===2?4:3;
   for(let j=0;j<np;j++)pair(st.at(.2+j*(s===2?.22:.2)),(s===2?6.4:6)*(1-j*.08),2+i*.01);
   if(s===2){pair(st.tip(),3.6,2.1);return;}
   const fl=[[0,-2.6],[-4,-.4],[4,0],[-2.4,2.2],[2.6,2.6]];
   fl.forEach(([dx,dy],j)=>{
    const fx=tx+dx+lean*.15,fy=ty+dy;
    if(j)k.limb([[tx,ty+3],[fx,fy]],.45,{tip:.8,z:2.4,color:'#7a5a2a'});
    const open=s===4&&j<3;
    k.part(fx,fy,ids=>sjFlower(ids,open?(j===0?1.08:.95):.9,open),{z:3+i*.01+j*.001,a:dx*3,sway:.45});
   });
  });
 },
 ambient(k){
  if(k.stage<4)return;
  k.part(66,30,ids=><circle r="9" fill={ids.url('glow')} className="bp-flicker" opacity=".55"/>,{z:.5,sway:0,grow:'none'});
  mote(k,62,28,{color:'#fff0a8',size:.5,dur:10,delay:0,dx:-2,dy:-18});
  mote(k,72,32,{color:'#ffe680',size:.42,dur:11,delay:4,dx:3,dy:-18});
  mote(k,56,40,{color:'#fff6c8',size:.4,dur:12,delay:7.5,dx:-3,dy:-16});
 },
};

export default {'fleming-mushroom':flemingMushroom,foxglove,lungwort,mimosa,'dragon-tree':dragonTree,chamomile,horsetail,hepatica,'insulin-plant':insulinPlant,calendula,peony,cinchona,'st-johns-wort':stJohnsWort};
