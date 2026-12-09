import React from 'react';
import {lin,mix,petalD,polar,r,smooth,sphere,fall,mote,compound} from './helpers.jsx';

const seedMound=(k,draw)=>k.raw(<g key="seed"><ellipse cx="66" cy="84.9" rx="5" ry="1.1" fill="#21130b" opacity=".45"/>{draw}</g>,1);

/* ───────── Tulipán granate ─────────
   Bulbo, hojas acintadas glaucas y onduladas, escapo recto y copa de seis
   tépalos (tres externos, tres internos) con llama oscura y anteras negras. */
function tulipCup(ids,open,dark){
 const t=(a,dx,len,front,i)=><g key={i} transform={'translate('+dx+' 0) rotate('+a+')'}>
  <path d={petalD(len,.4,'tepal',{bend:(dx<0?-.06:.06)})} fill={ids.url(front?'tul-f':'tul-b')} stroke="#4f0b20" strokeWidth=".3"/>
  <path d={'M1 0Q'+r(len*.5)+' '+(dx<0?-.4:.4)+' '+r(len*.9)+' 0'} fill="none" stroke={front?'#ff8fa3':'#c23a58'} strokeWidth=".5" opacity=".55"/>
 </g>;
 const sp=open;
 return <g>
  {t(-90-14*sp,-1.4,11.5,0,0)}{t(-90+14*sp,1.4,11.5,0,1)}{t(-90,0,12.4,0,2)}
  {sp>.6&&<g>{[-2,0,2].map(x=><path key={x} d={'M'+x*.6+' -1L'+x+' -6'} stroke="#2a1a1a" strokeWidth=".35"/>)}{[-2,0,2].map(x=><ellipse key={'a'+x} cx={x} cy="-6.4" rx=".45" ry=".9" fill="#1f1414"/>)}</g>}
  {t(-90-24*sp,-2.2,10.6,1,3)}{t(-90+24*sp,2.2,10.6,1,4)}{t(-90-3,0,11,1,5)}
  {dark?null:<ellipse cx="-2.2" cy="-7.5" rx=".8" ry="2.4" fill="#fff" opacity=".22" transform="rotate(-10 -2.2 -7.5)"/>}
 </g>;
}
const tulip={
 tier:'selecta',
 palette:{ink:'#203a32',stem:'#6e9a6a',leaf:['#4d7f6e','#71a08a','#a6c7ad'],seed:'#c9a06a',soil:['#2a1a11','#553829','#7c5a3c']},
 pot:{rx:17,bx:12,h:19,bulge:2.6,band:1.6,colors:['#a39c8d','#efebdf','#fffdf5'],rim:'#f4f1e8',ink:'#6e6a60',top:'plain',
  decor:(ids,g)=><g fill="none" stroke="#2b4fa8" strokeLinecap="round"><path d={'M'+g.L+' 89.6q'+g.rx+' 3.4 '+(2*g.rx)+' 0'} strokeWidth=".8"/><path d={'M'+(g.L+1)+' 99q'+(g.rx-1)+' 2.6 '+(2*g.rx-2)+' 0'} strokeWidth=".5"/>{[55,60.5,66,71.5,77].map((x,i)=><path key={x} d={'M'+x+' 96.6c-1.2-1.4-1-3 0-3.6 1 .6 1.2 2.2 0 3.6Z'} fill="#2b4fa8" stroke="none" opacity={i%2?.6:.9}/>)}</g>},
 defs:ids=><>{lin(ids.u('tul-f'),[[0,'#5a0820'],[.45,'#b3173d'],[.85,'#e5395c'],[1,'#ff7590']])}{lin(ids.u('tul-b'),[[0,'#3d0616'],[.5,'#8a1232'],[1,'#c8284c']])}{lin(ids.u('tul-bud'),[[0,'#3f7c4e'],[.55,'#7a8a45'],[1,'#c8304e']])}</>,
 seed(k){seedMound(k,<g><path d="M66 79.5c-2.8 2-4.8 4-4.4 5.6.4 1.4 8.4 1.4 8.8 0 .4-1.6-1.6-3.6-4.4-5.6Z" fill="#c9a06a" stroke="#7a5432" strokeWidth=".35"/><path d="M66 79.5c-.8 1.8-1 3.6-.4 5.6m1.6-5c1 1.4 1.4 3 1.2 4.8" fill="none" stroke="#8d6440" strokeWidth=".3"/><path d="M66 79.6c.2-1 .6-1.6 1.2-1.8" stroke="#6b8a4e" strokeWidth=".6" fill="none"/></g>);},
 grow(k){
  const s=k.stage;
  k.base(66,4);
  const strap=(x,a,len,z,depth=0,w=.16)=>k.leaf(x,84.6,a,{len,width:w,shape:'strap',bend:(a+90)*.012,wave:.06,twist:.75,veins:false,z,depth,sway:.35});
  if(s===1){strap(65,-96,9,2,0,.13);strap(67,-82,7.5,2.1,0,.13);return;}
  strap(63,-128,s===2?20:24,1.2,.6,.15);strap(69,-52,s===2?21:25,2.2);strap(64,-102,s===2?24:27,1.4,.4);strap(68,-74,s===2?18:22,2.3,0,.18);
  if(s===2){k.limb([[66,84.5],[66.4,72],[66,62]],1.6,{z:1.8,tip:.7});k.part(66,62,ids=><path d="M0 1C-1.6-.6-1.8-4 0-6 1.8-4 1.6-.6 0 1Z" fill={ids.url('tul-bud')} stroke="#2e5a3a" strokeWidth=".3"/>,{z:3});return;}
  const stems=[[52,30,-6],[66,20,0],[80,32,7]];
  stems.forEach(([x,y,lean],i)=>{
   k.limb([[66+(i-1)*1.6,84.5],[66+(x-66)*.3,62],[x-lean*.2,y+12],[x,y]],1.7,{z:1.7,tip:.75,flare:.2});
   if(s===3)k.part(x,y,ids=><g transform={'rotate('+lean+')'}><path d="M0 1C-2.8-1-3.4-7.4 0-11.4 3.4-7.4 2.8-1 0 1Z" fill={ids.url('tul-bud')} stroke="#2e3a22" strokeWidth=".32"/><path d="M0-11.2C-.8-7-.6-3 0 .8" stroke="#ffffff" strokeWidth=".4" opacity=".35" fill="none"/></g>,{z:3,sway:.5});
   else k.part(x,y,ids=><g transform={'rotate('+lean+')'}>{tulipCup(ids,i===1?.9:.45,false)}</g>,{z:3+i*.01,sway:.45});
  });
 },
 ambient(k){if(k.stage===4)fall(k,82,26,ids=><path d={petalD(5,.4,'tepal')} transform="rotate(-70)" fill={ids.url('tul-f')} opacity=".9"/>,{dur:16,delay:3,dx:8,dy:44,rot:200});},
};

