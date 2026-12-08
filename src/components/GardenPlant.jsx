import React from 'react';
import GardenBotanicalEdition,{hasBotanicalEdition} from './GardenBotanicalEdition.jsx';
import GardenCollectorTree,{isCollectorTree} from './GardenCollectorTree.jsx';
import {GARDEN_SPECIES} from '../core/gardenNursery.js';

const species=new Map(GARDEN_SPECIES.map(s=>[s.id,s]));
// Stem paths start in the soil; leaf coordinates and angles grow from each joint.
const shapes={
 tomato:{
  main:'M66 81Q63 61 69 45T77 16',young:'M66 81q-3-16 9-29',
  branches:['M65 67q-8-10-25-14','M68 54q11-13 27-14','M72 39q-9-10-19-14'],
  leaves:[[54,60,-145,1],[78,47,-24,1],[69,37,-143,.75],[94,40,4,.67],[76,24,-60,.66]],
  caps:[[50,47,.80],[87,51,.85],[74,22,.88],[97,47,.64]],
 },
 strawberry:{
  main:'M66 81Q62 52 57 36',young:'M66 81q-3-11-8-20',
  branches:['M66 81Q51 63 37 57','M68 81q10-18 26-25','M69 81q-2-15 6-33'],
  leaves:[[41,59,-145,1],[90,59,-20,1],[58,42,-98,1],[76,54,-60,.72]],
  caps:[[48,66,.84],[84,69,.83],[70,49,.70]],
 },
 lavender:{
  main:'M66 81Q64 56 68 15',young:'M66 81q-3-14 1-31',
  branches:['M65 81Q52 65 47 33','M67 81Q79 57 91 30','M66 81q8-26 14-55'],
  leaves:[[59,69,-145,.9],[73,65,-30,.87],[58,60,-145,.80],[79,55,-37,.78],[67,50,-141,.67],[87,48,-33,.58]],
  caps:[[48,37,.9],[68,21,1],[80,32,.83],[91,36,.92]],
 },
 sunflower:{
  main:'M66 81Q64 53 68 22',young:'M66 81q1-16 3-29',
  branches:['M66 68q-9-9-21-12','M66 58q10-11 23-13'],
  leaves:[[53,60,-155,1.02],[78,50,-25,1],[67,42,-155,.62]],
  caps:[[68,23,1.28]],
 },
 blueberry:{
  main:'M66 81Q64 55 77 23',young:'M66 81q-2-16 6-27',
  branches:['M66 72Q55 49 34 44','M66 65q14-19 35-23','M71 44Q66 26 54 22'],
  leaves:[[56,56,-147,.92],[44,48,-153,.8],[80,53,-25,.95],[92,45,-18,.85],[61,31,-140,.83],[74,33,-64,.76],[67,62,-110,.67]],
  caps:[[43,55,.86],[87,58,1.04],[63,32,.70],[99,46,.71]],
 },
 olive:{
  main:'M66 81q-7-12-2-26t5-30',young:'M66 81q-5-16 1-29',
  branches:['M64 69q-3-20-26-29','M65 58q8-13 32-22','M67 43q-7-11-15-15'],
  leaves:[[48,49,-151,1.04],[54,54,-83,.85],[80,44,-34,1],[87,41,19,.86],[60,33,-148,.85],[69,29,-62,1.02],[72,54,19,.69]],
  caps:[[49,53,.76],[81,54,.86],[92,45,.88],[64,37,.65]],
 },
};

const leafShapes={
 tomato:'M0 0l5-3-1-3 6 1 1-4 4 1 4-4 8 1-4 6-4 2v4l-6-2-2 2-4-2Z',
 strawberry:'M0 0Q1-6 5-7l-1-3 4-1 1-4 5 1 3-3 3 3 5 1-1 4 3 3-3 4 1 2-6 2Q8 5 0 0Z',
 lavender:'M0 0Q10-7 26-3 14 3 0 0Z',
 sunflower:'M0 0C3-6 5-11 13-11c7 0 11 4 16 1C25 0 16 7 9 5Q2 4 0 0Z',
 blueberry:'M0 0Q8-14 26-8C22 1 12 7 0 0Z',
 olive:'M0 0Q10-9 30-4C21 2 11 5 0 0Z',
};
const petals='M0-2C-8-12 5-15 4-4 12-9 16 3 5 3 10 12-3 15-4 5-14 10-15-3-5-3-10-11-1-14 0-2Z';
const ray='M0-4Q-4-12 0-17q4 5 0 13Z';

