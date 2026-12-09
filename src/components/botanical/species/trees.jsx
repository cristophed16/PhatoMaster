import React from 'react';
import {lin,mix,petalD,polar,r,smooth,sphere,fall,mote,DEG} from './helpers.jsx';

const seedMound=(k,draw)=>k.raw(<g key="seed"><ellipse cx="66" cy="84.9" rx="5" ry="1.1" fill="#21130b" opacity=".45"/>{draw}</g>,1);

// Ramificación recursiva: cada rama nace del grosor real de su madre y se
// estrecha hacia la punta. Devuelve las ramillas terminales con su manejador.
function grow(k,x,y,a,len,w,o,depth=0,out=[]){
 const bend=(k.rand()-.5)*2*(o.bend??18)+(o.gravity??0)*depth*Math.sign(Math.cos(a*DEG));
 const p1=polar(x,y,a+bend*.35,len*.45),p2=polar(x,y,a+bend*.8,len);
 if(o.sag&&depth>0)p2[1]+=o.sag*len*Math.abs(Math.cos(a*DEG));
 const limb=k.limb([[x,y],p1,p2],w,{kind:'wood',tip:depth>=o.depth?.3:.42,flare:depth?.55:.5,taper:.85,z:1-depth*.02+k.rand()*.005,barkStep:o.barkStep||2.8,color:o.bark?.[depth]});
 if(depth>=o.depth){out.push({limb,depth});return out;}
 const kids=o.split(depth,k);
 for(const [t,off,lr,wr] of kids){
  const p=limb.at(t);
  grow(k,p.x,p.y,p.a+off+(k.rand()-.5)*(o.jitter??10),len*lr,Math.max(.5,p.w*wr),o,depth+1,out);
 }
 if(depth>0||o.keepLeader)out.push({limb,depth,inner:true});
 return out;
}
// Hojas repartidas a lo largo de una ramilla terminal, alternas y variadas.
function leafTwig(k,limb,n,opts,{from=.25,spread=48}={}){
 for(let i=0;i<n;i++){
  const t=from+(1-from)*i/(n-1||1),p=limb.at(Math.min(1,t)),side=i%2?1:-1;
  k.leaf(p.x,p.y,p.a+side*(spread+(k.rand()-.5)*22),{...opts,len:opts.len*(.8+k.rand()*.35),tone:k.rand(),z:opts.z??(k.rand()<.3?.9:2),depth:opts.depth??(k.rand()<.3?.8:0),twist:.55+k.rand()*.4,bend:(k.rand()-.5)*.25});
 }
}

/* ───────── Olivo ─────────
   Tronco retorcido con oquedades, copa abierta de hojas lanceoladas verde
   plata (haz oscuro, envés plateado) y aceitunas del verde al morado. */
const olive={
 tier:'reserva',
 palette:{ink:'#2b2a20',bark:'#8a7a62',stem:'#6a6a4a',leaf:['#4d6a44','#6f8a5a','#a9bb8a'],seed:'#8a6a44',soil:['#3a2a1a','#6a5034','#94744e']},
 pot:{rx:19,bx:13,h:17,bulge:3,band:2.4,colors:['#9a5a2c','#d08a4c','#f6c48a'],rim:'#dc9c62',ink:'#62361a',top:'pebble',pebble:'#e6d6b4',
  decor:(ids,g)=><g fill="none" stroke="#62361a" strokeWidth=".4" opacity=".55"><path d={'M'+(g.L+1)+' 93q'+(g.rx-1)+' 4 '+(2*g.rx-2)+' 0'}/>{[54,60,66,72,78].map(x=><path key={x} d={'M'+x+' 96.5c1-1.2 2.4-1.2 3.4 0'}/>)}</g>},
 defs:ids=><>{sphere(ids.u('ol-g'),'#8ea83c',{k:.4})}{sphere(ids.u('ol-p'),'#4a2a4a',{k:.45,light:'#c9a6c8'})}</>,
 seed(k){seedMound(k,<g><ellipse cx="66" cy="84" rx="2.6" ry="1.5" fill="#b08a5e" stroke="#6a4a2c" strokeWidth=".3" transform="rotate(-15 66 84)"/><path d="M64.2 84.4q1.8-1.4 3.8-.8" stroke="#7a5432" strokeWidth=".3" fill="none"/></g>);},
 grow(k){
  const s=k.stage,leaf={len:7.4,width:.14,shape:'lance',under:'#c9d2c0',veins:false};
  if(s===1){const st=k.limb([[66,85],[65.4,78],[66.4,70]],1.8,{kind:'wood',tip:.5});k.base(66,2);const t=st.tip();leafTwig(k,st,5,{...leaf,len:5.5},{from:.4,spread:40});k.leaf(t.x,t.y,t.a,{...leaf,len:5});return;}
  const H=s===2?.68:1;
  // Tronco en dos fustes que se retuercen y se reúnen.
  k.limb([[66,86],[63,78],[67,70],[63,84-30*H]],9*H,{kind:'wood',tip:.45,flare:.6,barkStep:1.6});
  k.limb([[68,86],[71,76],[67.5,66],[70,84-32*H]],7*H,{kind:'wood',tip:.45,flare:.5,barkStep:1.6,z:1.02});
  k.raw(<ellipse key="hole" cx="66.6" cy={r(84-14*H)} rx={r(1.1*H+.3)} ry={r(2*H+.3)} fill="#2b2418" opacity=".75"/>,1.1);
  k.base(66,7);
  const ends=[];
  for(const [x,a] of [[63,-118],[70,-62]])grow(k,x,84-30*H,a,22*H,5*H,{depth:s===2?1:2,bend:16,split:d=>d===0?[[.55,-28,.7,.6],[.75,30,.65,.55],[1,0,.5,.5]]:[[.6,-30,.6,.6],[1,15,.5,.5]]},0,ends);
  ends.forEach(({limb,inner})=>leafTwig(k,limb,inner?4:9,leaf,{from:inner?.5:.15,spread:42}));
  if(s===4)ends.filter(e=>!e.inner).forEach(({limb},i)=>{if(i%2)return;const p=limb.at(.7);k.part(p.x,p.y+2,ids=><g>{[[-1.6,0,'ol-p'],[1.2,1.4,'ol-g'],[0,2.6,'ol-p']].map(([x,y,c],j)=><g key={j}><path d={'M0 -1L'+x+' '+(y-1.5)} stroke="#6a6a3a" strokeWidth=".25"/><ellipse cx={x} cy={y} rx="1" ry="1.35" fill={ids.url(c)} stroke="#2a1a2a" strokeWidth=".15"/><circle cx={x-.35} cy={y-.45} r=".25" fill="#fff" opacity=".6"/></g>)}</g>,{z:3,sway:.3});});
  if(s===3)ends.filter(e=>!e.inner).forEach(({limb},i)=>{if(i%2)return;const p=limb.at(.6);k.part(p.x,p.y,()=><g>{[0,1,2,3].map(j=><circle key={j} cx={(j%2?1:-1)*.8} cy={j*.9} r=".55" fill="#f4f0d2" stroke="#b8b08a" strokeWidth=".15"/>)}</g>,{z:3});});
 },
};

/* ───────── Jacarandá ─────────
   Copa en parasol de hojas bipinnadas plumosas y panículas de campanillas
   lavanda; las flores caídas tapizan el sustrato. */