/* ───────── Iris cobalto ─────────
   Rizoma superficial, abanico de hojas ensiformes, espata verde y flor de
   tres estandartes erguidos y tres caídas onduladas con barba anaranjada. */
function irisFlower(ids,open){
 if(!open)return <g><path d="M0 2C-1.6-.4-2-5.8 0-9.4 2-5.8 1.6-.4 0 2Z" fill={ids.url('iris-s')} stroke="#1e2a6a" strokeWidth=".3"/><path d="M-1.2 2C-2.8-2-2.2-4.6-.6-6.2M1.4 2C2.6-1 2.4-3.2 1-4.6" fill="none" stroke="#5a8a58" strokeWidth="1.1" strokeLinecap="round"/></g>;
 const fallP=(a,i)=><g key={'f'+i} transform={'rotate('+a+')'}>
  <path d={petalD(10,.42,'obovate',{wave:.12,bend:.12})} fill={ids.url('iris-f')} stroke="#1d2568" strokeWidth=".3"/>
  <path d="M1 0Q4 .2 7 1" stroke="#fffbe8" strokeWidth="1.5" opacity=".85" strokeLinecap="round"/>
  <path d="M1.2 0Q3.6 .1 5.6.6" stroke="#ffb02e" strokeWidth=".9" strokeDasharray=".4 .25" strokeLinecap="round"/>
  {[-.8,-.3,.3,.8].map(y=><path key={y} d={'M2 '+y+'Q5 '+(y*2.4)+' 8 '+(y*3.4)} stroke="#2a2b80" strokeWidth=".2" opacity=".6" fill="none"/>)}
 </g>;
 const std=(a,i)=><path key={'s'+i} transform={'rotate('+a+')'} d={petalD(9,.42,'obovate',{wave:.1,bend:-.08})} fill={ids.url('iris-s')} stroke="#25307a" strokeWidth=".3"/>;
 return <g>
  {std(-112,0)}{std(-68,1)}
  {fallP(20,0)}{fallP(160,1)}
  {std(-90,2)}
  <path d="M-1.6-1.2C-3-3.4-1.4-5.4 0-4.8 1.4-5.4 3-3.4 1.6-1.2Z" fill="#9db4ff" stroke="#2b3a8a" strokeWidth=".25"/>
  {fallP(88,2)}
 </g>;
}
const iris={
 tier:'selecta',
 palette:{ink:'#1d3432',stem:'#5f8f74',leaf:['#3f6f63','#62927f','#9dc2a7'],seed:'#8a6a44',soil:['#232016','#4a4231','#706448']},
 pot:{rx:14.5,bx:13.5,h:21,bulge:0,band:0,cb:1.2,colors:['#262d3a','#4a5568','#8e9bb2'],rim:'#5a667c',ink:'#161b24',top:'pebble',pebble:'#9aa3b5',
  decor:(ids,g)=><g><path d={'M'+g.L+' 86c3 3 2 7 4 8s1-4 4-5 2 6 5 6 1-7 5-6 2 3 4 3 3-5 6-5 2 4 4 4 2-3 4-3V84H'+g.L+'Z'} fill="#3d63c9" opacity=".75"/><path d={'M'+(g.L+4)+' 100.5h'+(2*g.rx-8)} stroke="#a9b6d6" strokeWidth=".4" opacity=".5"/></g>},
 defs:ids=><>{lin(ids.u('iris-f'),[[0,'#1c2378'],[.5,'#3247c9'],[1,'#7a8cff']])}{lin(ids.u('iris-s'),[[0,'#2a3aa8'],[.6,'#5a74ee'],[1,'#b4c4ff']])}</>,
 seed(k){seedMound(k,<g><path d="M58 85c1-2.2 5-2.8 8-2.4 3.4.4 7 .4 8.4 1.8.6 1.4-2 2.2-6 2.2s-11 .4-10.4-1.6Z" fill="#9b7a4c" stroke="#5e4428" strokeWidth=".35"/><path d="M61 83.4v2.4m4-2.8v2.8m4-2.6v2.6" stroke="#5e4428" strokeWidth=".3"/><path d="M66 82.6c-.4-1.6 0-2.8.8-3.6.6 1.2.6 2.4-.2 3.6Z" fill="#6f9a70"/></g>);},
 grow(k){
  const s=k.stage;
  k.raw(<path key="rh" d="M57 85.2c2-1.8 7-2 10-1.6 3.4.4 6.4.4 8 1.6" fill="none" stroke="#8a6a44" strokeWidth="2.2" strokeLinecap="round"/>,.7);
  const sword=(x,a,len,z,depth=0)=>k.leaf(x,84.6,a,{len,width:.1,shape:'lance',bend:(a+90)*.003,twist:.5,veins:false,z,depth,sway:.25,rigid:true});
  const n=s===1?3:s===2?7:9;
  for(let i=0;i<n;i++){const f=i/(n-1)-.5;sword(66+f*7,-90+f*(s===1?40:52)+(k.rand()-.5)*5,(s===1?10:s===2?26:30)*(1-Math.abs(f)*.55),f<0?1.2:2.2,Math.abs(f)>.3?.5:0);}
  if(s<3)return;
  const flowers=s===3?[[56,22,-5],[76,30,6]]:[[54,20,-8],[73,13,4],[86,34,12]];
  flowers.forEach(([x,y,lean],i)=>{
   k.limb([[66+(i-1)*2,84.5],[66+(x-66)*.35,58],[x,y+6],[x,y]],1.6,{z:1.8,tip:.75});
   k.leaf(x-.4,y+9,-100,{len:6,width:.16,shape:'lance',twist:.5,veins:false,z:2.4});
   k.part(x,y,ids=><g transform={'rotate('+lean+') scale('+(s===4?1.05:1)+')'}>{irisFlower(ids,s===4)}</g>,{z:3+i*.01,sway:.4});
  });
 },
};

