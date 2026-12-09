import React from 'react';
import {compound,lin,mix,petalD,polar,r,smooth,sphere,starFlower,blade,fall,mote} from './helpers.jsx';

/* ───────── Tomatera ─────────
   Tallo simpodial en zigzag, velloso, sobre un tutor de caña con rafia.
   Hojas compuestas con foliolos dentados; racimos de flores estrelladas
   reflejas; frutos que maduran del verde al rojo con brillo especular. */
function tomatoFruit(c,ids,s=1,rot=0){
 return <g transform={'rotate('+rot+') scale('+s+')'}>
  <path d="M0-3.9C3.7-4.3 5.3-1.6 5-.2 4.8 3 2.6 4.6 0 4.6-2.8 4.6-5 3-5.1-.2-5.1-2.1-3.5-4.3 0-3.9Z" fill={ids.url('tom-'+c)} stroke={mix(c==='r'?'#c0322b':c==='o'?'#e0812a':'#7aa13a','#2a0d08',.4)} strokeWidth=".32"/>
  <path d="M-1.2-3.6Q-2.6 .2-1.1 4.2M1.6-3.6Q2.9 .4 1.4 4.3" fill="none" stroke="#000" strokeWidth=".28" opacity=".12"/>
  <ellipse cx="-2.1" cy="-1.6" rx="1.3" ry=".75" fill="#fff" opacity=".62" transform="rotate(-30 -2.1 -1.6)"/>
  <circle cx="-.6" cy="-2.6" r=".35" fill="#fff" opacity=".7"/>
  <path d="M0-4.2l-2.8-.9 1.9 1.5-2.2 1.6 2.9-.8.3 2.4 1-2.3 2.6.9-1.8-1.6 2.3-.9-2.8.1Z" fill="#3f7a35" stroke="#24502a" strokeWidth=".2"/>
 </g>;
}
const tomato={
 tier:null,
 palette:{ink:'#1f3b29',stem:'#5c8f3b',bark:'#7b6a45',leaf:['#2f6b34','#4f9440','#8cc05a'],seed:'#e3c58a',soil:['#2b1b12','#55382a','#7a5638']},
 pot:{rx:18,bx:13,h:16,bulge:1.2,band:3,colors:['#8e3f22','#c96b3c','#f2a272'],rim:'#d88456',ink:'#5d2a19',top:'plain',
  decor:(ids,g)=><g opacity=".35"><path d={'M'+(g.L+3)+' 96q'+(g.rx-3)+' 4 '+(2*g.rx-6)+' 0'} fill="none" stroke="#fff1d6" strokeWidth=".5"/><path d="M50 92.5c1 1.8 3 1.8 4 0m24 0c1 1.8 3 1.8 4 0" fill="none" stroke="#5d2a19" strokeWidth=".45"/></g>},
 defs:ids=><>{sphere(ids.u('tom-r'),'#e2392c')}{sphere(ids.u('tom-o'),'#f08a2c')}{sphere(ids.u('tom-g'),'#8fbb45',{k:.4})}</>,
 seed(k){
  k.raw(<g key="seed"><ellipse cx="66" cy="84.7" rx="4" ry="1" fill="#24150d" opacity=".5"/>{[[63.5,84.2,20],[67,84.6,-15],[69.4,84,40]].map(([x,y,a],i)=><ellipse key={i} cx={x} cy={y} rx="1.3" ry=".95" transform={'rotate('+a+' '+x+' '+y+')'} fill="#e8cc8e" stroke="#8b6a3a" strokeWidth=".25"/>)}</g>,1);
 },
 grow(k){
  const s=k.stage;
  if(s===1){
   const st=k.limb([[66,84.5],[65.2,79],[66.4,73.5],[66,69]],1.5,{hairs:true,tip:.5});
   k.base(66,1.6);
   const t=st.tip();
   k.leaf(t.x,t.y,-158,{len:7.5,width:.2,shape:'lance',bend:-.1,veins:false,z:2});
   k.leaf(t.x,t.y,-24,{len:8,width:.2,shape:'lance',bend:.1,veins:false,z:2});
   compound(k,t.x,t.y-.4,-88,{len:4.5,pairs:1,leaflet:{len:3.2},w:.45,z:2.1});
   return;
  }
  // Tutor de caña con nudos y rafia.
  const top=s===2?38:22;
  k.limb([[75,85],[75.3,60],[75.2,top]],2.1,{kind:'cane',color:'#cdb06d',tip:.8,flare:0,z:.7,shade:'#8f7238',light:'#f3dea0'});
  k.raw(<path key="nodes" d={'M73.9 '+(70)+'h2.6M73.9 '+(56)+'h2.6'+(s>2?'M74 42h2.5M74 30h2.5':'')} stroke="#8f7238" strokeWidth=".55"/>,.75);
  const H=s===2?40:24;
  // Tallo principal simpodial: cada entrenudo cambia levemente de rumbo.
  const main=k.limb([[66,85],[64.6,76],[68,66],[65.6,56],[69.2,46],[67,H+6],[70,H]],s===2?3.3:3.9,{hairs:true,tip:.3,taper:.75});
  k.base(66,3);
  k.raw(<path key="tie" d="M71 64.5q2.4-1.6 5.6-.2m-5.2 13q2.4-1.4 5.2-.3m-5.6-27q3-1.6 5.8 0" fill="none" stroke="#d9c27a" strokeWidth=".7" strokeLinecap="round"/>,2.4);
  const nodes=s===2?[.18,.38,.58,.78,.95]:[.14,.28,.42,.56,.68,.8,.92,1];
  nodes.forEach((t,i)=>{
   const p=main.at(t),side=i%2?1:-1;
   const a=side>0?-28-(k.rand()*20):-152+(k.rand()*20);
   const back=i%3===2;
   compound(k,p.x,p.y,a+(t>.8?side*-18:0),{len:(s===2?17:21)*(1.08-t*.4),pairs:t>.85?2:3,leaflet:{len:7.6*(1.05-t*.35),width:.36,serr:.16,teeth:8},z:back?.8:2,depth:back?1:0,w:.95});
  });
  if(s>=3){
   // Racimos florales opuestos a las hojas: flores abiertas, capullos y frutos.
   const trusses=s===3?[[.44,1],[.66,-1],[.88,1]]:[[.34,1],[.52,-1],[.72,1],[.9,-1]];
   trusses.forEach(([t,side],j)=>{
    const p=main.at(t);
    const ped=k.limb([[p.x,p.y],[p.x+side*4,p.y-1.6],[p.x+side*8,p.y+1.8]],.8,{z:2.6,tip:.5,hairs:true});
    const e=ped.tip();
    const n=s===3?3:j%2?3:4;
    for(let m=0;m<n;m++){
     const ox=e.x+side*(m*2.6-1.5)+(k.rand()-.5),oy=e.y+2.6+m*1.6+(m%2)*1.4;
     k.raw(<path key={'pd'+j+m} d={'M'+r(e.x)+' '+r(e.y)+'Q'+r(ox)+' '+r(e.y+.4)+' '+r(ox)+' '+r(oy-1.5)} fill="none" stroke="#4d7f35" strokeWidth=".45"/>,2.65);
     const rot=k.rand()*40-20;
     if(s===3)k.part(ox,oy,()=>starFlower({open:m===n-1?.25:1,rot,len:m===n-1?2.6:4.4}),{z:3,sway:.8});
     else{
      const ripe=(j+m)%4;
      k.part(ox,oy+1.4,ids=>tomatoFruit(ripe===3?'g':ripe===2?'o':'r',ids,.82+((j*3+m)%3)*.12,rot*.7),{z:3+m*.01,sway:.35});
     }
    }
    if(s===4&&j%2===0)k.part(e.x+side*7,e.y+3,()=>starFlower({open:.8,len:3.6,rot:20}),{z:3.2});
   });
  }
 },
};