function frond(len,c1,c2,s){
 const pts=[];
 for(let i=1;i<=9;i++){const t=i/10,x=t*len,y=t*t*len*.12;for(const sd of [-1,1])pts.push(<ellipse key={i+'-'+sd} cx={r(x+.6)} cy={r(y+sd*1.1)} rx="1.15" ry=".42" transform={'rotate('+(sd*35)+' '+r(x+.6)+' '+r(y+sd*1.1)+')'} fill={i%2?c1:c2}/>);}
 return <g transform={'scale('+s+')'}><path d={'M0 0Q'+r(len*.5)+' '+r(len*.02)+' '+r(len)+' '+r(len*.12)} stroke="#4a6a3a" strokeWidth=".3" fill="none"/>{pts}</g>;
}
function panicle(ids,n,open,seed){
 const b=[];
 for(let i=0;i<n;i++){const a=i*2.4+seed,d=1.2*Math.sqrt(i+.5),x=Math.cos(a)*d*1.3,y=Math.sin(a)*d*.8;b.push(<g key={i} transform={'translate('+r(x)+' '+r(y)+') rotate('+r(60+((i*53)%60))+')'}>{open?<><path d="M0 0C-.9.5-1.2 2.4-.9 3.4.2 3.9 1.4 3.6 1.6 2.6 1.6 1.4 1 .3 0 0Z" fill={ids.url('jac')} stroke="#5a3a9a" strokeWidth=".15"/><ellipse cx=".35" cy="3.3" rx="1.1" ry=".55" fill="#d9c4ff" opacity=".9"/></>:<ellipse rx=".6" ry=".9" fill="#a88ad8" stroke="#6a4aa0" strokeWidth=".15"/>}</g>);}
 return <g>{b}</g>;
}
const jacaranda={
 tier:'reserva',
 palette:{ink:'#2c2630',bark:'#8a7268',stem:'#6a6a4a',leaf:['#3f7a44','#5f9a50','#9cc66a'],seed:'#a08a64',soil:['#2b1b12','#55382a','#7c5a3c']},
 pot:{rx:18,bx:13.5,h:17,bulge:2,band:0,colors:['#4a2a7a','#7a52b8','#c4a6f0'],rim:'#9a78d4',ink:'#2e1a4e',top:'plain',
  decor:(ids,g)=><g><path d={'M'+g.L+' 90q'+g.rx+' 4 '+(2*g.rx)+' 0'} fill="none" stroke="#f2d48a" strokeWidth=".7"/>{[55,61,67,73,79].map((x,i)=><path key={x} d={'M'+x+' 95.5c-.8 1.2-.4 2.6.6 2.6s1.4-1.4.6-2.6Z'} fill="#e6d6ff" opacity=".8"/>)}</g>},
 defs:ids=>lin(ids.u('jac'),[[0,'#7a5ac8'],[.6,'#a888f0'],[1,'#d6c6ff']]),
 seed(k){seedMound(k,<g><path d="M62.6 84.4c.6-2.4 6.2-2.6 7.4-.6.6 1.6-1.6 2.2-3.8 2.2s-4-.4-3.6-1.6Z" fill="#c8b48a" stroke="#7a6444" strokeWidth=".3"/><ellipse cx="66.2" cy="83.9" rx="1.2" ry=".7" fill="#8a6a44"/></g>);},
 grow(k){
  const s=k.stage;
  const fronds=(limb,n,scale)=>{for(let i=0;i<n;i++){const p=limb.at(.35+.65*i/(n-1||1)),side=i%2?1:-1,a=p.a+side*(40+k.rand()*30);const c=k.rand();k.part(p.x,p.y,()=>frond(9,mix('#4f8a48','#9cc66a',c),mix('#3f7a44','#7fb45a',c),scale*(.8+c*.3)),{z:k.rand()<.35?.9:2,a,sway:.9,grow:'leaf'});}};
  if(s===1){const st=k.limb([[66,85],[66.6,78],[65.6,70]],1.6,{kind:'wood',tip:.5});k.base(66,2);fronds(st,4,.55);return;}
  const H=s===2?.66:1;
  const trunk=k.limb([[66,86],[64.6,76],[67,66],[65.6,84-36*H]],6.4*H,{kind:'wood',tip:.5,flare:.6});
  k.base(66,5);
  const t=trunk.tip();
  const ends=grow(k,t.x,t.y+2,-90,8*H,4*H,{depth:s===2?1:2,bend:14,gravity:4,split:d=>d===0?[[.8,-62,2.3,.7],[.85,-24,2,.65],[.9,22,2,.65],[.85,60,2.3,.7]]:[[.6,-28,.55,.6],[1,18,.5,.5]]});
  ends.forEach(({limb,inner})=>fronds(limb,inner?2:4,H*.95));
  if(s>=3)ends.filter(e=>!e.inner).forEach(({limb},i)=>{const p=limb.tip();k.part(p.x,p.y-2,ids=>panicle(ids,s===3?7:14,s===4,i),{z:3,sway:.35});});
 },
 ambient(k){if(k.stage===4){k.raw(<g key="fallen">{[[56,84.6],[61,85.6],[71,85.2],[75,84.4],[68,86]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="1" ry=".5" fill="#b49ae8" opacity=".9"/>)}</g>,4.6);fall(k,52,30,ids=><ellipse rx="1" ry="1.6" fill={ids.url('jac')}/>,{dur:13,delay:4,dx:-6,dy:54,rot:220});fall(k,84,26,ids=><ellipse rx="1" ry="1.6" fill={ids.url('jac')}/>,{dur:16,delay:9,dx:5,dy:58,rot:-200});}},
};

/* ───────── Magnolia rosada ─────────
   Corteza lisa y gris; yemas afelpadas plateadas que se abren en grandes
   copas de tépalos rosados sobre ramas casi desnudas. */