/* ───────── Aloe de coral ─────────
   Roseta de hojas carnosas y acanaladas con dientes blancos y motas; varas
   florales con racimo cónico de flores tubulares colgantes en coral. */
const aloe={
 tier:'selecta',
 palette:{ink:'#1f3a33',stem:'#7f8f6a',leaf:['#4d7f6c','#79a58c','#a9c7a6'],seed:'#2a2620',soil:['#4a3d2c','#8a7454','#c2ab82']},
 pot:{rx:18,bx:15,h:12,bulge:1,band:0,cb:1.6,colors:['#8c8478','#cfc7b7','#ece5d6'],rim:'#ddd5c4',ink:'#6b6457',top:'sand',pebble:'#d9cdb4',
  decor:(ids,g)=><g opacity=".5">{Array.from({length:40},(_,i)=><circle key={i} cx={g.L+1+((i*29)%(2*g.rx-2))} cy={86+((i*17)%10)} r=".25" fill="#6b6457"/>)}<path d={'M'+g.L+' 91h'+(2*g.rx)} stroke="#e7774f" strokeWidth=".9"/></g>},
 defs:ids=>lin(ids.u('aloe-f'),[[0,'#c84a2c'],[.6,'#ff7a4a'],[1,'#ffd36b']]),
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const n=s===1?6:s===2?12:15,L=s===1?10:s===2?24:28;
  const leaves=[];
  for(let i=0;i<n;i++){const f=i/(n-1)-.5;leaves.push([f,-90+f*(s===1?120:150)+(k.rand()-.5)*10,L*(1-Math.abs(f)*.45)*(.9+k.rand()*.2)]);}
  leaves.sort((a,b)=>Math.abs(b[0])-Math.abs(a[0])).forEach(([f,a,len],i)=>k.leaf(66+f*5,84.4,a,{len,width:.2,shape:'lance',bend:f*.22,serr:.05,teeth:16,twist:.5,veins:false,colors:['#3d6e5e','#5f9480','#9cc3a2'],z:Math.abs(f)>.32?1.2:2.2-Math.abs(f),depth:Math.abs(f)>.32?.6:0,spots:Math.round(len/2.6),edge:'#c86448',rib:'#c9ddb8',rigid:true,sway:.15}));
  if(s<3)return;
  const spikes=s===3?[[60,26,-6]]:[[58,18,-8],[77,28,8]];
  spikes.forEach(([x,y,lean],j)=>{
   k.limb([[66+(j?1.5:-1.5),84],[66+(x-66)*.3,60],[x,y]],1.5,{z:1.7,tip:.6,color:'#8f8a6a'});
   k.part(x,y,ids=>{
    const fl=[];const N=s===3?10:15;
    for(let i=0;i<N;i++){
     const yy=i*1.45,side=i%2?1:-1,open=s===4&&i>N*.45,droop=open?side*(56+i*1.2):side*14;
     fl.push(<g key={i} transform={'translate('+(side*.5)+' '+r(yy)+') rotate('+r(droop+90)+')'}>
      <path d={'M0-.7C'+(open?5:3)+'-.9 '+(open?6.2:3.6)+'-.4 '+(open?6.6:3.8)+' 0 '+(open?6.2:3.6)+' .4 '+(open?5:3)+' .9 0 .7Z'} fill={open?ids.url('aloe-f'):i<4?'#b4c47a':'#e88a5a'} stroke="#8a3a22" strokeWidth=".2"/>
      {open&&<path d="M6.4 0h1" stroke="#ffe08a" strokeWidth=".35"/>}
     </g>);
    }
    return <g transform={'rotate('+lean+')'}>{fl}</g>;
   },{z:3+j*.01,sway:.35,a:0});
  });
 },
 ambient(k){if(k.stage===4)mote(k,58,30,{color:'#ffd9a0',size:.45,dur:8,delay:1});},
};