/* ───────── Fresa ─────────
   Roseta baja de hojas trifoliadas sobre peciolos largos y arqueados;
   estolones que cuelgan por fuera de la maceta con una plántula hija.
   Flores blancas de cinco pétalos; frutos acorazonados con aquenios. */
function strawberryFruit(ids,ripe,s){
 const body=ripe?'url(#'+ids.u('straw-r')+')':'url(#'+ids.u('straw-w')+')';
 const seeds=[];
 for(let i=0;i<14;i++){const row=Math.floor(i/4),col=i%4;const x=-2.8+col*1.9+(row%2)*.9,y=-1.2+row*1.7;if(Math.abs(x)<3.6-row*.65)seeds.push(<ellipse key={i} cx={r(x)} cy={r(y)} rx=".24" ry=".36" fill={ripe?'#f6d77a':'#e9eab0'} stroke={ripe?'#8c1b22':'#7c9a50'} strokeWidth=".12"/>);}
 return <g transform={'scale('+s+')'}>
  <path d="M0 6.4C-2.8 5.4-5 2.2-4.8-.8-4.6-2.8-2.6-3.4 0-3.2 2.6-3.4 4.6-2.8 4.8-.8 5 2.2 2.8 5.4 0 6.4Z" fill={body} stroke={ripe?'#8a1621':'#8faa5c'} strokeWidth=".3"/>
  {seeds}
  <ellipse cx="-2" cy="-.6" rx="1" ry=".6" fill="#fff" opacity=".5" transform="rotate(-35 -2 -.6)"/>
  <path d="M0-3.1L-4-4.6-1.6-2.4-3.6-.9-.4-2 0 .2.7-2 3.8-1 1.8-2.5 4.2-4.5Z" fill="#3f8a46" stroke="#215c2e" strokeWidth=".2"/>
 </g>;
}
const strawberry={
 palette:{ink:'#1d3d2a',stem:'#6f9a4a',leaf:['#22663a','#3f8f45','#79b552'],seed:'#efd8a3',soil:['#2b1b12','#56392a','#7b583a']},
 pot:{rx:18.5,bx:15,h:16,bulge:2.4,band:2,colors:['#a9897a','#efe4d2','#fffaf0'],rim:'#f5ecdc',ink:'#7a5c50',top:'bark',
  decor:(ids,g)=><g><path d={'M'+g.L+' 92h'+(2*g.rx)+'v2.2h-'+(2*g.rx)+'Z'} fill="#c9323f" opacity=".85"/><path d={'M'+g.L+' 95.6h'+(2*g.rx)} stroke="#c9323f" strokeWidth=".5" opacity=".7"/>{[52,60,68,76,84].map(x=><path key={x} d={'M'+x+' 98.5c-.9-1.3.1-2.4.9-1.5.8-.9 1.8.2.9 1.5l-.9 1Z'} fill="#c9323f" opacity=".8"/>)}</g>},
 defs:ids=><>{sphere(ids.u('straw-r'),'#e3243b',{k:.45})}{sphere(ids.u('straw-w'),'#e7efc2',{k:.3})}</>,
 seed(k){k.raw(<g key="s"><ellipse cx="66" cy="84.8" rx="3.8" ry=".9" fill="#24150d" opacity=".45"/>{[[63.8,84.4],[66,84.9],[68.4,84.3],[65,83.9]].map(([x,y],i)=><ellipse key={i} cx={x} cy={y} rx=".55" ry=".4" fill="#e3b552" stroke="#8a6526" strokeWidth=".15"/>)}</g>,1);},
 grow(k){
  const s=k.stage;
  const trifol=(x,y,a,L,z,depth=0)=>{
   const pet=k.limb([[x,y],...[1,2,3].map(i=>{const t=i/3;const [px,py]=polar(x,y,a,L*t);return [px,py+Math.abs(Math.cos(a*Math.PI/180))*L*.22*t*t];})],.85,{z:z-.05,tip:.5,hairs:true});
   const e=pet.tip(),sz=L*.42;
   for(const d of [-48,0,48])k.leaf(e.x,e.y,e.a+d+(k.rand()-.5)*10,{len:sz*(d?0.92:1.05),width:.42,shape:'ovate',serr:.22,teeth:9,bend:(k.rand()-.5)*.2,twist:.65+k.rand()*.3,z:z+(d?0:.01),depth,stalk:.08});
  };
  k.base(66,4);
  if(s===1){
   k.limb([[66,85],[65.8,80],[66.6,76]],1.1,{tip:.6});
   k.leaf(66.6,76,-150,{len:4.6,width:.38,shape:'round',veins:false});
   k.leaf(66.6,76,-30,{len:4.6,width:.38,shape:'round',veins:false});
   trifol(66.2,80,-80,7,2.2);
   return;
  }
  const leaves=s===2?[[-150,15],[-115,18],[-70,19],[-30,16],[-95,13,1]]:[[-162,16],[-140,20],[-112,22],[-84,23],[-58,21],[-30,19],[-12,15],[-100,15,1],[-48,15,1]];
  leaves.forEach(([a,L,back],i)=>trifol(66+(i%3-1)*1.2,84.5,a+(k.rand()-.5)*8,L,back?1:2+i*.01,back?1:0));
  if(s>=3){
   // Estolón que cuelga por el borde con una plántula hija.
   const run=k.limb([[70,84],[82,80],[90,84],[93,92],[95,99]],1,{z:6,tip:.6,color:'#9b5a49'});
   const e=run.tip();
   k.leaf(e.x,e.y,-150,{len:4.2,width:.42,shape:'ovate',serr:.18,z:6.1});
   k.leaf(e.x,e.y,-40,{len:4.6,width:.42,shape:'ovate',serr:.18,z:6.1});
   const trusses=s===3?[[-120,0],[-62,0],[-95,1]]:[[-128,1],[-60,1],[-100,0],[-35,1]];
   trusses.forEach(([a,fruit],j)=>{
    const out=Math.cos(a*Math.PI/180)>0?1:-1;
    if(s===4&&fruit){
     const x0=66+out*3,mid=[66+out*14,76-j],end=[66+out*(19+j*1.5),88+j*2.5];
     const stem=k.limb([[x0,84.5],mid,end],.75,{z:5.5,tip:.6,hairs:true});
     const e=stem.tip();
     k.part(e.x,e.y+4.2,ids=>strawberryFruit(ids,j!==2,1+(j%2)*.15),{z:6+j*.01,sway:.4});
    }else{
     const L=19;
     const stem=k.limb([[66,84.5],polar(66,82,a,L*.5),polar(66,82,a,L*.92)],.7,{z:2.5,tip:.6,hairs:true});
     const e=stem.tip();
     k.part(e.x,e.y,()=><g>
      {Array.from({length:5},(_,i)=><path key={i} transform={'rotate('+(i*72)+')'} d="M0 0C-2.4-1.2-2.7-4.6 0-5.1 2.7-4.6 2.4-1.2 0 0Z" fill="#fffdf6" stroke="#c4b8a2" strokeWidth=".25"/>)}
      <circle r="1.5" fill="#e9c033" stroke="#a97f16" strokeWidth=".2"/>
      {Array.from({length:10},(_,i)=><circle key={i} cx={r(Math.cos(i*.63)*1.9)} cy={r(Math.sin(i*.63)*1.9)} r=".28" fill="#d39a1a"/>)}
     </g>,{z:3.4,sway:.8});
    }
   });
  }
 },
};