function magnoliaBloom(ids,open){
 if(!open)return <g><path d="M0 1C-1.8-.6-2.2-5 0-7.4 2.2-5 1.8-.6 0 1Z" fill="#b8b2a4" stroke="#6a6458" strokeWidth=".25"/><path d="M-1.2-1.4C-1.4-3.4-.8-5.4 0-6.6" stroke="#f2eee4" strokeWidth=".45" fill="none" opacity=".8"/><path d="M-.6-6.6C-.4-7.8.4-7.8.6-6.6" stroke="#e8a0c0" strokeWidth=".8"/></g>;
 const tep=(a,len,c,i)=><path key={i} transform={'rotate('+a+')'} d={petalD(len,.42,'obovate',{bend:a<-90?-.08:.08})} fill={ids.url(c)} stroke="#a2507a" strokeWidth=".25"/>;
 return <g>{tep(-128,8.6,'mag-b',0)}{tep(-52,8.6,'mag-b',1)}{tep(-104,9.6,'mag-f',2)}{tep(-76,9.6,'mag-f',3)}<path d="M-.8-2.4C-.8-4.6.8-4.6.8-2.4Z" fill="#e8c46a"/>{tep(-92,9,'mag-f',4)}<path d="M0 .8V-1" stroke="#6a5a4a" strokeWidth=".5"/></g>;
}
const magnolia={
 tier:'coleccion',
 palette:{ink:'#2e2a2a',bark:'#9a9690',stem:'#7a7468',leaf:['#3f6a3a','#5e8c4c','#9ec27a'],seed:'#c8402e',soil:['#2b1b12','#55382a','#7c5a3c']},
 pot:{rx:18,bx:14,h:18,bulge:1.8,band:0,colors:['#bdb6ac','#f4f0e8','#ffffff'],rim:'#f8f6f2',ink:'#8a8478',top:'moss',
  decor:(ids,g)=><g fill="none" strokeLinecap="round"><path d="M50 99.5c5-1 9-4.5 12-9.5 1.4-2.4 3.6-3.6 6-3.8m-9.4 7.4c-1.8-.2-3-1.2-3.4-2.8m7.2-1.6c1.6.4 2.6 1.4 3 2.8" stroke="#4a4038" strokeWidth=".45"/>{[[68.4,86.2,-20],[53,91.4,-40],[65.6,93.6,30]].map(([x,y,a],i)=><path key={i} transform={'rotate('+a+' '+x+' '+y+')'} d={'M'+x+' '+y+'c-1.1-1.5-.8-3.2 0-4 .8.8 1.1 2.5 0 4Z'} fill="#e6a2c2" stroke="#a2507a" strokeWidth=".25"/>)}</g>},
 defs:ids=><>{lin(ids.u('mag-f'),[[0,'#b2386e'],[.5,'#ec8db8'],[1,'#fff0f6']])}{lin(ids.u('mag-b'),[[0,'#8a2a58'],[.6,'#d36a9c'],[1,'#f8cfe2']])}</>,
 seed(k){seedMound(k,<g>{[[64.6,84],[67.4,84.2]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx="1.5" ry="1.1" fill="#d8402e" stroke="#7a1a12" strokeWidth=".3"/>)}<circle cx="64.2" cy="83.6" r=".35" fill="#fff" opacity=".6"/></g>);},
 grow(k){
  const s=k.stage,leaf={len:8.4,width:.36,shape:'obovate',bend:.12};
  if(s===1){const st=k.limb([[66,85],[65.6,78],[66.6,70]],1.8,{kind:'wood',tip:.5,color:'#8a8478'});k.base(66,2);leafTwig(k,st,3,{...leaf,len:6},{from:.5});return;}
  const H=s===2?.68:1;
  k.base(66,5);
  const ends=grow(k,66,86,-92,30*H,6.6*H,{depth:s===2?1:3,bend:10,barkStep:4,bark:['#9a9690','#a39e96','#aca79e','#b3aea4'],split:d=>d===0?[[.55,-38,.6,.6],[.7,36,.62,.58],[1,-6,.55,.6]]:d===1?[[.5,-30,.62,.6],[.9,24,.6,.55]]:[[.6,-26,.55,.55],[1,20,.5,.5]],keepLeader:false});
  ends.forEach(({limb,inner})=>{
   if(s===2){leafTwig(k,limb,inner?2:4,leaf,{from:.4});return;}
   if(s===4&&!inner)leafTwig(k,limb,2,{...leaf,len:5,colors:['#5e8c4c','#8ab866','#c4e09a']},{from:.4,spread:60});
   if(!inner){const t=limb.tip();k.part(t.x,t.y,ids=>magnoliaBloom(ids,s===4),{z:3,sway:.25,a:(t.a+90)*.6,s:s===4?.78:1});}
  });
 },
 ambient(k){if(k.stage===4){fall(k,48,34,ids=><path d={petalD(5,.42,'obovate')} fill={ids.url('mag-f')} transform="rotate(-60)"/>,{dur:15,delay:5,dx:-4,dy:50,rot:160});}},
};

/* ───────── Arce de cobre ─────────
   Porte en pisos horizontales, hojas palmadas de siete lóbulos que pasan del
   bronce al cobre encendido; sámaras aladas que giran al caer. */
function maple(c1,c2,s){
 const lobes=[[0,1],[-40,.82],[40,.82],[-78,.6],[78,.6],[-116,.36],[116,.36]];
 const pts=[];
 lobes.sort((a,b)=>a[0]-b[0]).forEach(([a,l])=>{const tip=polar(0,0,a-90,7*l),m1=polar(0,0,a-90-14,3.2*l),m2=polar(0,0,a-90+14,3.2*l);pts.push(m1,tip,m2);});
 return <g transform={'scale('+s+')'}><path d={smooth(pts,true,.55)} fill={c1} stroke={mix(c1,'#3a1010',.5)} strokeWidth=".3"/>{lobes.map(([a,l])=><path key={a} d={'M0 0L'+polar(0,0,a-90,6.2*l).map(r).join(' ')} stroke={c2} strokeWidth=".25" opacity=".8"/>)}</g>;
}
const copperMaple={
 tier:'coleccion',
 palette:{ink:'#2e1e18',bark:'#7a5a48',stem:'#8a4a32',leaf:['#7a3a24','#c2582e','#f2a24a'],seed:'#c8a06a',soil:['#2b1b12','#55382a','#7c5a3c']},
 pot:{rx:20,bx:17,h:10,bulge:.8,band:0,cb:1.2,feet:true,colors:['#5a3424','#8e5a3e','#c48a62'],rim:'#9a6446',ink:'#3a2014',top:'moss',
  decor:(ids,g)=><g><path d={'M'+g.L+' 88h'+(2*g.rx)} stroke="#3a2014" strokeWidth=".4" opacity=".5"/><rect x="61" y="89.6" width="10" height="3.6" rx=".6" fill="none" stroke="#e6b47a" strokeWidth=".35" opacity=".7"/></g>},
 seed(k){seedMound(k,<g><path d="M64 84c0-1.6 2.4-1.6 2.4 0Z" fill="#8a5a3a"/><path d="M66.2 83.6C68 82 71.4 81.4 73 82.6 71.6 84.2 68.6 84.6 66.2 83.6Z" fill="#d8a870" stroke="#8a5a3a" strokeWidth=".3"/><path d="M67 83.4l5.4-1" stroke="#8a5a3a" strokeWidth=".2"/></g>);},
 grow(k){
  const s=k.stage;
  const cols=s===2?[['#6a7a3a','#a4b45a'],['#7a6a34','#b8a050']]:s===3?[['#b8562e','#f2a24a'],['#9a3a24','#e07a3a']]:[['#d84a2a','#ffb04a'],['#b02a24','#f2703a'],['#e8782e','#ffd060']];
  const cluster=(x,y,n,spread,scale,z)=>{for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2,d=spread*Math.sqrt((i+.5)/n),c=cols[i%cols.length],rot=(k.rand()-.5)*80,sc=scale*(.85+k.rand()*.3);k.part(x+Math.cos(a)*d*1.3,y+Math.sin(a)*d*.55,()=>maple(c[0],c[1],sc),{z:z+(Math.sin(a)>0?.05:-.05),a:rot,sway:.9,grow:'leaf'});}};
  if(s===1){const st=k.limb([[66,85],[66.6,77],[65.8,70]],1.6,{kind:'wood',tip:.5,color:'#8a4a32'});k.base(66,2);const t=st.tip();k.part(t.x-2,t.y,()=>maple('#9a5a2a','#d8944a',.55),{a:-30});k.part(t.x+2,t.y+1,()=>maple('#8a4a2a','#c8843a',.5),{a:40});return;}
  const H=s===2?.7:1;
  k.base(66,6);
  // Tronco inclinado con pisos de ramas casi horizontales.
  const trunk=k.limb([[64,86],[61,76],[66,64],[70,84-38*H]],7.2*H,{kind:'wood',tip:.45,flare:.7,barkStep:2.2});
  const tiers=s===2?[[.45,-1,18],[.75,1,16]]:[[.3,-1,26],[.48,1,24],[.66,-1,20],[.84,1,16]];
  tiers.forEach(([t,side,L],i)=>{
   const p=trunk.at(t);
   const end=polar(p.x,p.y,side>0?-14:-166,L*H);
   const br=k.limb([[p.x,p.y],polar(p.x,p.y,side>0?-30:-150,L*H*.45),[end[0],end[1]+2]],p.w*.62,{kind:'wood',tip:.35,z:1.05});
   const e=br.tip(),m=br.at(.55);
   cluster(e.x,e.y-2,s===2?5:9,6*H,.95*H+.1,2+i*.02);
   cluster(m.x,m.y-3,s===2?3:6,4.5*H,.85*H+.1,1.8);
  });
  const t=trunk.tip();cluster(t.x,t.y-2,s===2?5:9,6,.95*H+.1,2.2);
  if(s===4)[[40,58],[92,52],[70,30]].forEach(([x,y],i)=>k.part(x,y,()=><g transform={'rotate('+(i*40-30)+')'}><path d="M0 0C2-1.4 6-1.6 7.4-.2 6 .8 2 1 0 0Z" fill="#e0a060" stroke="#8a4a2a" strokeWidth=".2" opacity=".9"/><circle r=".9" fill="#a85a2a"/></g>,{z:3,sway:.6}));
 },
 ambient(k){if(k.stage===4){fall(k,46,52,()=>maple('#e8582a','#ffc060',.6),{dur:14,delay:2,dx:-8,dy:36,rot:260});fall(k,88,44,()=>maple('#c83a2a','#ff9a4a',.55),{dur:17,delay:10,dx:7,dy:42,rot:-220});}},
};