/* ───────── Planta de jade ─────────
   Tronco carnoso que se ramifica como un árbol enano; hojas opuestas,
   gruesas y brillantes con borde rojizo; ramilletes de estrellas rosadas. */
const jade={
 tier:'selecta',
 palette:{ink:'#1d3a2c',stem:'#7a8c5c',bark:'#8d8a66',leaf:['#2f7f4a','#4fa85e','#93d06c'],seed:'#4ea060',soil:['#3a2a1c','#6a4c34','#94704c']},
 pot:{rx:18,bx:14,h:11,bulge:1.6,band:0,cb:1.4,colors:['#6f9488','#a9cbbd','#def0e6'],rim:'#c2ddd1',ink:'#4a6a60',top:'pebble',pebble:'#e8e1cf',
  decor:(ids,g)=><g><path d={'M'+g.L+' 89.4q'+g.rx+' 2.6 '+(2*g.rx)+' 0'} fill="none" stroke="#e8f6ef" strokeWidth=".5" opacity=".8"/><path d={'M'+(g.L+3)+' 93q'+(g.rx-3)+' 3 '+(2*g.rx-6)+' 0'} fill="none" stroke="#4a6a60" strokeWidth=".3" opacity=".5"/></g>},
 seed(k){seedMound(k,<g><path d="M62 84.6c1-2.6 4-3.6 7-2.6 1.6.6 1.2 2.6-.8 3.2-2 .6-6.6 1-6.2-.6Z" fill="#4ea060" stroke="#2a5a38" strokeWidth=".35"/><path d="M63 84.2q3-1.4 6-1.8" stroke="#b8443a" strokeWidth=".35" fill="none"/><path d="M62.4 85l-.8 1.2m1.6-.8-.2 1.2" stroke="#d8c4a0" strokeWidth=".3"/></g>);},
 grow(k){
  const s=k.stage;
  const pad=(x,y,a,sz,z=2)=>{
   for(const d of [-1,1])k.leaf(x,y,a+d*(40+k.rand()*14),{len:7*sz,width:.5,shape:'spoon',twist:.9,veins:false,half:false,edge:'#8a4a34',rib:'#bfe0a0',gloss:true,z,rigid:true,sway:.25});
   k.leaf(x,y,a+(k.rand()-.5)*10,{len:5.6*sz,width:.5,shape:'spoon',twist:1,veins:false,half:false,edge:'#8a4a34',z:z+.01,rigid:true,sway:.2});
  };
  if(s===1){const st=k.limb([[66,85],[66.6,79],[66,74]],2.4,{kind:'wood',tip:.6,flare:.2});k.base(66,2.4);pad(66,74,-90,.9);pad(66.4,79,-90,.7,1.5);return;}
  const H=s===2?.7:1;
  const trunk=k.limb([[66,85.5],[64.2,76],[66.8,84-26*H]],8*H+1,{kind:'wood',tip:.55,flare:.55,barkStep:2});
  k.base(66,6);
  const fork=trunk.tip(),low=trunk.at(.55);
  const arms=s===2?[[fork,-138,14],[fork,-48,15],[fork,-92,10]]:[[fork,-162,24],[fork,-128,20],[fork,-96,15],[fork,-58,20],[fork,-18,24]];
  arms.forEach(([o,a,L],i)=>{
   const e=polar(o.x,o.y,a,L*H),m=polar(o.x,o.y,a+(a<-90?16:-16),L*H*.5);
   const arm=k.limb([[o.x,o.y+1.5],m,e],4.2*H+.6,{kind:'wood',tip:.5,flare:.5,z:1+i*.01});
   const tip=arm.tip();
   pad(tip.x,tip.y,tip.a,1.05);
   const mid=arm.at(.6);pad(mid.x,mid.y,mid.a-(a<-90?55:-55),.8,1.6);
   if(s>=3&&(i===0||i===4)){const q=arm.at(.45);const sub=k.limb([[q.x,q.y],polar(q.x,q.y,-90+(a+90)*.4,6),polar(q.x,q.y,-90+(a+90)*.5,11)],2.2,{kind:'wood',tip:.5,z:1.05});const st=sub.tip();pad(st.x,st.y,st.a,.9);}
   if(s>=3&&i!==2){
    const c=polar(tip.x,tip.y,-90+(a+90)*.3,5);
    k.limb([[tip.x,tip.y],c],.8,{z:2.4,tip:.6,color:'#9a8a5a'});
    k.part(c[0],c[1],()=> <g>{[[-1.6,0],[1.4,-.6],[0,-1.8],[.2,1],[-2.4,-1.6],[2.4,.8],[-.8,-3],[1.6,-2.8]].map(([x,y],j)=><g key={j} transform={'translate('+x+' '+y+') scale('+(s===3?.5:.85)+')'}>{s===3?<circle r="1.1" fill="#f2c5c8" stroke="#b06a76" strokeWidth=".3"/>:<><path d="M0-2.2L.6-.6 2.2-.4.9.6 1.3 2.2 0 1.2-1.3 2.2-.9.6-2.2-.4-.6-.6Z" fill="#fff0f2" stroke="#d28a98" strokeWidth=".22"/><circle r=".45" fill="#e9a0b4"/></>}</g>)}</g>,{z:3,sway:.3});
   }
  });
 },
};