function Leaf({id,light}){
 const d=leafShapes[id];
 const pale=light?'var(--pg-leaf-light)':'var(--pg-leaf-mid)';
 const piece=<><path d={d} fill={pale} stroke="var(--pg-leaf-line)" strokeWidth=".66" strokeLinejoin="round"/><path d="M1 0Q10-2 20-6" fill="none" stroke="var(--pg-vein)" strokeWidth=".7" opacity=".72"/></>;
 return id==='strawberry'?<g><g transform="rotate(-35) scale(.72)">{piece}</g><g transform="rotate(43) scale(.74)">{piece}</g>{piece}</g>:piece;
}
function Crown({id,fruit}){
 const shade='var(--pg-fruit)';
 if(id==='sunflower')return <g>
  {Array.from({length:12},(_,i)=><path key={i} d={ray} transform={'rotate('+(i*30)+')'} fill={fruit?'#eaa22d':'#ffc626'} stroke="#8d6736" strokeWidth=".55"/>)}
  <circle r={fruit?8.4:7.2} fill={fruit?'#604a37':'#623823'} stroke="#a77849"/>
  <path d="M-4-3h1m3 0h1m3 1h1m-8 3h1m3 0h1m-2 3h1" stroke="#e7b46e" strokeLinecap="round" opacity=".85"/>
 </g>;
 if(id==='lavender')return <g stroke="#5e525b" strokeWidth=".6">
  <path d="M0 5V-20" stroke="var(--pg-leaf-mid)" strokeLinecap="round"/>
  {[-17,-12,-7,-2].map((y,i)=><g key={y} fill={fruit?i%2?'#b5a37c':'#8678a0':i%2?'#d7a6ff':shade}><ellipse cx="-2.7" cy={y} rx="3.9" ry="2.2" transform={'rotate(23 -3 '+y+')'}/><ellipse cx="2.7" cy={y+1} rx="3.8" ry="2.2" transform={'rotate(-27 3 '+y+')'}/></g>)}
 </g>;
 if(!fruit)return <g transform={id==='tomato'?'scale(.76)':'scale(.7)'}>
  <path d={petals} fill={id==='tomato'?'#f3d379':id==='olive'?'#f1e9d2':'#faece9'} stroke="#9c7659" strokeWidth=".9"/>
  <circle r="3.1" fill={id==='blueberry'?'#a4a58a':'#ebae3a'}/>
 </g>;
 return <g fill={shade} stroke={id==='blueberry'?'#3d4968':'#795141'} strokeWidth=".85">
  {id==='tomato'&&<><path d="M-8-2c-4 9 5 15 13 12 11-5 5-17 0-17Q0-6-4-7Z"/><path d="m0-9-4 1 2 1-5 1 4 3 4-3 7 2-3-4-4 1Z" fill="#527d54"/><path d="M-5 2q1-3 3-3" fill="none" stroke="#ffcfac"/></>}
  {id==='strawberry'&&<><path d="M-8-5c-6 3-1 15 6 18 5 1 13-10 11-16-2-6-7-5-9-3-2-3-5-3-8 1Z"/><path d="m-1-7 5-4-1 5 5 1-7 2-5-2-4 0 3-3Z" fill="#498768"/><path d="M-5 0v1m4 2v1m5-3v1m-8 4v1m4 1v1" stroke="#ffe1a0" strokeLinecap="round"/></>}
  {id==='blueberry'&&<><circle cx="-4.5" cy="1" r="5.6"/><circle cx="4.9" cy="-2" r="6.1"/><circle cx="3" cy="6" r="5.7"/><path d="m2 4 1-2 1 2 2 1-2 1-1 2-1-2-2-1Zm3-6 2-1-2-1-1-2-1 2-2 1 2 1 1 2Z" fill="#515d89" stroke="#9faed2" strokeWidth=".6"/></>}
  {id==='olive'&&<><path d="M-7-5c-6 3-4 11 2 12 6 0 7-7 4-11-1-2-4-2-6-1Zm9 0c-4 4-2 12 4 13 5 0 6-5 4-9-1-4-5-7-8-4Z"/><path d="M-7 0q-1-3 2-4m9 5-1 2" fill="none" stroke="#ece8bc"/></>}
 </g>;
}
export default function GardenPlant({stage=4,wilted=false,id='tomato',animate=true}){
 if(hasBotanicalEdition(id))return <GardenBotanicalEdition id={id} stage={stage} wilted={wilted} animate={animate}/>;
 if(isCollectorTree(id))return <GardenCollectorTree id={id} stage={stage} wilted={wilted} animate={animate}/>;
 const {palette}=species.get(id)||species.get('tomato');id=shapes[id]?id:'tomato';
 const shape=shapes[id];
 const css={'--pg-leaf-line':wilted?'#728054':'#466848','--pg-leaf-light':wilted?'#a39839':palette[1],'--pg-leaf-mid':wilted?'#637d36':palette[0],'--pg-vein':wilted?'#d1c997':'#e2e9ad','--pg-fruit':palette[2]};
 const select=species.get(id)?.tier==='selecta';
 const leaves=stage===1?[[68,65,-150,.62],[70,63,-33,.60]]:shape.leaves.slice(0,stage===2?3:undefined);
 return <svg className="pg-plant" data-species={id} data-grow={animate&&stage>0||undefined} style={css} viewBox="0 0 132 116" aria-hidden="true" focusable="false">
  <ellipse cx="66" cy="103" rx="34" ry="4.7" fill="#24332d" opacity=".14"/>
  <path d="M43 82h46l-6 17c-5 5-27 5-34 0Z" fill={wilted?'#c07546':select?'#389d95':'#c96438'} stroke="#744c37"/>
  <path d="M46 86h40l-4 12q-5 4-15 4l3-16Z" fill="#754735" opacity=".26"/>
  <path d="M49 91q17 7 33 0m-31 4 2 1m3 2 3 1" fill="none" stroke="#ffb688" opacity=".68"/>
  <ellipse cx="66" cy="80" rx="25" ry="6.5" fill={select?'#f4cd72':'#ed9662'} stroke="#81543f"/>
  <ellipse cx="66" cy="80" rx="21" ry="4" fill="#503021"/>
  {select&&<path d="M46 88q20 5 40 0m-35 7q14 4 29 0" fill="none" stroke="#ead6a0" strokeWidth=".9"/>}
  <path d="m52 79 3-1m16 4 3-1m8-2 2 1" stroke="#a98358" strokeLinecap="round"/>
  {stage===0?<path d="M62 79q4-4 8 0-4 3-8 0Z" fill="#c69c62" opacity=".82"/>:
  <g transform={wilted?'matrix(1 .035 -.34 .88 27.2 7.29)':undefined}>
   <g fill="none" stroke="var(--pg-leaf-mid)" strokeWidth={id==='olive'?3:2.3} strokeLinecap="round">
    <path className="pg-stem-trace" pathLength="1" d={stage===1?shape.young:shape.main}/>
    {stage>=2&&shape.branches.slice(0,stage===2?2:undefined).map((d,i)=><path key={d} className="pg-stem-trace pg-branch-trace" style={{'--pg-order':i}} pathLength="1" d={d}/>)}
   </g>
   {leaves.map(([x,y,angle,size],i)=><g key={i} transform={'translate('+x+' '+y+') rotate('+angle+') scale('+size+')'}><g className="pg-unfold-leaf" style={{'--pg-order':i}}><Leaf id={id} light={i%2===0}/></g></g>)}
   {stage>=3&&shape.caps.map(([x,y,size],i)=><g key={i} transform={'translate('+x+' '+y+') scale('+size+')'}><g className="pg-unfold-crown" style={{'--pg-order':i}}><Crown id={id} fruit={stage===4}/></g></g>)}
  </g>}
 </svg>;
}