/* ───────── Ginkgo dorado ─────────
   Porte columnar con brotes cortos; hojas en abanico bilobuladas de nervios
   radiales, del verde lima al oro puro. */
function fanLeaf(c,s){
 return <g transform={'scale('+s+')'}><path d="M0 0L0-2.6" stroke="#7a6a3a" strokeWidth=".3"/><path d="M0-2.4C-4.4-4-6.6-7-6-9.4-3.4-11.2-1.2-10.8-.3-10.2L0-9.2.3-10.2C1.2-10.8 3.4-11.2 6-9.4 6.6-7 4.4-4 0-2.4Z" fill={c} stroke={mix(c,'#4a3a10',.55)} strokeWidth=".25"/>{[-4.6,-2.8,-1,1,2.8,4.6].map(x=><path key={x} d={'M0-2.6L'+x+' '+(-9.6+Math.abs(x)*.25)} stroke={mix(c,'#fff8d0',.4)} strokeWidth=".18" opacity=".75"/>)}</g>;
}
const ginkgo={
 tier:'coleccion',
 palette:{ink:'#2e2818',bark:'#8a7a5e',stem:'#7a6a4a',leaf:['#6a8a3a','#9ab84a','#d8d870'],seed:'#e8c66a',soil:['#2b1b12','#55382a','#7c5a3c']},
 pot:{rx:17,bx:15.5,h:19,bulge:-.4,band:0,cb:1,colors:['#24302c','#43544c','#7f948a'],rim:'#56695f',ink:'#121a17',top:'pebble',pebble:'#d8d0b8',
  decor:(ids,g)=><g><path d={'M'+g.L+' 88.6h'+(2*g.rx)} stroke="#d8b04a" strokeWidth=".8"/><path d={'M'+g.L+' 99h'+(2*g.rx)} stroke="#d8b04a" strokeWidth=".35"/>{[56,61,66,71,76].map(x=><circle key={x} cx={x} cy="94" r=".55" fill="#d8b04a"/>)}</g>},
 seed(k){seedMound(k,<g><ellipse cx="66" cy="84" rx="1.9" ry="1.6" fill="#f0d27a" stroke="#9a7a2a" strokeWidth=".3"/><circle cx="65.4" cy="83.4" r=".4" fill="#fff" opacity=".6"/></g>);},
 grow(k){
  const s=k.stage;
  const col=s<=2?['#7aa83a','#9ac24a','#b4d45a']:s===3?['#c8d24a','#a8c03a','#e2d460']:['#ffc928','#f2a91e','#ffe066'];
  const spur=(x,y,n,sc,z)=>{for(let i=0;i<n;i++){const a=-90+(i-(n-1)/2)*34+(k.rand()-.5)*16,ls=sc*(.8+k.rand()*.35);k.part(x,y,()=>fanLeaf(col[i%col.length],ls),{z,a:a+90,sway:1,grow:'leaf'});}};
  if(s===1){const st=k.limb([[66,85],[66.4,77],[65.8,70]],1.6,{kind:'wood',tip:.5});k.base(66,2);const t=st.tip();spur(t.x,t.y,3,.55,2);return;}
  const H=s===2?.68:1;
  k.base(66,5);
  const trunk=k.limb([[66,86],[65,70],[67,52],[66,84-64*H]],6*H,{kind:'wood',tip:.25,flare:.6,barkStep:2.4});
  const n=s===2?4:7;
  for(let i=0;i<n;i++){
   const t=.22+.72*i/(n-1),p=trunk.at(t),side=i%2?1:-1,L=(1-t*.6)*22*H;
   const br=k.limb([[p.x,p.y],polar(p.x,p.y,side>0?-40:-140,L*.5),polar(p.x,p.y,side>0?-28:-152,L)],p.w*.5,{kind:'wood',tip:.4,z:1.02});
   for(const tt of [.45,.75,1]){const q=br.at(tt);spur(q.x,q.y-.5,s===2?2:4,.85*H+.15,(i+tt*10)%3>1?1.1:2);}
  }
  const t=trunk.tip();spur(t.x,t.y,5,1,2.2);
  if(s===4)[[.4,1],[.6,-1]].forEach(([tt,sd])=>{const p=trunk.at(tt);k.part(p.x+sd*8,p.y+2,()=><g><path d="M0-3V0" stroke="#8a7a3a" strokeWidth=".3"/><circle r="1.3" fill="#f2c860" stroke="#a07a2a" strokeWidth=".25"/></g>,{z:3});});
 },
 ambient(k){if(k.stage===4){fall(k,50,30,()=>fanLeaf('#ffc928',.6),{dur:13,delay:3,dx:-7,dy:52,rot:300});fall(k,82,22,()=>fanLeaf('#f2a91e',.55),{dur:16,delay:9,dx:6,dy:60,rot:-260});mote(k,66,20,{color:'#fff2b0',size:.45,dur:9,delay:4});}},
};

/* ───────── Baobab esmeralda ─────────
   Tronco en botella con anillos de crecimiento, ramas cortas como raíces al
   aire, hojas digitadas y flores blancas colgantes de estambres en pompón. */