/* ───────── Dalia carmesí ─────────
   Tubérculos, tallos huecos, hojas pinnadas teñidas de burdeos y capítulos
   decorativos de pétalos acucharados en anillos concéntricos. */
function dahliaHead(ids,tilt=1){
 const rings=[[16,9.6,0],[14,8.2,10],[13,6.6,4],[11,5,14],[9,3.6,6],[7,2.4,18]];
 return <g transform={'scale(1 '+tilt+')'}>
  {rings.map(([n,len,off],ri)=>Array.from({length:n},(_,i)=>{
   const a=i*360/n+off;
   return <g key={ri+'-'+i} transform={'rotate('+a+')'}>
    <path d={petalD(len,.3,'spoon')} fill={ids.url('dahl-'+Math.min(ri,3))} stroke="#5a0a20" strokeWidth=".22"/>
    <path d={'M'+r(len*.2)+' 0L'+r(len*.86)+' 0'} stroke="#ff9aa8" strokeWidth=".28" opacity=".55"/>
   </g>;
  }))}
  <circle r="1.5" fill="#6d0a24"/><circle r=".8" cx="-.4" cy="-.3" fill="#a5163c"/>
 </g>;
}
const dahlia={
 tier:'reserva',
 palette:{ink:'#1f2c24',stem:'#5c6f3c',leaf:['#23452c','#3e6c3a','#6f9a4c'],seed:'#8a5a36',soil:['#24170f','#4a3020','#6e4c32']},
 pot:{rx:18,bx:14,h:17,bulge:1.4,band:0,colors:['#141618','#34383c','#6a6f74'],rim:'#45494e',ink:'#0b0c0d',top:'bark',
  decor:(ids,g)=><g><path d={'M'+g.L+' 90.5q'+g.rx+' 3.6 '+(2*g.rx)+' 0'} fill="none" stroke="#d6a94a" strokeWidth=".9"/><path d={'M'+g.L+' 92.3q'+g.rx+' 3.6 '+(2*g.rx)+' 0'} fill="none" stroke="#d6a94a" strokeWidth=".35"/></g>},
 defs:ids=><>{['#e6405e','#d02a4c','#b51a3e','#8c0f2e'].map((c,i)=><React.Fragment key={i}>{lin(ids.u('dahl-'+i),[[0,mix(c,'#3a0412',.5)],[.6,c],[1,mix(c,'#ffd0d8',.35)]])}</React.Fragment>)}{sphere(ids.u('dahl-bud'),'#5f8a4a')}</>,
 seed(k){seedMound(k,<g>{[[60,84,-20],[64,83.6,-5],[68,83.8,12],[71.6,84.4,28]].map(([x,y,a],i)=><ellipse key={i} cx={x} cy={y} rx="3" ry="1.3" transform={'rotate('+a+' '+x+' '+y+')'} fill="#9a6a42" stroke="#5e3e24" strokeWidth=".3"/>)}<path d="M65.5 82.6q.4-2 1.6-2.8" stroke="#8a3a4a" strokeWidth=".7" fill="none"/></g>);},
 grow(k){
  const s=k.stage;
  k.base(66,4);
  const leafSet={len:6,width:.4,shape:'ovate',serr:.12,teeth:8,colors:['#2b3f2a','#3e6c3a','#6f8a44']};
  if(s===1){const st=k.limb([[66,85],[65.6,78],[66.4,72]],1.8,{tip:.6,color:'#6a4a3a'});const t=st.tip();compound(k,t.x,t.y,-150,{len:6,pairs:1,leaflet:{...leafSet,len:3.6},w:.5});compound(k,t.x,t.y,-30,{len:6,pairs:1,leaflet:{...leafSet,len:3.6},w:.5});return;}
  const stems=s===2?[[-104,34],[-76,30]]:[[-112,48],[-86,56],[-64,44]];
  const tops=[];
  stems.forEach(([a,L],i)=>{
   const st=k.limb([[66+(i-1)*2,85],polar(66,84,a+(a<-90?8:-8),L*.5),polar(66,84,a,L)],3,{tip:.4,z:1+i*.01,color:'#5e6a38'});
   [.3,.55].forEach((t,j)=>{const p=st.at(t);for(const d of [-1,1])compound(k,p.x,p.y,p.a+d*70,{len:11,pairs:2,leaflet:leafSet,w:.6,z:(j+i)%2?1.1:2,depth:(j+i)%2?.7:0});});
   tops.push(st.tip());
  });
  tops.forEach((t,i)=>{
   if(s===2){compound(k,t.x,t.y,t.a,{len:7,pairs:1,leaflet:leafSet,w:.5});return;}
   if(s===3)k.part(t.x,t.y,ids=><g><circle r="3.6" fill={ids.url('dahl-bud')} stroke="#2a4a28" strokeWidth=".3"/>{[0,72,144,216,288].map(a=><path key={a} transform={'rotate('+a+')'} d="M0 3.4C-1.6 2-1.4-.4 0-1 1.4-.4 1.6 2 0 3.4Z" fill="#4a7a3e" stroke="#2a4a28" strokeWidth=".2"/>)}{i===1&&<path d="M-1.6-3C-.6-4.6.6-4.6 1.6-3 .6-2.4-.6-2.4-1.6-3Z" fill="#c4203f"/>}</g>,{z:3,sway:.4});
   else k.part(t.x,t.y,ids=>dahliaHead(ids,i===2?.72:i===0?.86:1),{z:3+i*.01,sway:.35,s:i===1?1.12:.95,a:i===0?-14:i===2?16:0});
  });
 },
};