/* ───────── Lavanda ─────────
   Mata redondeada de hojas lineares gris verdosas, decenas de varas finas y
   espigas de verticilos morados que se abren desde la base. */
const lavender={
 palette:{ink:'#2f3d36',stem:'#7f9a72',leaf:['#5f7d68','#8aa48a','#bccdb3'],seed:'#4a3b30',soil:['#3a2e24','#6a5743','#9a8366']},
 pot:{rx:20,bx:16.5,h:14,bulge:.6,band:0,cb:2,colors:['#8f8a7c','#d9d2bf','#f5efdf'],rim:'#e8e0cc',ink:'#6b6556',top:'pebble',pebble:'#e2dccb',
  decor:(ids,g)=><g>{Array.from({length:9},(_,i)=><path key={i} d={'M'+(g.L+2+i*5.2)+' 86.5v13'} stroke="#000" strokeWidth=".35" opacity=".08"/>)}<path d="M54 93.5q12 3 24 0" fill="none" stroke="#8e7bb4" strokeWidth="1.4" opacity=".8"/><path d="M64 93.8l2 2.6 2-2.6" fill="none" stroke="#8e7bb4" strokeWidth=".9"/></g>},
 grow(k){
  const s=k.stage;
  k.base(66,5);
  const tuft=(x,n,H,spread,z)=>{
   for(let i=0;i<n;i++){
    const a=-90+(i/(n-1)-.5)*spread+(k.rand()-.5)*10;
    k.leaf(x+(k.rand()-.5)*3,84.6,a,{len:H*(.7+k.rand()*.4),width:.07,shape:'linear',bend:(a+90)*.004,veins:false,z:z+(k.rand()<.3?-1.3:0),depth:k.rand()<.3?1:0,sway:.5});
   }
  };
  if(s===1){tuft(66,6,8,70,2);return;}
  tuft(56,s===2?10:14,s===2?18:15,110,2);
  tuft(76,s===2?10:14,s===2?18:15,110,2);
  tuft(66,s===2?12:16,s===2?24:18,90,2.1);
  if(s===2){
   for(let i=0;i<7;i++){
    const x=56+i*3.35,a=-110+i*6.5,L=(26-Math.abs(i-3)*2)*(.93+k.rand()*.14);
    const stem=k.limb([[x,84.5],polar(x,84,a+8,L*.55),polar(x,84,a,L)],.82,{z:1.7,color:'#829d80',tip:.34});
    for(const t of [.46,.68,.87]){
     const p=stem.at(t);
     for(const side of [-1,1])k.leaf(p.x,p.y,p.a+side*37,{len:4.8-t*1.9,width:.13,shape:'linear',veins:false,z:2.25,sway:.72});
    }
   }
  }
  if(s>=3){
   const n=s===3?9:15;
   for(let i=0;i<n;i++){
    const f=i/(n-1)-.5,bx=66+f*20+(k.rand()-.5)*3,a=-90+f*62+(k.rand()-.5)*8,L=(s===3?36:44)*(1-Math.abs(f)*.45)*(.85+k.rand()*.25);
    const tip=polar(bx,84,a,L);
    k.limb([[bx,84.5],polar(bx,84,a-f*8,L*.5),tip],.85,{z:1.6,tip:.6,color:'#7f9a72'});
    const spike=s===3?.55:1;
    const ang=a+90;
    k.part(tip[0],tip[1],()=>{
     const whorls=[];
     const N=s===3?5:8;
     for(let w=0;w<N;w++){
      const y=w*2.3*(s===3?.8:1),size=(1-w/N*.5)*(s===3?.65:1);
      const col=w<2&&s===4?'#7e58b8':s===3?(w%2?'#9b86c6':'#8670b8'):(w%2?'#a47ad8':'#8c5fc8');
      whorls.push(<g key={w} transform={'translate(0 '+r(y)+')'}>
       <ellipse cx="-1.1" cy="0" rx={r(1.6*size)} ry={r(1.05*size)} fill={col} stroke="#4d3577" strokeWidth=".2" transform="rotate(25 -1.1 0)"/>
       <ellipse cx="1.1" cy=".4" rx={r(1.6*size)} ry={r(1.05*size)} fill={mix(col,'#ffffff',.18)} stroke="#4d3577" strokeWidth=".2" transform="rotate(-25 1.1 .4)"/>
       {s===4&&w%2===0&&<circle cx={w%4?1.6:-1.6} cy="-.4" r=".42" fill="#efe3ff"/>}
      </g>);
     }
     return <g transform={'rotate('+r(ang)+')'}>{whorls.reverse()}</g>;
    },{z:3+i*.01,sway:1.1*spike});
   }
  }
 },
 ambient(k){
  if(k.stage<4)return;
  k.part(94,28,()=> <g className="bp-flicker" transform="scale(1.8)"><ellipse rx="1.3" ry="1" fill="#e9b93a" stroke="#5a3d12" strokeWidth=".25"/><path d="M-.4-1.1v2.2M.5-1.1v2.2" stroke="#3c2a12" strokeWidth=".45"/><ellipse cx="-.6" cy="-1.6" rx="1.2" ry=".7" fill="#e8f2ff" opacity=".8" transform="rotate(-25)"/><ellipse cx=".8" cy="-1.5" rx="1.1" ry=".6" fill="#e8f2ff" opacity=".8" transform="rotate(20)"/></g>,{z:20,sway:2.5});
 },
};