function digitate(c,s){
 return <g transform={'scale('+s+')'}>{[-50,-25,0,25,50].map((a,i)=><path key={a} transform={'rotate('+(a-90)+')'} d={petalD(i===2?6:5,.3,'lance')} fill={c[i%c.length]} stroke="#1f4a2a" strokeWidth=".22"/>)}</g>;
}
const baobab={
 tier:'singular',
 palette:{ink:'#2a2418',bark:'#a8886a',stem:'#8a7a5a',leaf:['#2f7a44','#4fa050','#9ac85a'],seed:'#5a3a2a',soil:['#3a2a1a','#6a5034','#94744e']},
 pot:{rx:21,bx:15,h:15,bulge:2,band:2.4,colors:['#0f5a44','#1f9a72','#7ae0b8'],rim:'#2fb488',ink:'#073a2c',top:'sand',pebble:'#e6d2a0',
  decor:(ids,g)=><g><path d={'M'+g.L+' 92.5l4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3 4 3 4-3'} fill="none" stroke="#f2cf6a" strokeWidth=".7"/><path d={'M'+g.L+' 90h'+(2*g.rx)} stroke="#f2cf6a" strokeWidth=".35"/><path d="M66 96.4l1.6 1.6-1.6 1.6-1.6-1.6Z" fill="#f2cf6a"/></g>},
 defs:ids=><>{lin(ids.u('bao'),[[0,'#6a5038'],[.22,'#a8886a'],[.42,'#d6b894'],[.7,'#9a7a5a'],[1,'#5a4230']])}<radialGradient id={ids.u('puff')}><stop stopColor="#fffbe8"/><stop offset=".7" stopColor="#f6eccc"/><stop offset="1" stopColor="#e8c860"/></radialGradient></>,
 seed(k){seedMound(k,<g>{[[64.4,84.2],[67.6,84]].map(([x,y],i)=><path key={i} d={'M'+(x-1.4)+' '+y+'c0-1.4 2.8-1.6 2.8 0 0 1.2-2.8 1.2-2.8 0Z'} fill="#5a3a2a" stroke="#2a1a10" strokeWidth=".3"/>)}</g>);},
 grow(k){
  const s=k.stage;
  const leaves=(x,y,n,sc,z=2)=>{for(let i=0;i<n;i++){const a=-90+(i-(n-1)/2)*42+(k.rand()-.5)*14;k.part(x,y,()=>digitate(['#2f7a44','#4fa050','#7cbc56'],sc),{z,a:a+90,sway:.8,grow:'leaf'});}};
  if(s===1){k.raw(<path key="t" d="M63.4 85C64 80 63.6 76 66 72 68.4 76 68 80 68.6 85Z" fill="#a8886a" stroke="#5a4230" strokeWidth=".3"/>,1);k.base(66,3);leaves(66,72,3,.7);return;}
  const H=s===2?.7:1;
  const top=84-30*H,w=13*H;
  // Tronco en botella dibujado como volumen: no es una cinta.
  k.part(0,0,ids=><g>
   <path d={'M'+r(66-w)+' 86C'+r(66-w-2)+' 78 '+r(66-w-1.6)+' '+r(top+14*H)+' '+r(66-w*.35)+' '+r(top+2)+'L'+r(66-w*.3)+' '+r(top)+'H'+r(66+w*.3)+'L'+r(66+w*.35)+' '+r(top+2)+'C'+r(66+w+1.6)+' '+r(top+14*H)+' '+r(66+w+2)+' 78 '+r(66+w)+' 86Z'} fill={ids.url('bao')} stroke="#4a3624" strokeWidth=".45"/>
   {[.25,.45,.62,.78].map(t=><path key={t} d={'M'+r(66-w*(1-t*.5))+' '+r(86-(86-top)*t)+'q'+r(w*(1-t*.5))+' 1.6 '+r(2*w*(1-t*.5))+' 0'} fill="none" stroke="#5a4230" strokeWidth=".35" opacity=".45"/>)}
   {[[-.5,.3],[.2,.55],[.55,.2],[-.2,.7]].map(([u,t],i)=><path key={i} d={'M'+r(66+u*w)+' '+r(86-(86-top)*t)+'v'+r(4+i)} stroke="#4a3624" strokeWidth=".3" opacity=".4"/>)}
  </g>,{z:1,sway:0,grow:'none'});
  const ends=[];
  for(const [dx,a,L] of [[-.25,-146,12],[-.1,-114,13],[.1,-68,13],[.25,-36,12],[0,-92,10]])grow(k,66+dx*w*1.6,top+2.5,a,L*H,6*H,{depth:s===2?0:1,bend:24,split:()=>[[.75,-34,.55,.55],[1,26,.5,.5]]},0,ends);
  ends.forEach(({limb})=>{const t=limb.tip();leaves(t.x,t.y,s===2?3:4,.95*H+.1,k.rand()<.3?.9:2);});
  if(s>=3)ends.filter(({limb})=>Math.abs(limb.tip().x-66)>12).slice(0,3).forEach(({limb},i)=>{const t=limb.at(.85);k.part(t.x,t.y+1,ids=><g><path d="M0 0C.6 3-.4 6 .2 8" stroke="#6a7a3a" strokeWidth=".5" fill="none"/><g transform="translate(.2 8)">{s===3?<ellipse rx="1.4" ry="2.2" fill="#7a9a4a" stroke="#3a5a2a" strokeWidth=".25"/>:<>{[-150,-115,-65,-30].map(a=><path key={a} transform={'rotate('+a+')'} d={petalD(3.4,.55,'round',{wave:.15})} fill="#fffdf4" stroke="#c8b890" strokeWidth=".2"/>)}<path d="M0 0V2.4" stroke="#e8dcb0" strokeWidth=".6"/>{Array.from({length:16},(_,j)=>{const a=j*22.5;return <path key={j} d={'M0 3.2L'+r(Math.cos(a*Math.PI/180)*2.6)+' '+r(3.2+Math.sin(a*Math.PI/180)*2.4)} stroke="#f6ecc8" strokeWidth=".22"/>;})}{Array.from({length:16},(_,j)=>{const a=j*22.5;return <circle key={j} cx={r(Math.cos(a*Math.PI/180)*2.7)} cy={r(3.2+Math.sin(a*Math.PI/180)*2.5)} r=".28" fill="#d8a83a"/>;})}</>}</g></g>,{z:3,sway:.5});});
  if(s===4){const t=ends[1].limb.at(.5);k.part(t.x,t.y,()=><g><path d="M0 0V3" stroke="#6a6a3a" strokeWidth=".4"/><ellipse cy="6.6" rx="2" ry="3.8" fill="#a8a070" stroke="#5a5a30" strokeWidth=".3"/><ellipse cx="-.6" cy="5" rx=".5" ry="1.4" fill="#e6e2b0" opacity=".6"/></g>,{z:3,sway:.3});}
 },
 ambient(k){if(k.stage===4){[[44,40,2],[88,36,5],[66,22,8]].forEach(([x,y,d])=>mote(k,x,y,{color:'#d8ffe0',size:.5,dur:8,delay:d}));}},
};

/* ───────── Ceibo coral ─────────
   Tronco tortuoso de corteza fisurada, hojas trifoliadas y racimos de flores
   papilionáceas rojo coral con quilla carnosa. */