/* ───────── Buganvilla ─────────
   Enredadera leñosa con espinas, guiada sobre un aro de hierro. Hojas
   acorazonadas y brácteas papiráceas magenta en tríos con florecillas blancas. */
function bractTrio(ids,s=1,open=1){
 return <g transform={'scale('+s+')'}>
  {[-60,60,180].map((a,i)=><g key={a} transform={'rotate('+(a-90)+') scale('+(.5+.5*open)+')'}>
   <path d={petalD(5.4,.5,'cordate')} fill={ids.url('boug')} stroke="#7a1052" strokeWidth=".25" opacity=".95"/>
   <path d="M.6 0L4.6 0M2 0l1.4-1.2M2 0l1.4 1.2M3.4 0l.8-.8M3.4 0l.8.8" stroke="#ffb6e0" strokeWidth=".2" opacity=".7"/>
  </g>)}
  {open>.5&&[0,120,240].map(a=><g key={a} transform={'rotate('+a+')'}><path d="M0 0v-1.8" stroke="#f6f0d8" strokeWidth=".5"/><circle cy="-2" r=".42" fill="#fffbe8"/></g>)}
 </g>;
}
const bougainvillea={
 tier:'reserva',
 palette:{ink:'#2a2a24',stem:'#7a6a44',bark:'#8a6e4a',leaf:['#2f6a38','#4e8f44','#86bb5a'],seed:'#a88456',soil:['#2b1b12','#55382a','#7c5a3c']},
 pot:{rx:17,bx:13,h:16,bulge:2,band:2,colors:['#b9b5aa','#f4f1ea','#ffffff'],rim:'#f8f6f0',ink:'#7a776e',top:'plain',
  decor:(ids,g)=><g><path d={'M'+g.L+' 90h'+(2*g.rx)+'v2.8h-'+(2*g.rx)+'Z'} fill="#2d6fb8"/>{[54,60,66,72,78].map(x=><path key={x} d={'M'+x+' 96l2 2-2 2-2-2Z'} fill="#2d6fb8" opacity=".85"/>)}</g>},
 defs:ids=><radialGradient id={ids.u('boug')} cx=".2" cy=".5" r=".9"><stop stopColor="#ffd0ee"/><stop offset=".35" stopColor="#f04aa8"/><stop offset="1" stopColor="#a8166e"/></radialGradient>,
 grow(k){
  const s=k.stage;
  k.base(66,3);
  if(s>=2){
   // Aro de hierro con anclas en el sustrato.
   k.raw(<g key="hoop"><path d="M50 85C48 60 52 30 66 28S84 60 82 85" fill="none" stroke="#2f2f33" strokeWidth="1.1"/><path d="M50 85C48 60 52 30 66 28S84 60 82 85" fill="none" stroke="#8a8a94" strokeWidth=".35" transform="translate(-.3 -.3)"/></g>,.5);
  }
  if(s===1){const st=k.limb([[66,85],[66.6,77],[65.4,70]],2.2,{kind:'wood',tip:.5});const t=st.tip();k.leaf(t.x,t.y,-130,{len:5,width:.5,shape:'cordate'});k.leaf(t.x,t.y,-50,{len:5.4,width:.5,shape:'cordate'});k.leaf(66.4,77,-10,{len:4,width:.5,shape:'cordate'});return;}
  const main=k.limb([[66,85.5],[64,74],[56,60],[54,44],[60,32],[66,28],[74,31],[80,42]].slice(0,s===2?5:8),4.2,{kind:'wood',tip:.3,taper:.8,barkStep:2.4});
  const second=k.limb([[67,85],[72,72],[78,58],[80,44]].slice(0,s===2?3:4),3,{kind:'wood',tip:.3,z:1.1});
  const nodes=[];
  for(const [limb,n] of [[main,s===2?6:12],[second,s===2?3:6]]){
   for(let i=1;i<=n;i++){
    const t=i/(n+.5),p=limb.at(t),side=i%2?1:-1;
    const tw=k.limb([[p.x,p.y],polar(p.x,p.y,p.a+side*60,4),polar(p.x,p.y,p.a+side*75,8)],1.1,{kind:'wood',tip:.4,z:1.3});
    const e=tw.tip();
    k.leaf(e.x,e.y,e.a+(k.rand()-.5)*30,{len:5.4,width:.5,shape:'cordate',twist:.7,z:i%3?2:1.2,depth:i%3?0:.7});
    const q=tw.at(.5);k.leaf(q.x,q.y,q.a-side*55,{len:4.4,width:.5,shape:'cordate',twist:.7,z:2});
    k.raw(<path key={'th'+i+n} d={'M'+r(p.x)+' '+r(p.y)+'l'+r(-side*1.4)+' -.9'} stroke="#5a4530" strokeWidth=".4" strokeLinecap="round"/>,1.4);
    nodes.push(e);
   }
  }
  if(s>=3){
   nodes.forEach((e,i)=>{
    if(s===3&&i%3)return;
    const sc=s===3?.5:.68+((i*7)%5)*.06,rot=(i*47)%360;
    k.part(e.x+((i%3)-1)*1.5,e.y-1.5,ids=><g transform={'rotate('+rot+')'}>{bractTrio(ids,sc,s===3?.4:1)}</g>,{z:3+i*.001,sway:.5});
    if(s===4){k.part(e.x+3,e.y+1.5,ids=><g transform={'rotate('+(rot+40)+')'}>{bractTrio(ids,.55,1)}</g>,{z:3.1,sway:.5});if(i%2)k.part(e.x-2.6,e.y+2.6,ids=><g transform={'rotate('+(rot+150)+')'}>{bractTrio(ids,.5,.8)}</g>,{z:2.9,sway:.5});}
   });
  }
 },
 ambient(k){if(k.stage===4){fall(k,58,38,ids=><path d={petalD(4,.5,'cordate')} fill={ids.url('boug')}/>,{dur:12,delay:2,dx:-12,dy:46,rot:220});fall(k,80,36,ids=><path d={petalD(3.6,.5,'cordate')} fill={ids.url('boug')}/>,{dur:15,delay:8,dx:9,dy:50,rot:-180});}},
};