/* ───────── Girasol ─────────
   Tallo grueso y velloso, hojas acorazonadas alternas que cuelgan por su peso,
   capítulo central y dos laterales. Fase 3: tres capullos envueltos en
   brácteas. Fase 4: lígulas en dos coronas y disco en filotaxis áurea. */
function sunHead(open,scale,rot,ids){
 if(!open)return <g data-sunflower-head="bud" transform={'rotate('+rot+') scale('+scale+')'}>
  <ellipse cx="0" cy="1.6" rx="5.4" ry="2.2" fill="#2b5a33" opacity=".5"/>
  {Array.from({length:9},(_,i)=>{const a=-90+(i-4)*21;return <path key={i} transform={'rotate('+(a+90)+')'} d={'M0 2C-2.6.4-2.6-4.6-.2-7.4 2.4-4.6 2.4.4 0 2Z'} fill={i%2?'#3f7f3f':'#5a9a46'} stroke="#24502c" strokeWidth=".3"/>;})}
  <path d="M-2.3-3.8C-1.4-6.2 1.4-6.2 2.3-3.8 1-3 -1-3-2.3-3.8Z" fill="#f2c537" stroke="#a97314" strokeWidth=".25"/>
  <path d="M0 2C-3.8 1.2-5.2-2.2-4-5.2-2-2.8 2-2.8 4-5.2 5.2-2.2 3.8 1.2 0 2Z" fill="#6aa64c" stroke="#24502c" strokeWidth=".32"/>
 </g>;
 const rays=[];
 for(let i=0;i<21;i++){const a=i*360/21+(i%2?4:-3);rays.push(<path key={'a'+i} transform={'rotate('+r(a)+')'} d={petalD(8.4+(i%3)*.8,.2,'petal',{bend:(i%2?.06:-.05)})} fill={i%3===0?'#f0a81e':'#ffc533'} stroke="#a76a12" strokeWidth=".22"/>);}
 for(let i=0;i<17;i++){const a=i*360/17+9;rays.push(<path key={'b'+i} transform={'rotate('+r(a)+')'} d={petalD(7.2,.22,'petal')} fill={i%2?'#ffd54a':'#ffe27a'} stroke="#b78119" strokeWidth=".2"/>);}
 const disk=[];
 for(let i=0;i<70;i++){const a=i*2.39996,d=.62*Math.sqrt(i+.5);disk.push(<circle key={i} cx={r(Math.cos(a)*d)} cy={r(Math.sin(a)*d)} r={r(.32+d*.03)} fill={d>4.3?'#c98a2c':i%3?'#5a3418':'#7b4a22'}/>);}
 return <g data-sunflower-head="open" transform={'rotate('+rot+') scale('+scale+')'}>
  {Array.from({length:12},(_,i)=><path key={i} transform={'rotate('+(i*30+15)+')'} d={petalD(6.4,.22,'lance')} fill="#3f7f3f" stroke="#24502c" strokeWidth=".25"/>)}
  {rays}
  <circle r="5.6" fill={ids.url('disk')} stroke="#7a4a1b" strokeWidth=".35"/>
  {disk}
  <circle r="5.8" fill="none" stroke="#f2b733" strokeWidth=".55" strokeDasharray=".6 .5" opacity=".9"/>
  <ellipse cx="-2" cy="-2.2" rx="2.6" ry="1.6" fill="#fff4c4" opacity=".14"/>
 </g>;
}
const sunflower={
 tier:'selecta',
 palette:{ink:'#1f3b28',stem:'#5f9542',leaf:['#2c6836','#4d9142','#8ec459'],seed:'#3b3532',soil:['#2b1b12','#56392a','#7c5a3b']},
 pot:{rx:17,bx:12.5,h:18,bulge:-.6,band:2.4,colors:['#1f5f68','#3a9d97','#8fe0cc'],rim:'#5fbfae',ink:'#1a4148',top:'plain',
  decor:(ids,g)=><g><path d={'M'+g.L+' 93.5q'+g.rx+' 4.2 '+(2*g.rx)+' 0'} fill="none" stroke="#f2c045" strokeWidth="1.1"/>{Array.from({length:7},(_,i)=><circle key={i} cx={52+i*4.7} cy={97.6+Math.sin(i)*.4} r=".8" fill="#f2c045" opacity=".9"/>)}</g>},
 defs:ids=><radialGradient id={ids.u('disk')} cx=".45" cy=".4"><stop stopColor="#8a5526"/><stop offset="1" stopColor="#3e2414"/></radialGradient>,
 seed(k){k.raw(<g key="s"><ellipse cx="66" cy="84.8" rx="3" ry=".8" fill="#24150d" opacity=".5"/><path d="M64.2 84.6c0-1.6 1.4-2.6 2.4-2.6s1.6 1.2 1.2 2.6c-.4 1.2-3.6 1.2-3.6 0Z" fill="#3b3532" stroke="#1b1716" strokeWidth=".25" transform="rotate(-25 66 84)"/><path d="M65.2 83.6l1.6-1.1m-.6 2 1-1.6" stroke="#e8e1d2" strokeWidth=".3" transform="rotate(-25 66 84)"/></g>,1);},
 grow(k){
  const s=k.stage;
  if(s===1){
   const st=k.limb([[66,85],[65.4,78],[66.6,71],[66.2,66]],2,{hairs:true,tip:.6});k.base(66,2);
   const t=st.tip();
   k.leaf(t.x,t.y,-165,{len:7.5,width:.42,shape:'obovate',veins:false});
   k.leaf(t.x,t.y,-15,{len:7.5,width:.42,shape:'obovate',veins:false});
   k.leaf(t.x,t.y-.6,-98,{len:4.5,width:.45,shape:'cordate',serr:.08});
   return;
  }
  const H=s===2?34:20;
  const main=k.limb([[66,85],[65,70],[67.6,52],[66.4,H]],s===2?4.6:5.6,{hairs:true,tip:.42,taper:.7});
  k.base(66,4);
  const nodes=s===2?[.2,.36,.52,.68,.84,.96]:[.16,.3,.44,.58,.72,.86];
  nodes.forEach((t,i)=>{
   const p=main.at(t),side=i%2?1:-1,size=(1.2-t*.5)*(s===2?.95:1);
   const e=[p.x+side*8*size,p.y+1.5];
   k.limb([[p.x,p.y],[p.x+side*3.5*size,p.y-2.4],e],1,{z:1.9,tip:.55,flare:.5});
   k.leaf(e[0],e[1],side>0?18+k.rand()*16:162-k.rand()*16,{len:15*size,width:.52,shape:'cordate',serr:.08,teeth:12,bend:.2,twist:.62+k.rand()*.2,droop:.5,z:i%3===1?1.2:2.1,depth:i%3===1?.8:0,gloss:true,stalk:.03});
  });
  if(s>=3){
   const top=main.tip();
   const heads=[[top.x,top.y,s===4?1.35:1.2,-6]];
   [[.6,1,22,14],[.7,-1,-20,20]].forEach(([t,side,dx,dy])=>{
    const p=main.at(t),hx=top.x+dx,hy=top.y+dy;
    k.limb([[p.x,p.y],[p.x+side*5,p.y-6],[hx-side*2,hy+5],[hx,hy]],1.9,{hairs:true,tip:.6,z:1.5});
    heads.push([hx,hy,s===4?.82:.9,side*22]);
   });
   heads.forEach(([x,y,sc,rot],i)=>k.part(x,y,ids=>sunHead(s===4,sc*(s===4?1:.95),rot,ids),{z:3+i*.01,sway:.45}));
  }
 },
 ambient(k){if(k.stage===4){mote(k,60,18,{color:'#ffe9a0',size:.5,dur:9,delay:2});mote(k,92,34,{color:'#ffe9a0',size:.4,dur:8,delay:5});}},
};