function ceiboFlower(ids,open){
 if(!open)return <path d="M0 0C-1 1-1.2 3.6 0 5 1.2 3.6 1 1 0 0Z" fill="#c8483a" stroke="#7a1a1a" strokeWidth=".2"/>;
 return <g><path d="M0 0C-2.6 1.4-3.4 5-1.4 7.6.6 8.2 2.6 6.6 2.4 3.6 2 1.6 1 .4 0 0Z" fill={ids.url('cei')} stroke="#7a1414" strokeWidth=".22"/><path d="M.4 .6C2.6.2 4.6 1.6 4.4 3.4 2.6 3.6 1 2.4.4.6Z" fill="#ff8a6a" stroke="#7a1414" strokeWidth=".2"/><path d="M-1.2 6.8l.2 1.6" stroke="#5a1010" strokeWidth=".3"/></g>;
}
const ceibo={
 tier:'singular',
 palette:{ink:'#2a1e18',bark:'#8a6a52',stem:'#7a6a4a',leaf:['#2f6a3a','#4f8a48','#8ab862'],seed:'#6a3a2a',soil:['#2b1b12','#55382a','#7c5a3c']},
 pot:{rx:20,bx:14,h:16,bulge:3.4,band:2.2,colors:['#8a2a22','#d0503a','#ff9a74'],rim:'#e0644a',ink:'#4a1410',top:'plain',
  decor:(ids,g)=><g><path d={'M'+g.L+' 90.4q'+g.rx+' 3.6 '+(2*g.rx)+' 0'} fill="none" stroke="#f2c86a" strokeWidth=".9"/>{[54,60,66,72,78].map(x=><path key={x} d={'M'+x+' 94.6c1.6 0 2.4 1.4 1.6 3-1.4-.2-2.2-1.4-1.6-3Z'} fill="#f2c86a" opacity=".9"/>)}</g>},
 defs:ids=>lin(ids.u('cei'),[[0,'#a01a1e'],[.5,'#e8383a'],[1,'#ff7a5a']],{x1:0,y1:0,x2:1,y2:1}),
 seed(k){seedMound(k,<g><path d="M63 84c0-1.6 6-1.8 6.2 0 0 1.4-6.2 1.4-6.2 0Z" fill="#7a3a2a" stroke="#3a1a10" strokeWidth=".3"/><path d="M65.4 83.6q.8.6 1.6 0" stroke="#e8c8a0" strokeWidth=".3" fill="none"/></g>);},
 grow(k){
  const s=k.stage;
  const tri=(x,y,a,sc,z)=>{for(const d of [-38,0,38])k.leaf(x,y,a+d,{len:(d?5.2:6.2)*sc,width:.38,shape:'ovate',twist:.7,bend:(k.rand()-.5)*.2,z,depth:z<1.5?.7:0,stalk:.08});};
  if(s===1){const st=k.limb([[66,85],[65.6,78],[66.6,71]],1.8,{kind:'wood',tip:.5});k.base(66,2);const t=st.tip();tri(t.x,t.y,-90,.7,2);return;}
  const H=s===2?.68:s===3?.88:1;
  k.base(66,6);
  const trunk=k.limb([[67,86],[62,77],[70,68],[63,58],[67,84-34*H]].slice(0,s===2?4:5),7.4*H,{kind:'wood',tip:.5,flare:.7,barkStep:1.6,wobble:.12});
  const t=trunk.tip();
  const ends=grow(k,t.x,t.y+1,-90,6*H,4.2*H,{depth:s===2?1:2,bend:18,split:d=>d===0?(s===4?[[.53,-73,3.35,.72],[.67,-41,2.7,.65],[.87,19,2.36,.61],[.67,66,3.1,.7],[.95,-8,1.35,.46]]:[[.7,-63,2.55,.7],[.8,-23,2.25,.66],[.85,26,2.25,.66],[.8,58,2.55,.7]]):[[.55,-36,.6,.62],[1,24,.55,.55]]});
  ends.forEach(({limb,inner})=>{for(let i=0;i<(inner?1:3);i++){const p=limb.at(.4+i*.3);tri(p.x,p.y,p.a+(i%2?40:-40),.9*H+.1,k.rand()<.35?.9:2);}});
  if(s>=3)ends.filter(e=>!e.inner).forEach(({limb},i)=>{const p=limb.tip();const n=s===3?3:5;k.part(p.x,p.y,ids=><g><path d={'M0 0q'+(n*.5)+' '+(n*1.6)+' 0 '+(n*3.2)} stroke="#6a4a2a" strokeWidth=".35" fill="none"/>{Array.from({length:n},(_,j)=>{const t=j/n,side=j%2?1:-1,sc=.78-t*.32;return <g key={j} transform={'translate('+r(Math.sin(t*3)*n*.25+side*.5)+' '+r(j*3.2)+') rotate('+(side*58-8)+') scale('+r(sc)+')'}>{ceiboFlower(ids,s===4?j<n-1:j===0&&i%2===0)}</g>;})}</g>,{z:3,sway:.4,a:-10+i*7});});
 },
 ambient(k){if(k.stage===4){fall(k,54,36,ids=>ceiboFlower(ids,true),{dur:14,delay:6,dx:-6,dy:46,rot:180});mote(k,80,32,{color:'#ffc2a0',size:.45,dur:8,delay:3});}},
};

/* ───────── Sauce de plata ─────────
   Tronco arqueado y ramas que lloran en cortinas de ramillas finas con hojas
   estrechas plateadas; amentos sedosos y destellos de luz en la copa. */
function strand(len,colors,seed){
 const points=Array.from({length:10},(_,i)=>{
  const t=i/9;
  return [Math.sin(t*2.7+seed)*2.15*t,t*len];
 });
 return <g>
  <path d={smooth(points)} stroke={colors[2]} strokeWidth=".37" fill="none"/>
  {points.slice(1).map(([x,y],i)=>{
   const side=(i+Math.round(seed*4))%2?1:-1;
   return <path key={i} transform={`translate(${r(x)} ${r(y)}) scale(${side} 1)`}
    d="M0 0q1.3 .22 1.6 2.98Q.27 2.27 0 0Z" fill={colors[i%3===0?1:0]} stroke={colors[2]} strokeWidth=".16"/>;
  })}
 </g>;
}
const willow={
 tier:'singular',
 palette:{ink:'#26302c',bark:'#8a8a78',stem:'#7a7a5a',leaf:['#5f8a74','#8ab89a','#c6e0cc'],seed:'#b8b8a0',soil:['#2b1b12','#55382a','#7c5a3c']},
 pot:{rx:18,bx:16,h:16,bulge:-.2,band:0,cb:1.2,colors:['#5a6066','#a4acb2','#eef2f4'],rim:'#c4ccd2',ink:'#3a4046',top:'pebble',pebble:'#e8ecee',
  decor:(ids,g)=><g fill="none" stroke="#ffffff" strokeLinecap="round" opacity=".55"><path d={'M'+(g.L+2)+' 91q4-1.6 8 0t8 0 8 0 8 0'} strokeWidth=".5"/><path d={'M'+(g.L+5)+' 95q4-1.4 8 0t8 0 8 0'} strokeWidth=".4"/></g>},
 seed(k){seedMound(k,<g><path d="M66 85V79.6" stroke="#8a8a6a" strokeWidth="1.2" strokeLinecap="round"/><path d="M66 80.6l2.4-1.8" stroke="#8ab89a" strokeWidth=".7" strokeLinecap="round"/></g>);},
 grow(k){
  const s=k.stage;
  const cols=s===4?['#8fb8a2','#e0eee0','#4c7769']:['#6f9a80','#a6cdb2','#3f6a54'];
  const curtain=(x,y,n,len,z)=>{for(let i=0;i<n;i++){const ox=(i-(n-1)/2)*1.6+(k.rand()-.5),L=len*(.75+k.rand()*.4),sd=k.rand()*3;k.part(x+ox,y+(k.rand()-.5)*2,()=>strand(L,cols,sd),{z:z+(i%2?.02:-.02),sway:.9,cls:'bp-strand',grow:'leaf'});}};
  if(s===1){const st=k.limb([[66,85],[66.4,77],[65.6,71]],1.5,{kind:'wood',tip:.5,color:'#8a8a6a'});k.base(66,2);const t=st.tip();curtain(t.x,t.y,3,7,2);return;}
  const H=s===2?.7:s===3?.88:1;
  k.base(66,6);
  const trunk=k.limb([[64,86],[62,74],[67,62],[66,84-42*H]],7.6*H,{kind:'wood',tip:.4,flare:.7,barkStep:1.8});
  const t=trunk.tip();
  const ends=grow(k,t.x,t.y+2,-90,6*H,4.4*H,{depth:s===2?1:2,bend:10,sag:.5,split:d=>d===0?[[.8,-74,3.2,.7],[.85,-36,2.8,.66],[.85,34,2.8,.66],[.8,72,3.2,.7]]:[[.6,-30,.6,.6],[1,26,.55,.55]]});
  ends.forEach(({limb,inner})=>{const p=limb.tip();curtain(p.x,p.y,inner?2:s===4?6:4,(s===2?18:s===3?25:37)*H+(p.y-20)*.25,k.rand()<.4?.9:2.2);});
  if(s>=3)ends.filter(e=>!e.inner).forEach(({limb},i)=>{const p=limb.at(.7);k.part(p.x,p.y+2,()=><g><path d="M0 0q.6 2 0 4" stroke="#8a8a6a" strokeWidth=".3" fill="none"/><ellipse cy="5.6" rx="1" ry="2.4" fill={s===4?'#f4f2d8':'#d8dcc4'} stroke="#a8a888" strokeWidth=".2"/></g>,{z:3,sway:.7});});
 },
 ambient(k){if(k.stage===4){[[46,40,1],[86,44,4],[62,28,6],[76,56,8]].forEach(([x,y,d])=>mote(k,x,y,{color:'#ffffff',size:.5,dur:7,delay:d,dy:-12}));}},
};