/* ───────── Camelia de porcelana ─────────
   Arbusto de hojas coriáceas muy brillantes y flores dobles formales de
   pétalos redondos en espiral, blancas con rubor rosado en el borde. */
function camelliaFlower(ids,s=1){
 const rings=[[8,6.4,0],[7,5.2,22],[6,4,8],[5,2.9,30],[4,1.9,12]];
 return <g transform={'scale('+s+')'}>
  {rings.map(([n,len,off],ri)=>Array.from({length:n},(_,i)=><path key={ri+'-'+i} transform={'rotate('+(i*360/n+off)+')'} d={petalD(len,.5,'round')} fill={ids.url('cam')} stroke={ri<2?'#c06a86':'#d88aa2'} strokeWidth=".3"/>))}
  <circle r=".9" fill="#f6d9e0"/>
 </g>;
}
const camellia={
 tier:'reserva',
 palette:{ink:'#16302a',stem:'#5c5a3a',bark:'#7a6650',leaf:['#123f2e','#1f5a3e','#3f8058'],seed:'#6a4428',soil:['#24170f','#4a3020','#6e4c32']},
 pot:{rx:18,bx:13.5,h:17,bulge:2.4,band:0,colors:['#9aa6b8','#eef2f8','#ffffff'],rim:'#f6f8fc',ink:'#5a6478',top:'moss',
  decor:(ids,g)=><g strokeLinecap="round"><path d={'M'+g.L+' 88.6q'+g.rx+' 3 '+(2*g.rx)+' 0'} fill="none" stroke="#2440a0" strokeWidth=".9"/><path d="M52 99c5-1 9-4 12-8m-5 4.6c2 .2 3.6-.6 4.6-2M60 93.4l-1.4-1.8" fill="none" stroke="#2440a0" strokeWidth=".55"/>{[[64.4,90.6],[58.4,91.4],[62.8,96.6],[55.6,97.8]].map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}>{[0,72,144,216,288].map(a=><circle key={a} cx={r(Math.cos(a*Math.PI/180)*.8)} cy={r(Math.sin(a*Math.PI/180)*.8)} r=".55" fill="#2440a0" opacity=".85"/>)}<circle r=".35" fill="#fff"/></g>)}<path d="M70 99.5q6 1.5 11-1" fill="none" stroke="#2440a0" strokeWidth=".4" opacity=".6"/></g>},
 defs:ids=><radialGradient id={ids.u('cam')} cx="0" cy=".5" r="1"><stop stopColor="#ffffff"/><stop offset=".55" stopColor="#fff2f4"/><stop offset="1" stopColor="#f39ab0"/></radialGradient>,
 grow(k){
  const s=k.stage;
  k.base(66,3.5);
  const leaf=(x,y,a,sz=1,z=2,d=0)=>k.leaf(x,y,a,{len:7.2*sz,width:.36,shape:'ovate',serr:.04,teeth:12,bend:(k.rand()-.5)*.2,twist:.6+k.rand()*.35,gloss:true,z,depth:d,colors:['#123f2e','#1f5a3e','#3f8058']});
  if(s===1){const st=k.limb([[66,85],[66.5,78],[65.8,71]],1.8,{kind:'wood',tip:.5});const t=st.tip();leaf(t.x,t.y,-120,.7);leaf(t.x,t.y,-60,.75);leaf(66.3,78,-15,.6);return;}
  const H=s===2?.7:1;
  const trunk=k.limb([[66,85.5],[65,74],[66.5,84-30*H]],5*H,{kind:'wood',tip:.55,flare:.5});
  const tops=[];
  const arms=s===2?[[-140,.5,18],[-50,.6,18],[-95,1,12]]:[[-150,.4,24],[-120,.75,22],[-62,.55,24],[-28,.35,22],[-92,1,16]];
  arms.forEach(([a,t,L],i)=>{
   const p=trunk.at(t),e=polar(p.x,p.y,a,L*H);
   const arm=k.limb([[p.x,p.y],polar(p.x,p.y,a+(a<-90?14:-14),L*H*.5),e],2.6*H+.6,{kind:'wood',tip:.4,z:1+i*.01});
   for(let j=0;j<5;j++){const q=arm.at(.3+j*.16);leaf(q.x,q.y,q.a+(j%2?52:-52)+(k.rand()-.5)*16,.9+k.rand()*.25,(i+j)%3?2:1.1,(i+j)%3?0:.7);}
   const e2=arm.tip();leaf(e2.x,e2.y,e2.a,1);tops.push(e2);
   if(i%2===0){const m=arm.at(.55);tops.push({x:m.x+(a<-90?-2:2),y:m.y-3});}
  });
  if(s>=3)tops.slice(0,s===3?6:8).forEach((t,i)=>{
   if(s===3||i%3===2)k.part(t.x,t.y,()=><g><circle r="2.2" fill="#3f7a4e" stroke="#1d4a2e" strokeWidth=".3"/><path d="M-1.4-1C-.6-2.6.8-2.6 1.4-1 .6-.4-.6-.4-1.4-1Z" fill="#f2a6ba"/></g>,{z:3,sway:.3});
   else k.part(t.x,t.y,ids=>camelliaFlower(ids,i%2?.92:1.08),{z:3+i*.01,sway:.25});
  });
 },
 ambient(k){if(k.stage===4)fall(k,52,40,ids=><path d={petalD(4,.5,'round')} fill={ids.url('cam')} stroke="#e3aab8" strokeWidth=".2"/>,{dur:17,delay:6,dx:-6,dy:44,rot:160});},
};

