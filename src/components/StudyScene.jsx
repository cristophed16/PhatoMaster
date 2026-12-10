// Fondo de una sesión abierta desde Biblioteca: la escena equipada en el Jardín, compuesta en los
// márgenes que rodean la tarjeta. Las formas vienen del arte de GardenBackdrop (cañas, farol, arco,
// luna, praderas). Cada lado es un SVG del ancho exacto del margen: en móvil solo asoma lo pegado al
// borde y nunca cruza el título ni la barra de avance. Decorativo, estático y sin interacción.
import React from 'react';
import './study-scene.css';

// Unidades ≈ píxeles. Lado izquierdo: el borde exterior está en x=0; derecho: en x=300.
const sand=<><rect className="c" y="930" width="300" height="70"/><path className="sd" d="M0 930H300"/>
 <g className="sl"><path d="M0 948Q75 944 150 948T300 948M0 964Q75 960 150 964T300 964M0 980Q75 976 150 980T300 980"/></g></>;
const leafR=(x,y,s=1)=><g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0q22-8 40 2q-20 4-40-2z"/><path d="M0 4q14 6 26 18q-16-4-26-18z"/></g>;
const leafL=(x,y,s=1)=><g transform={`translate(${x} ${y}) scale(${-s} ${s})`}><path d="M0 0q22-8 40 2q-20 4-40-2z"/><path d="M0 4q14 6 26 18q-16-4-26-18z"/></g>;
const stalk=(x,w,top)=><><rect className="a" x={x} y={top} width={w} height={935-top} rx="3"/>
 <g className="b">{Array.from({length:Math.floor((900-top)/96)},(_,i)=><rect key={i} x={x-1} y={top+60+i*96} width={w+2} height="3" rx="1.5"/>)}</g></>;
const lantern=(x,s=1)=><g transform={`translate(${x} ${935-46*s}) scale(${s})`}>
 <rect className="b" x="1" y="42" width="16" height="4" rx="1"/><rect className="k" x="6" y="26" width="6" height="16"/>
 <rect className="k" x="1.5" y="13" width="15" height="13" rx="1.5"/><rect className="e" x="5" y="16" width="8" height="7"/>
 <path className="b" d="M-2 13H20L15 5H3Z"/><rect className="b" x="7.5" y="1" width="3" height="4" rx="1"/></g>;
const flower=(x,y,cls,r=3)=><g className={cls}>{[0,72,144,216,288].map(a=><circle key={a} cx={x+Math.cos(a*Math.PI/180)*r*.9} cy={y+Math.sin(a*Math.PI/180)*r*.9} r={r*.62}/>)}<circle className="g" cx={x} cy={y} r={r*.45}/></g>;
const blades=(x0,x1,base,h)=>{let d='';for(let x=x0,i=0;x<=x1;x+=4.5,i++){const hh=h*(.55+((i*37)%10)/22),lean=((i*53)%9)-4;d+=`M${x-1.4} ${base}Q${x+lean*.4} ${base-hh*.6} ${x+lean} ${base-hh}Q${x+lean*.3} ${base-hh*.55} ${x+1.4} ${base}Z`;}return <path className="a" d={d}/>;};