/* ───────── Bonsái lunar ─────────
   Tronco en S con madera muerta plateada (jin), almohadillas de follaje en
   nube, flores lunares que brillan y una luna creciente detrás de la copa. */
function pad(c,w,h,seed){
 const clusters=Array.from({length:13},(_,i)=>{
  const a=i*2.399+seed,d=Math.sqrt((i+.5)/13);
  return {x:Math.cos(a)*d*w,y:Math.sin(a)*d*h-h*.23,size:.87+(i%4)*.13};
 }).sort((a,b)=>a.y-b.y);
 return <g strokeLinecap="round">
  <path d={`M${r(-w*.93)} ${r(h*.45)}Q0 ${r(h*1.35)} ${r(w*.9)} ${r(h*.18)}`} fill="none" stroke={c[3]} strokeWidth=".65"/>
  {clusters.map(({x,y,size},i)=>{
   const d=Array.from({length:7},(_,j)=>{
    const angle=(-166+j*21+(i%3)*4)*DEG,len=(1.55+(j*7+i*3)%8*.21)*size;
    return `M0 0q${r(Math.cos(angle)*len*.42)} ${r(Math.sin(angle)*len*.26)} ${r(Math.cos(angle)*len)} ${r(Math.sin(angle)*len)}`;
   }).join('');
   return <g key={i} transform={`translate(${r(x)} ${r(y)})`}>
    <path d="M0 0q-.75 1.3-1.6 1.9" fill="none" stroke={c[3]} strokeWidth=".48"/>
    <path d={d} fill="none" stroke={c[i<6?3:i%3]} strokeWidth=".63"/>
    <path d={d} fill="none" stroke={c[2]} strokeOpacity={i<6?.16:.48} strokeWidth=".24" transform="translate(-.15 -.25)"/>
   </g>;
  })}
 </g>;
}
const moonBonsai={
 tier:'singular',
 palette:{ink:'#1e2e2e',bark:'#6a6058',stem:'#6a6058',leaf:['#2f7a6a','#4aa088','#8ed2b0'],seed:'#c8d8e8',soil:['#22201a','#3a3a2a','#5a5a40']},
 pot:{rx:22,bx:21,h:9,bulge:0,band:0,cb:0,feet:true,lip:1,colors:['#14283e','#28507a','#6a98c8'],rim:'#3a6a9a',ink:'#0a1626',top:'moss',
  decor:(ids,g)=><g><path d={'M'+(g.L+1)+' 86.2h'+(2*g.rx-2)} stroke="#c8d8ff" strokeWidth=".3" opacity=".6"/><circle cx="66" cy="89.6" r="1.6" fill="none" stroke="#e8d68a" strokeWidth=".4"/><circle cx="66.6" cy="89.2" r="1.3" fill="#28507a"/></g>},
 defs:ids=><radialGradient id={ids.u('moon')}><stop stopColor="#ffffff"/><stop offset=".5" stopColor="#e6f2ff"/><stop offset="1" stopColor="#9ec8ff" stopOpacity=".2"/></radialGradient>,
 backdrop:ids=><g><circle cx="100" cy="18" r="13" fill={ids.url('moon')} opacity=".5" className="bp-glow"/><path d="M103 9.6a8.4 8.4 0 1 0 0 16.8a10.5 10.5 0 0 1 0-16.8Z" fill="#e8c860" stroke="#9a7a30" strokeWidth=".45"/><path d="M98.4 13.6a6.6 6.6 0 0 0 0 8.8" fill="none" stroke="#fff6cf" strokeWidth=".5" opacity=".8"/><circle cx="88" cy="8" r=".5" fill="#c9b26a"/><circle cx="113" cy="30" r=".4" fill="#c9b26a"/></g>,
 seed(k){seedMound(k,<g><ellipse cx="66" cy="84" rx="1.6" ry="1.2" fill="#d8e6f2" stroke="#6a8aa8" strokeWidth=".3"/><circle cx="66" cy="84" r="3" fill="#cfe4ff" opacity=".25"/></g>);},
 grow(k){
  const s=k.stage;
  const cols=s===2?['#2f6a5a','#3f8a72','#6ab494','#1f4a40']:['#2f7a6a','#4aa088','#8ed2b0','#1a4a40'];
  if(s===1){const st=k.limb([[66,85],[64.6,80],[67,75],[65.6,71]],2,{kind:'wood',tip:.5});k.base(66,2);const t=st.tip();k.part(t.x,t.y,()=>pad(cols,4,2.4,1),{z:2,grow:'leaf',sway:.4});return;}
  const H=s===2?.72:s===3?.88:1;
  k.base(64,6);
  // Tronco en S, con jin plateado que acompaña la madera viva.
  const tr=k.limb([[62,86],[57,78],[64,70],[74,64],[70,54],[62,48],[66,84-46*H]].slice(0,s===2?5:7),8.4*H,{kind:'wood',tip:.4,flare:.8,barkStep:1.5,color:'#6a6058'});
  k.limb([[63,84],[59,78],[65,71],[73,65]],2.2*H,{kind:'wood',tip:.3,flare:0,z:1.05,color:'#e6e4dc',shade:'#a8a49a',light:'#ffffff',ink:'#8a8478'});
  const pads=s===2?[[.55,-1,16,5],[.95,1,10,4]]:s===3?[[.4,-1,19,3.6],[.61,1,16,3.1],[.84,-1,12,2.9],[1,0,0,3.4]]:[[.28,-1,26,4.7],[.45,1,23,4.3],[.68,-1,18,3.9],[.82,1,15,3.5],[1,0,0,3.9]];
  const tops=[];
  pads.forEach(([t,side,L,ph],i)=>{
   const p=tr.at(t);
   let e=[p.x,p.y];
   if(L){const br=k.limb([[p.x,p.y],polar(p.x,p.y,side>0?-30:-150,L*.5*H),[...polar(p.x,p.y,side>0?-8:-172,L*H)].map((v,j)=>j?v+3:v)],p.w*.55,{kind:'wood',tip:.4,z:1.04});const tt=br.tip();e=[tt.x,tt.y];}
   const w=(L?L*.55:9)*H+3;
   for(const side of [-1,0,1]){
    const tuft=[e[0]+side*w*.55,e[1]-ph*(side?.82:1.25)];
    k.limb([e,[e[0]+side*w*.32,e[1]-ph*.27],tuft],.77,{kind:'wood',tip:.23,z:1.1});
    k.part(tuft[0],tuft[1],()=>pad(cols,w*(side?.53:.65),ph*H*.66,i+side),{z:2+i*.01+(side?.02:0),sway:.38,grow:'leaf'});
   }
   tops.push([e[0],e[1]-ph*.8,w]);
  });
  if(s>=3)tops.forEach(([x,y,w],i)=>{for(let j=0;j<(s===3?2:3);j++){const ox=(j-1)*w*.5;k.part(x+ox,y-(j%2)*1.4,ids=>s===3?<circle r=".9" fill="#dfe8f2" stroke="#8aa0b8" strokeWidth=".2"/>:<g><circle r="3.4" fill={ids.url('glow')} className="bp-glow" opacity=".8"/>{[0,72,144,216,288].map(a=><path key={a} transform={'rotate('+a+')'} d={petalD(2,.6,'round')} fill="#f4f8ff" stroke="#9ab4d8" strokeWidth=".18"/>)}<circle r=".5" fill="#ffe8a0"/></g>,{z:3,sway:.25});}});
 },
 ambient(k){if(k.stage===4)[[52,46,1],[80,40,3],[68,30,5],[90,56,7]].forEach(([x,y,d])=>mote(k,x,y,{color:'#e6f2ff',size:.55,dur:8,delay:d,dy:-16}));},
};