/* ───────── Hortensia celeste ─────────
   Arbusto de hojas grandes, opuestas y aserradas; inflorescencias en bola de
   flores estériles de cuatro sépalos que pasan del lima al celeste y violeta. */
function mophead(ids,R,stage,seed){
 const fl=[];
 for(let i=0;i<46;i++){
  const a=i*2.39996+seed,d=R*Math.sqrt((i+.5)/46),x=Math.cos(a)*d,y=Math.sin(a)*d*.86;
  const depth=(y+R)/(2*R);
  fl.push([x,y,depth,i]);
 }
 fl.sort((a,b)=>a[1]-b[1]);
 return <g>
  <ellipse rx={R*1.02} ry={R*.92} fill={stage===4?'#3b4f9a':'#6c8a3a'} opacity=".55"/>
  {fl.map(([x,y,d,i])=>{
   const c=stage===4?(i%5===0?'hyd-v':i%3===0?'hyd-l':'hyd-b'):'hyd-g',sz=(stage===4?1:.62)*(.85+((i*7)%5)*.06);
   return <g key={i} transform={'translate('+r(x)+' '+r(y)+') rotate('+((i*37)%90)+') scale('+r(sz)+')'}>
    {[0,90,180,270].map(a=><path key={a} transform={'rotate('+a+')'} d={petalD(2.6,.55,'round')} fill={ids.url(c)} stroke="#2a3a7a" strokeWidth=".14" opacity={.85+d*.15}/>)}
    <circle r=".38" fill={stage===4?'#f2f0ff':'#e9f2b0'}/>
   </g>;
  })}
 </g>;
}
const hydrangea={
 tier:'coleccion',
 palette:{ink:'#1d3330',stem:'#6a7a4a',bark:'#7a6a50',leaf:['#2a5e3a','#438a4c','#86b866'],seed:'#8a7a5a',soil:['#22170f','#4a3324','#6d4e36']},
 pot:{rx:18.5,bx:16.5,h:16,bulge:0,band:0,cb:1.2,colors:['#2e6a5e','#5ea592','#a6dccb'],rim:'#6fb8a2',ink:'#1f4a42',top:'moss',
  decor:(ids,g)=><g>{[87.5,97].map(y=><g key={y}><path d={'M'+g.L+' '+y+'h'+(2*g.rx)} stroke="#a0643a" strokeWidth="1.5"/><path d={'M'+g.L+' '+(y-.4)+'h'+(2*g.rx)} stroke="#e3a46e" strokeWidth=".35"/>{[52,60,68,76].map(x=><circle key={x} cx={x+2} cy={y} r=".45" fill="#f4c590"/>)}</g>)}</g>},
 defs:ids=><>{lin(ids.u('hyd-b'),[[0,'#6fa4ff'],[1,'#b9d8ff']])}{lin(ids.u('hyd-l'),[[0,'#8fc4ff'],[1,'#e2f0ff']])}{lin(ids.u('hyd-v'),[[0,'#7b6fe0'],[1,'#c4b8ff']])}{lin(ids.u('hyd-g'),[[0,'#9ec26a'],[1,'#dcecaa']])}</>,
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const leaf=(x,y,a,sz=1,z=2,d=0)=>k.leaf(x,y,a,{len:9.5*sz,width:.42,shape:'ovate',serr:.1,teeth:12,bend:.14,twist:.55+k.rand()*.3,z,depth:d,stalk:.06});
  if(s===1){const st=k.limb([[66,85],[66,77],[66.4,71]],2,{kind:'wood',tip:.5});const t=st.tip();leaf(t.x,t.y,-140,.6);leaf(t.x,t.y,-40,.6);leaf(66,77,-170,.5,1.5);leaf(66,77,-10,.5,1.5);return;}
  const stems=s===2?[[-118,30],[-90,34],[-62,30]]:[[-130,40],[-104,46],[-80,48],[-54,40]];
  const tops=[];
  stems.forEach(([a,L],i)=>{
   const st=k.limb([[66+(i-1.5)*2,85],polar(66,84,a+(a<-90?10:-10),L*.5),polar(66,84,a,L)],3.2,{kind:'wood',tip:.45,z:1+i*.01});
   [.35,.62,.85].forEach((t,j)=>{const p=st.at(t);for(const d of [-1,1])leaf(p.x,p.y,p.a+d*(62+k.rand()*14),1-t*.25,(i+j)%2?1.1:2,(i+j)%2?.7:0);});
   tops.push(st.tip());
  });
  if(s>=3)tops.forEach((t,i)=>k.part(t.x,t.y-(s===4?6:3),ids=>mophead(ids,s===4?(i===1||i===2?9.5:8.2):5,s,i),{z:3+i*.01,sway:.2}));
 },
};

export default {tulip,iris,aloe,jade,dahlia,bougainvillea,camellia,hydrangea};