const ART={
 clasico:{
  left:<><g className="sl"><path d="M0 860Q150 836 300 860M0 900Q150 878 300 900M0 940Q150 920 300 940"/></g>
   <g className="sl2"><path d="M8 0V1000M14 0V1000"/></g></>,
  right:<><g className="sl"><path d="M0 860Q150 836 300 860M0 900Q150 878 300 900M0 940Q150 920 300 940"/></g>
   <g className="sl2"><path d="M292 0V1000M286 0V1000"/></g></>,
 },
 zen:{
  left:<>{sand}{stalk(2,9,0)}{stalk(14,6,150)}{stalk(30,7,60)}
   <g className="a2">{leafR(10,220)}{leafR(20,330,.8)}{leafR(10,470,1.1)}{leafR(36,560,.9)}{leafR(20,690)}{leafR(10,800,.8)}</g>
   <ellipse className="k" cx="120" cy="934" rx="26" ry="9"/><ellipse className="k2" cx="146" cy="938" rx="13" ry="6"/></>,
  right:<>{sand}{stalk(289,8,40)}{stalk(276,5,210)}
   <g className="a2">{leafL(289,260)}{leafL(277,420,.8)}{leafL(289,610,1.1)}{leafL(277,760,.8)}</g>
   {lantern(281)}{lantern(196,2.3)}
   <path className="br" d="M300 18Q260 26 228 48"/><g className="f">{[[270,22,4],[254,32,3.5],[240,40,3],[282,30,3]].map(([x,y,r])=><circle key={x} cx={x} cy={y} r={r}/>)}</g></>,
 },
 invernadero:{
  left:<><g className="b"><rect x="8" width="3" height="1000"/>{[160,400,640,880].map(y=><rect key={y} y={y} width="300" height="3"/>)}<rect x="120" width="3" height="1000"/></g>
   <path className="sh" d="M40 0H90L0 260V120ZM150 0H170L0 480V440Z"/>
   <g className="a"><path d="M0 1000C6 960 4 920 0 890C16 920 22 960 14 1000Z"/><path d="M8 1000C20 950 40 920 70 900C60 940 40 975 24 1000Z"/><path d="M0 1000C30 970 60 960 100 962C80 985 50 996 0 1000Z"/></g>
   <rect className="c" y="985" width="300" height="15"/></>,
  right:<><g className="b"><rect x="296" width="3" height="1000"/>{[160,400,640,880].map(y=><rect key={y} y={y} width="300" height="3"/>)}<rect x="178" width="3" height="1000"/></g>
   <path className="sh" d="M300 300V420L220 640H180ZM300 560V600L260 700H248Z"/>
   <path className="sb" d="M289 0V190"/><path className="k" d="M279 190Q289 198 299 190L296 202H282Z"/>
   <g className="a"><path d="M283 202C280 238 278 278 280 318C286 288 288 248 286 202Z"/><path d="M289 202C290 248 288 298 284 358C293 318 295 258 292 202Z"/><path d="M294 202C297 228 299 258 300 288C300 258 299 228 297 202Z"/></g>
   <g className="a2"><path d="M281 228C268 248 258 270 250 294C266 276 276 254 281 228Z"/><path d="M282 268C268 284 256 304 248 330C264 312 276 292 282 268Z"/></g>
   <rect className="c" y="985" width="300" height="15"/></>,
 },
 claustro:{
  left:<><path className="m" fillRule="evenodd" d="M0 0H300V1000H0ZM16 1000V330A100 100 0 0 1 216 330V1000Z"/>
   <path className="sb2" d="M12 330A104 104 0 0 1 220 330"/>
   <rect className="k" x="0" y="330" width="16" height="610"/><rect className="b" x="-4" y="322" width="24" height="9" rx="1.5"/>
   <path className="v" d="M8 940C2 880 14 830 6 770S2 650 10 590S2 470 9 410S4 340 14 300C24 270 40 250 60 238"/>
   <g className="a">{[[4,900],[12,850],[3,800],[12,742],[4,690],[12,634],[3,580],[11,520],[4,470],[12,420],[6,368],[14,318],[28,272],[46,250],[64,236]].map(([x,y])=><ellipse key={y} cx={x} cy={y} rx="6" ry="4" transform={`rotate(${(y%40)-20} ${x} ${y})`}/>)}</g>
   <rect className="c" y="940" width="300" height="60"/><g className="sl"><path d="M0 940H300M0 958H300M0 980H300M60 940L20 1000M140 940L120 1000M220 940L240 1000"/></g></>,
  right:<><path className="m" fillRule="evenodd" d="M0 0H300V1000H0ZM84 1000V330A100 100 0 0 1 284 330V1000Z"/>
   <path className="sb2" d="M80 330A104 104 0 0 1 288 330"/>
   <rect className="k" x="284" y="330" width="16" height="610"/><rect className="b" x="280" y="322" width="24" height="9" rx="1.5"/>
   <g className="a">{[[296,300],[290,286],[296,270],[286,258]].map(([x,y])=><ellipse key={y} cx={x} cy={y} rx="5.5" ry="3.6"/>)}</g>
   <rect className="c" y="940" width="300" height="60"/><g className="sl"><path d="M0 940H300M0 958H300M0 980H300M240 940L280 1000M160 940L180 1000M80 940L60 1000"/></g></>,
 },
 crepusculo:{
  left:<><g className="e2">{[[6,120,1.2],[14,300,1],[4,470,1.3],[12,610,.9],[40,200,1],[80,90,1.1],[60,380,.9],[100,520,1]].map(([x,y,r])=><circle key={y} cx={x} cy={y} r={r}/>)}</g>
   <g className="ff">{[[9,700],[70,650],[110,760]].map(([x,y])=><g key={y}><circle cx={x} cy={y} r="6" opacity=".25"/><circle cx={x} cy={y} r="1.8"/></g>)}</g>
   <path className="h1" d="M0 870Q80 840 160 860T300 852V1000H0Z"/><path className="w" d="M0 925H300V1000H0Z"/>
   <g className="h2"><path d="M0 925L4 880L8 925ZM10 925L15 892L19 925Z"/></g>
   <g className="wl"><path d="M2 950H20M40 966H90M0 984H30"/></g></>,
  right:<><circle className="e" cx="288" cy="170" r="40" opacity=".16"/><circle className="e" cx="288" cy="170" r="22" opacity=".22"/><circle className="e" cx="288" cy="170" r="10"/><circle className="e3" cx="285" cy="167" r="2.2"/>
   <g className="e2">{[[292,330,1.1],[286,520,1],[294,700,1.2],[230,260,1],[210,420,.9]].map(([x,y,r])=><circle key={y} cx={x} cy={y} r={r}/>)}</g>
   <path className="h1" d="M0 860Q90 830 180 850T300 840V1000H0Z"/><path className="w" d="M0 925H300V1000H0Z"/>
   <g className="rf"><rect x="279" y="934" width="18" height="3" rx="1.5"/><rect x="282" y="946" width="12" height="2.6" rx="1.3"/><rect x="277" y="958" width="20" height="2.4" rx="1.2"/><rect x="284" y="970" width="9" height="2.2" rx="1.1"/><rect x="280" y="982" width="15" height="2" rx="1"/></g>
   <g className="h2"><path d="M300 925L296 884L292 925Z"/></g></>,
 },
 pradera:{
  left:<><circle className="e" cx="80" cy="120" r="44" opacity=".3"/><circle className="e" cx="80" cy="120" r="22"/>
   <path className="h1" d="M0 850Q90 820 190 840T300 830V1000H0Z"/><path className="h2" d="M0 900Q120 876 240 894T300 888V1000H0Z"/>
   {blades(0,22,1000,70)}{blades(26,300,1000,34)}
   <g className="st"><path d="M5 1000C4 920 8 860 6 800M14 1000C15 940 12 900 15 860M9 1000C10 960 9 940 10 915"/></g>
   <g className="st"><path d="M4 1000C2 860 9 720 5 560M15 1000C17 880 12 760 16 660"/></g>{flower(5,560,'f2',4.4)}{flower(16,660,'f3',3.8)}{flower(6,800,'f',4)}{flower(15,860,'f2',3.4)}{flower(10,915,'f3',3)}{flower(60,930,'f',3)}{flower(120,950,'f2',3)}{flower(200,920,'f3',2.6)}</>,
  right:<><g className="cl"><ellipse cx="200" cy="90" rx="34" ry="9"/><ellipse cx="224" cy="83" rx="20" ry="9"/></g>
   <path className="h1" d="M0 830Q90 816 180 836T300 846V1000H0Z"/><path className="h2" d="M0 888Q110 872 220 890T300 896V1000H0Z"/>
   {blades(278,300,1000,70)}{blades(0,274,1000,34)}
   <g className="st"><path d="M294 1000C296 930 292 870 295 820M286 1000C285 950 288 910 286 880"/></g>
   <g className="st"><path d="M296 1000C298 860 291 720 295 600M285 1000C283 900 288 800 284 720"/></g>{flower(295,600,'f',4.4)}{flower(284,720,'f3',3.8)}{flower(295,820,'f2',4)}{flower(286,880,'f',3.4)}{flower(240,940,'f3',3)}{flower(170,930,'f',2.8)}</>,
 },
};