/* ───────── Fénix de otoño ─────────
   Árbol mítico: corteza con grietas de brasa que laten, hojas en forma de
   pluma y llama del oro al carmín, flores de pluma y chispas que ascienden. */
function feather(c,s,glow){
 return <g transform={'scale('+s+')'}>
  <path d="M0 0C-2.6-2.6-3.4-7-1.6-11.6-.4-13.4.6-13.6 1-12.4 2.6-9.6 3-5 0 0Z" fill={c[0]} stroke={c[2]} strokeWidth=".25"/>
  <path d="M0-1C-1.4-3.4-1.6-6.6-.6-9.6.6-7 .8-3.6 0-1Z" fill={c[1]} opacity=".9"/>
  <path d="M0 0C-.4-4-.4-8 .2-12" stroke={glow} strokeWidth=".3" fill="none" opacity=".8"/>
  {[-3,-5.4,-7.8].map(y=><path key={y} d={'M0 '+y+'l-1.8-1.4M0 '+y+'l1.6-1.6'} stroke={c[2]} strokeWidth=".18" opacity=".6"/>)}
 </g>;
}
const phoenix={
 tier:'singular',
 palette:{ink:'#2a1410',bark:'#5a3030',stem:'#6a3a2a',leaf:['#b8401e','#ea7a22','#ffd35a'],seed:'#ff9a3a',soil:['#1a1210','#3a2420','#5a3a30']},
 pot:{rx:19,bx:13,h:17,bulge:2.6,band:2,colors:['#0e0c10','#2a2630','#5a5464'],rim:'#3a3542',ink:'#000',top:'plain',
  decor:(ids,g)=><g fill="none" stroke="#f2c04a" strokeLinecap="round"><path d="M50 88l4 3-1 4 5 3 3 4" strokeWidth=".55"/><path d="M80 87l-3 4 2 3-4 4" strokeWidth=".5"/><path d="M58 91l3-1 2 2" strokeWidth=".35"/></g>},
 defs:ids=><>{lin(ids.u('ember'),[[0,'#ff3a1a'],[.5,'#ffb02a'],[1,'#fff2a0']])}<radialGradient id={ids.u('fire')}><stop stopColor="#fff2b0" stopOpacity=".9"/><stop offset=".4" stopColor="#ff9a3a" stopOpacity=".45"/><stop offset="1" stopColor="#ff3a1a" stopOpacity="0"/></radialGradient></>,
 backdrop:ids=><ellipse cx="66" cy="38" rx="40" ry="32" fill={ids.url('fire')} opacity=".35" className="bp-glow"/>,
 seed(k){seedMound(k,<g><circle cx="66" cy="83.6" r="3.6" fill="#ff9a3a" opacity=".25" className="bp-glow"/><path d="M66 81.4c1.6 1 1.8 2.6 1 3.4-.8.8-2.6.6-2.8-.6-.2-1.2.6-2 1.8-2.8Z" fill="#ff8a2a" stroke="#8a2a10" strokeWidth=".3"/><path d="M66 82.6c.6.6.6 1.4.2 1.8" stroke="#fff2a0" strokeWidth=".4" fill="none"/></g>);},
 grow(k){
  const s=k.stage;
  const pal=s===2?[['#c85a1e','#f2a03a','#7a2a10'],['#a8401a','#e8782a','#6a2010']]:[['#d8401e','#ff9a2a','#7a1a10'],['#ff7a1a','#ffd35a','#8a3010'],['#b82424','#ff6a3a','#5a1010']];
  const plume=(x,y,a,n,sc,z)=>{for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*26+(k.rand()-.5)*12;const c=pal[i%pal.length],fs=sc*(.8+k.rand()*.35);k.part(x,y,()=>feather(c,fs,'#fff2a0'),{z,a:aa+90,sway:1,grow:'leaf'});}};
  if(s===1){const st=k.limb([[66,85],[66.6,78],[65.6,71]],1.8,{kind:'wood',tip:.5,color:'#6a3a2a'});k.base(66,2);const t=st.tip();plume(t.x,t.y,-90,3,.5,2);return;}
  const H=s===2?.7:1;
  k.base(66,6);
  const tr=k.limb([[66,86],[61,76],[68,66],[63,56],[66,84-40*H]],8*H,{kind:'wood',tip:.45,flare:.7,barkStep:1.8,color:'#5a3030'});
  // Grietas de brasa.
  k.raw(<g key="cracks" className="bp-flicker"><path d={'M64 82l1.4-5-1 -4 2-5M66.6 '+r(84-20*H)+'l-1 4 1.4 3'} fill="none" stroke="#ffb02a" strokeWidth=".8" strokeLinecap="round"/><path d={'M64 82l1.4-5-1 -4 2-5'} fill="none" stroke="#fff2a0" strokeWidth=".3" strokeLinecap="round"/></g>,1.2);
  const t=tr.tip();
  // The trunk opens into a raised pair of wing limbs, with a crest and trailing fan.
  for(const side of [-1,1]){
   const shoulder=[t.x+side*7*H,t.y-2*H],elbow=[t.x+side*20*H,t.y-11*H],tip=[t.x+side*(s===4?35:29)*H,t.y-(s===4?24:19)*H+side*2.6];
   const wing=k.limb([[t.x,t.y+5],shoulder,elbow,tip],3.5*H,{kind:'wood',tip:.32,barkStep:2.1});
   for(let i=0;i<6;i++){
    const q=wing.at(.30+i*.13),angle=side>0?-23-i*7:-157+i*7;
    plume(q.x,q.y,angle,i<2?2:3,(.79+i*.073)*H,1.9+i*.04);
    if(s===4&&i<4)plume(q.x,q.y,side>0?68:112,2,(.54+i*.04)*H,1.7);
   }
  }
  const neck=k.limb([[t.x,t.y+4],[t.x+3*H,t.y-6*H],[t.x+1.5*H,t.y-18*H]],2.3*H,{kind:'wood',tip:.38,z:1.4});
  const crown=neck.tip();
  plume(crown.x-.5,crown.y+1,-118,s===4?4:2,.65*H,2.7);
  if(s>=3)k.part(crown.x,crown.y,ids=><g>
   <path d="M-2.8 5.4c.8-2.2-.3-3.7-1-6.1-.8-2.9 1.8-4.8 4.4-4.1 1.5.4 2.7 1.5 3.6 2.4l3.2 1.3-2.7 1.6-.2 1.6-1.5-1.2C.7 2.5 1.5 4.4-.3 6.8Z" fill={ids.url('ember')} stroke="#682619" strokeWidth=".5"/>
   <path d="M-.9-2.5q2.1-.2 3.1 .9" stroke="#fff0ae" strokeWidth=".45" fill="none"/>
   <circle cx="1.35" cy="-1.05" r=".55" fill="#412225"/>
  </g>,{z:3,sway:.35,s:s===4?1:.75});
  else plume(crown.x,crown.y,-78,2,.55*H,2.9);
  for(let i=0;i<(s===4?5:3);i++)plume(t.x-2,t.y+5,114+i*14,1,(1.16-i*.08)*H,1.55+i*.03);

 },
 ambient(k){if(k.stage===4)[[50,40,0],[62,30,1.6],[76,34,3.2],[86,44,4.8],[56,52,6.4],[70,22,2.4]].forEach(([x,y,d])=>mote(k,x,y,{color:d%2?'#ffd35a':'#ff8a2a',size:.6,dur:5.5,delay:d,dy:-26,dx:(d%3)-1}));},
};

export {grow as growBranches,leafTwig};
export default {olive,jacaranda,magnolia,'copper-maple':copperMaple,ginkgo,baobab,ceibo,willow,'moon-bonsai':moonBonsai,phoenix};