/* ───────── Arándano ─────────
   Arbusto leñoso de varios tallos con brotes jóvenes rojizos; hojas elípticas
   (algunas enrojecidas), flores en urna colgantes y racimos de bayas con
   pruina azulada, en distintos grados de madurez. */
function berryCluster(ids,n,stageRipe,rand){
 const cols=['bb-blue','bb-blue','bb-pink','bb-green','bb-blue'];
 return <g>
  {Array.from({length:n},(_,i)=>{
   const x=(i%3-1)*3.2+(i>2?1.6:0),y=Math.floor(i/3)*3+((i%2)*.8),c=stageRipe?cols[(i+Math.floor(rand()*3))%5]:'bb-green',rr=1.65+rand()*.4;
   return <g key={i} transform={'translate('+r(x)+' '+r(y)+')'}>
    <path d={'M0 '+r(-rr-1.4)+'V'+r(-rr+.3)} stroke="#6e5a2e" strokeWidth=".3"/>
    <circle r={rr} fill={ids.url(c)} stroke="#273150" strokeWidth=".2"/>
    <circle r={rr} fill="#dfe8ff" opacity={c==='bb-blue'?.18:.06}/>
    <path d={'M-.6 '+r(rr-.5)+'l.6-.5.6.5-.6.4Z'} fill="#2b2240" opacity=".8"/>
    <ellipse cx={r(-rr*.38)} cy={r(-rr*.4)} rx=".55" ry=".35" fill="#fff" opacity=".55"/>
   </g>;
  })}
 </g>;
}
const blueberry={
 tier:'selecta',
 palette:{ink:'#2b2f30',stem:'#9a5a3c',bark:'#8a6a4a',leaf:['#1f6250','#3b8a62','#7cb87a'],seed:'#4a5aa0',soil:['#22170f','#4a3324','#6d4e36']},
 pot:{rx:19,bx:14,h:16,bulge:1.8,band:0,colors:['#2c3c78','#4e6bc0','#a4b8f0'],rim:'#6f88d6',ink:'#1e2756',top:'bark',
  decor:(ids,g)=><g>{Array.from({length:36},(_,i)=><circle key={i} cx={g.L+1+((i*37)%(2*g.rx-2))} cy={86+((i*53)%15)} r={.2+(i%3)*.12} fill="#e8eeff" opacity=".55"/>)}<path d={'M'+g.L+' 90q'+g.rx+' 3 '+(2*g.rx)+' 0'} fill="none" stroke="#e0e8ff" strokeWidth=".5" opacity=".6"/></g>},
 defs:ids=><>{sphere(ids.u('bb-blue'),'#3c4d9a',{light:'#c9d6ff',k:.5})}{sphere(ids.u('bb-pink'),'#b0577a',{k:.45})}{sphere(ids.u('bb-green'),'#9cc07a',{k:.35})}</>,
 grow(k){
  const s=k.stage;
  if(s===1){
   const st=k.limb([[66,85],[66.6,78],[65.8,72]],1.4,{color:'#a35a3e',tip:.5});k.base(66,1.6);
   const t=st.tip();
   k.leaf(t.x,t.y,-150,{len:5.5,width:.36,shape:'ovate',z:2});
   k.leaf(t.x,t.y,-35,{len:6,width:.36,shape:'ovate',z:2,colors:['#8a3c36','#b85c48','#d4886a']});
   k.leaf(66.4,78,-20,{len:4.2,width:.36,shape:'ovate',z:2});
   return;
  }
  const canes=s===2?[[-100,32,4],[-76,30,3.6],[-120,24,3]]:[[-104,48,4.6],[-80,50,4.4],[-124,38,3.6],[-58,40,3.6],[-92,34,3]];
  const tips=[];
  canes.forEach(([a,L,w],i)=>{
   const x0=66+(i-1)*2.2;
   const mid=polar(x0,84,a+(k.rand()-.5)*10,L*.5),end=polar(x0,84,a+(a<-90?-8:8),L);
   const cane=k.limb([[x0,85],mid,end],w,{kind:'wood',tip:.22,z:1+i*.01,barkStep:2.6});
   [.35,.6,.82].forEach((t,j)=>{
    const p=cane.at(t),side=(i+j)%2?1:-1;
    const tw=k.limb([[p.x,p.y],polar(p.x,p.y,p.a+side*38,5),polar(p.x,p.y,p.a+side*48,10)],1.2,{color:'#b0543f',tip:.4,z:1.2});
    tips.push(tw.tip());
    const e=tw.tip();
    for(let m=0;m<4;m++){const q=tw.at(.35+m*.22);k.leaf(q.x,q.y,q.a+(m%2?50:-50)+(k.rand()-.5)*20,{len:6+k.rand()*2,width:.34,shape:'ovate',bend:(k.rand()-.5)*.2,twist:.7,z:(m+j)%3===0?.9:2,depth:(m+j)%3===0?.9:0,colors:k.rand()<.12?['#8a3c36','#b85c48','#d79a72']:undefined,gloss:true});}
    k.leaf(e.x,e.y,e.a,{len:6.4,width:.32,shape:'ovate',z:2});
   });
   tips.push(cane.tip());
   const e=cane.tip();k.leaf(e.x,e.y,e.a+10,{len:6,width:.32,shape:'ovate',z:2});k.leaf(e.x,e.y,e.a-40,{len:5,width:.32,shape:'ovate',z:2});
  });
  k.base(66,6);
  if(s>=3){
   tips.filter((_,i)=>i%2===0).slice(0,s===3?5:6).forEach((t,i)=>{
    if(s===3)k.part(t.x,t.y+2,()=> <g>{[[-2,0],[0,1.4],[2,.2],[-.6,3]].map(([x,y],j)=><g key={j} transform={'translate('+x+' '+y+') rotate('+(j*12-15)+')'}><path d="M0-1.2V0" stroke="#7c5a33" strokeWidth=".3"/><path d="M-1.3 0C-1.5 2-1 3.3 0 3.4 1 3.3 1.5 2 1.3 0 .8-.6-.8-.6-1.3 0Z" fill="#fbeff0" stroke="#c78a94" strokeWidth=".22"/><path d="M-.6 3.2l.6.5.6-.5" fill="none" stroke="#d8909a" strokeWidth=".3"/></g>)}</g>,{z:3,sway:.7});
    else{const rs=Array.from({length:12},()=>k.rand());let c=0;k.part(t.x,t.y+2.6,ids=>{c=0;return berryCluster(ids,4+(i%3),true,()=>rs[c++%12]);},{z:3,sway:.4});}
   });
  }
 },
};

export default {tomato,strawberry,lavender,sunflower,blueberry};