// Lo que brota con cada acierto de la sesión, en orden. [lado, dibujo]; pegado al borde para verse en móvil.
const bud=(x,y,flip)=><g transform={`translate(${x} ${y}) scale(${flip?-1:1} 1)`}><path className="a" d="M0 0q9-7 18-3q-9 5-18 3z"/><path className="a2" d="M0 1q6 6 13 6q-5-6-13-6z"/></g>;
const star=(x,y,r=1.6)=><g className="e2"><circle cx={x} cy={y} r={r*3} opacity=".18"/><circle cx={x} cy={y} r={r}/></g>;
const GROW={
 clasico:[['l',bud(10,760)],['r',bud(290,700,1)],['l',bud(10,600)],['r',bud(290,520,1)],['l',bud(10,440)],['r',bud(290,360,1)],['l',bud(10,280)],['r',bud(290,220,1)],['l',bud(10,160)],['r',bud(290,110,1)]],
 zen:[['l',<path className="a" d="M17 935c0-10 1-18 4-24c-1 8-1 16 0 24z"/>],['r',<path className="a" d="M284 935c0-9-1-16-3-22c0 7 0 15 1 22z"/>],['l',<g className="a2">{leafR(11,140,.6)}</g>],['r',<g className="a2">{leafL(289,150,.6)}</g>],['l',<path className="a" d="M24 935c0-14 2-26 6-34c-2 11-2 23-1 34z"/>],['r',<g className="a2">{leafL(277,330,.7)}</g>],['l',<g className="a2">{leafR(20,250,.6)}</g>],['r',<g className="a2">{leafL(289,500,.7)}</g>],['l',<g className="a2">{leafR(10,380,.7)}</g>],['r',<g className="a2">{leafL(277,690,.6)}</g>]],
 invernadero:[['r',<path className="a2" d="M286 360C284 380 282 396 286 412C290 398 290 380 288 360Z"/>],['l',<path className="a" d="M0 860C8 848 16 844 24 846C18 854 10 860 0 860Z"/>],['r',<path className="a" d="M293 300C298 320 300 340 300 360C296 344 294 322 293 300Z"/>],['l',<path className="a" d="M0 780C10 770 18 768 26 772C18 778 10 782 0 780Z"/>],['r',<path className="a2" d="M281 430C276 446 276 462 280 476C284 462 284 446 281 430Z"/>],['l',<path className="a" d="M0 700C9 690 17 688 24 692C17 698 9 702 0 700Z"/>],['r',<path className="a" d="M290 480C291 500 289 516 286 530C293 516 294 498 292 480Z"/>],['l',<path className="a" d="M0 620C9 610 17 608 24 612C17 618 9 622 0 620Z"/>],['r',<path className="a2" d="M284 520C280 534 280 548 283 560C287 548 287 534 284 520Z"/>],['l',<path className="a" d="M0 540C9 530 17 528 24 532C17 538 9 542 0 540Z"/>]],
 claustro:[['l',flower(14,872,'f',3.6)],['r',<ellipse className="a" cx="294" cy="240" rx="5" ry="3.4"/>],['l',flower(3,716,'f2',3.4)],['r',<ellipse className="a" cx="287" cy="226" rx="5" ry="3.4"/>],['l',flower(13,560,'f',3.4)],['r',<ellipse className="a" cx="295" cy="212" rx="5" ry="3.4"/>],['l',flower(4,442,'f2',3.2)],['r',flower(292,260,'f',3)],['l',flower(16,338,'f',3.2)],['r',flower(288,198,'f2',3)]],
 crepusculo:[['l',star(8,220)],['r',star(292,420)],['l',star(14,380,1.3)],['r',star(286,600,1.3)],['l',star(6,540)],['r',star(294,760)],['l',star(12,690,1.3)],['r',star(288,300,1.2)],['l',star(9,820,1.2)],['r',star(292,860,1.4)]],
 pradera:[['l',flower(11,960,'f3',3)],['r',flower(291,950,'f',3)],['l',flower(4,890,'f',3.2)],['r',flower(287,900,'f2',3.2)],['l',flower(16,780,'f2',3.4)],['r',flower(296,760,'f3',3.4)],['l',flower(8,680,'f',3.4)],['r',flower(284,640,'f',3.4)],['l',flower(13,480,'f3',3.6)],['r',flower(292,500,'f2',3.6)]],
};

export default function StudyScene({scene='clasico',growth=0}){
 const art=ART[scene]||ART.clasico;
 const sprouts=(GROW[scene]||GROW.clasico).slice(0,Math.max(0,Math.min(10,growth|0)));
 const side=k=>sprouts.filter(([s])=>s===k).map(([,el],i)=><g key={i} className="ss-grow">{el}</g>);
 return <div className="study-scene" data-scene={ART[scene]?scene:'clasico'} aria-hidden="true">
  <svg className="ss-side ss-left" viewBox="0 0 300 1000" preserveAspectRatio="xMinYMax slice" focusable="false">{art.left}{side('l')}</svg>
  <svg className="ss-side ss-right" viewBox="0 0 300 1000" preserveAspectRatio="xMaxYMax slice" focusable="false">{art.right}{side('r')}</svg>
 </div>;
}
