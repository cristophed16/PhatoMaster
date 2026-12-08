import React,{useId} from 'react';
import GardenBranch from './GardenBranch.jsx';
import GardenBotanicalEdition,{hasBotanicalEdition} from './GardenBotanicalEdition.jsx';
import GardenCollectorTree,{isCollectorTree} from './GardenCollectorTree.jsx';
import {GARDEN_SPECIES} from '../core/gardenNursery.js';
import BotanicalPlant,{hasBotanicalSpecies} from './botanical/BotanicalPlant.jsx';

const species=new Map(GARDEN_SPECIES.map(s=>[s.id,s]));
// Stem paths start in the soil; leaf coordinates and angles grow from each joint.
const shapes={
 tomato:{
  axes:[[66,81,59,62,75,47,77,16,4.8],[65,68,65,62,50,58,40,53,3.8],[68,56,80,53,90,43,95,40,3.2],[73,42,64,40,61,28,53,25,2.5],[56,60,58,52,53,51,50,47,1.9],[80,50,81,48,87,48,87,51,1.5],[91,43,94,42,95,45,97,47,1.4]],
  young:[66,81,62,74,76,67,73,53,3.6],sprout:[[68,66,-147,.54],[72,59,-19,.61]],
  leaves:[[55,60,-143,1.15],[78,51,-27,.94],[70,41,-130,.9],[94,41,14,.67],[76,28,-17,.69],[65,68,28,.86],[58,58,202,.53]],
  caps:[[50,47,.77],[87,51,.83],[76,20,.85],[97,47,.59]],
 },
 strawberry:{
  axes:[[66,81,65,64,60,48,57,36,3.5],[65,81,62,70,46,74,37,57,3.9],[67,81,75,69,91,71,94,56,3.7],[69,81,68,67,67,58,76,48,2.7],[52,69,51,62,45,57,48,66,1.8],[82,69,83,66,86,64,84,69,1.6],[69,76,52,78,40,82,24,78,2.2]],
  young:[66,81,65,74,53,69,57,59,3],sprout:[[58,64,-147,.64],[58,59,-27,.65]],
  leaves:[[41,61,-165,1.0],[90,59,-12,1.02],[58,41,-100,1.04],[76,53,-43,.77],[30,78,-171,.60],[71,71,11,.64]],
  caps:[[48,66,.76],[84,69,.7],[70,49,.55]],
 },
 lavender:{
  axes:[[66,81,65,64,60,38,68,21,3.2],[63,81,59,64,46,53,48,37,3.1],[69,81,74,61,92,53,91,36,3.2],[68,81,63,59,80,51,80,32,2.7],[60,78,46,70,39,61,36,49,2.0],[72,77,86,71,98,63,102,49,2.0]],
  young:[66,81,63,75,62,62,68,55,2.7],sprout:[[64,68,-148,.57],[65,63,-21,.64]],
  leaves:[[60,72,-148,.9],[73,69,-21,.87],[51,60,-157,.84],[79,57,-27,.78],[63,51,-145,.67],[87,49,-27,.58],[55,66,210,.72],[91,63,14,.55]],
  caps:[[48,37,.87],[68,21,1],[80,32,.78],[91,36,.91],[36,49,.66],[102,49,.68]],
 },
 sunflower:{
  axes:[[65,81,64,64,70,45,68,23,5.8],[66,69,61,64,51,66,44,54,3.5],[67,56,82,58,98,50,102,40,3.2],[67,45,54,44,43,45,36,40,2.8],[65,74,77,74,87,64,90,61,2.9]],
  young:[66,81,62,69,70,63,70,53,3.8],sprout:[[67,65,-148,.55],[70,59,-22,.70]],
  leaves:[[51,61,-154,1.20],[78,50,-23,1.15],[61,37,-147,.74],[84,65,0,.86],[67,69,155,.72]],
  caps:[[36,40,.66],[102,40,.72],[68,23,1.2]],
 },
 blueberry:{
  axes:[[65,81,60,61,75,45,77,23,5.8],[65,74,60,58,48,53,34,44,4.7],[66,65,76,62,89,51,101,42,4.4],[72,44,68,34,62,33,54,22,3.3],[51,55,47,57,42,54,43,55,2.3],[85,55,89,62,83,62,87,58,2.5],[65,35,62,33,61,31,63,32,1.6],[96,46,100,50,99,41,99,46,1.4]],
  young:[66,81,61,74,71,62,72,54,3.6],sprout:[[68,64,-157,.62],[71,59,-23,.66]],
  leaves:[[57,62,-151,.91],[44,50,-154,.80],[80,58,-21,.94],[93,47,-16,.82],[62,34,-139,.89],[73,34,-68,.77],[65,66,150,.68],[53,54,-114,.59],[84,54,-46,.61]],
  caps:[[43,55,.87],[87,58,.98],[63,32,.68],[99,46,.72]],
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
const ray='M0-5C-4-9-3.5-15 0-19C2-17 4.3-10 1.8-6Z';

function Leaf({id,light}){
 const d=leafShapes[id];
 const pale=light?'var(--pg-leaf-light)':'var(--pg-leaf-mid)';
 const piece=<><path d={d} fill={pale} stroke="var(--pg-leaf-line)" strokeWidth=".66" strokeLinejoin="round"/><path d="M1 0Q10-2 20-6" fill="none" stroke="var(--pg-vein)" strokeWidth=".7" opacity=".72"/></>;
 return id==='strawberry'?<g><g transform="rotate(-35) scale(.72)">{piece}</g><g transform="rotate(43) scale(.74)">{piece}</g>{piece}</g>:piece;
}
function Crown({id,fruit}){
 const shade='var(--pg-fruit)';
 if(id==='sunflower')return fruit?<g data-sunflower-head="open">
  {Array.from({length:14},(_,i)=><path key={i} d={ray} transform={'rotate('+(i*360/14)+')'} fill={i%3===0?'#e9a42a':'#ffd147'} stroke="#9f6528" strokeWidth=".42"/>)}
  {Array.from({length:12},(_,i)=><path key={i} d={ray} transform={'rotate('+(i*30+12)+') scale(.78)'} fill={i%2===0?'#ffde65':'#ffbb2b'} stroke="#c58829" strokeWidth=".42"/>)}
  <circle r="8.9" fill="#90572b" stroke="#e3a64c" strokeWidth="1.3"/>
  <circle r="7.5" fill="#603e2b"/>
  {Array.from({length:24},(_,i)=>{
   const a=i*2.39996,r=1.41*Math.sqrt(i+.5);
   return <ellipse key={i} cx={r*Math.cos(a)} cy={r*Math.sin(a)} rx=".60" ry=".81" fill={i%4===0?'#f0c06d':i%2===0?'#b77e49':'#98704d'} />;
  })}
 </g>:<g data-sunflower-head="bud">
  <path d="M0 1C-7-1-8-7-7-13c3 0 5 2 6 4 2-3 5-4 7-4C8-6 6-1 0 1Z" fill="#295d3e" stroke="#1d4c35" strokeWidth=".7"/>
  <path d="M0-3c-3-3-4-6-3-11 1-2 2-3 3-4 2 2 4 6 4 9 0 2-2 5-4 6Z" fill="#acb84a" stroke="#5a7841" strokeWidth=".55"/>
  <path d="M-5-10c0 4 2 7 5 10 4-3 5-6 5-10C3-9 1-7 0-5c-1-2-3-4-5-5Z" fill="#63934d" stroke="#2d6747" strokeWidth=".64"/>
  <path d="M0-14v3" stroke="#e6c75c" strokeWidth="1.05" strokeLinecap="round"/>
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
 if(hasBotanicalSpecies(id))return <BotanicalPlant id={id} stage={stage} wilted={wilted} animate={animate}/>;
 if(hasBotanicalEdition(id))return <GardenBotanicalEdition id={id} stage={stage} wilted={wilted} animate={animate}/>;
 if(isCollectorTree(id))return <GardenCollectorTree id={id} stage={stage} wilted={wilted} animate={animate}/>;
 return <GardenHerb id={id} stage={stage} wilted={wilted} animate={animate}/>;
}
function GardenHerb({id,stage,wilted,animate}){
 const uid='pg-pot-'+useId().replace(/[^a-z0-9_-]/gi,'');
 const {palette}=species.get(id)||species.get('tomato');id=shapes[id]?id:'tomato';
 const shape=shapes[id];
 const css={'--pg-leaf-line':wilted?'#728054':'#3c6847','--pg-leaf-light':wilted?'#a39839':palette[1],'--pg-leaf-mid':wilted?'#637d36':palette[0],'--pg-vein':wilted?'#d1c997':'#e2e9ad','--pg-fruit':palette[2]};
 const select=species.get(id)?.tier==='selecta';
 const leaves=stage===1?shape.sprout:shape.leaves.slice(0,stage===2?4:undefined);
 const glaze={tomato:['#f19150','#d56b38','#9d3f2d'],strawberry:['#f68572','#d85458','#9b3b4c'],lavender:['#ba98dc','#9061ba','#634488'],sunflower:['#70c6ab','#358e82','#226070'],blueberry:['#6695ce','#536ba9','#39497a']}[id];
 const stem=id==='blueberry'?'#806946':id==='strawberry'?'#659447':palette[0];
 const axes=stage===1?[shape.young]:shape.axes.slice(0,stage===2?4:undefined);
 const canopy=id==='sunflower'&&stage===3?'translate(6.6 8.1) scale(.9)':undefined;
 return <svg className="pg-plant" data-species={id} data-grow={animate&&stage>0||undefined} style={css} viewBox="0 0 132 116" aria-hidden="true" focusable="false">
  <defs><linearGradient id={uid}><stop stopColor={glaze[2]}/><stop offset=".37" stopColor={glaze[1]}/><stop offset=".55" stopColor={glaze[0]}/><stop offset="1" stopColor={glaze[2]}/></linearGradient></defs>
  <ellipse cx="66" cy="103" rx="34" ry="4.7" fill="#24332d" opacity=".14"/>
  <path d="M43 82h46l-6 17c-5 5-27 5-34 0Z" fill={'url(#'+uid+')'} stroke={glaze[2]}/>
  <path d="M46 86h40l-4 12q-5 4-15 4l3-16Z" fill="#754735" opacity=".26"/>
  <path d="M49 91q17 7 33 0m-31 4 2 1m3 2 3 1" fill="none" stroke="#ffb688" opacity=".68"/>
  <ellipse cx="66" cy="80" rx="25" ry="6.5" fill={select?'#f4cd72':glaze[0]} stroke={glaze[2]}/>
  <ellipse cx="66" cy="80" rx="21" ry="4" fill="#503021"/>
  {select&&<path d="M46 88q20 5 40 0m-35 7q14 4 29 0" fill="none" stroke="#ead6a0" strokeWidth=".9"/>}
  <path d="m52 79 3-1m16 4 3-1m8-2 2 1" stroke="#a98358" strokeLinecap="round"/>
  {stage===0?<path d="M62 79q4-4 8 0-4 3-8 0Z" fill="#c69c62" opacity=".82"/>:
  <g transform={wilted?'matrix(1 .035 -.34 .88 27.2 7.29)':undefined}><g transform={canopy}>
   {axes.map((curve,i)=><GardenBranch key={i} curve={curve} base={wilted?'#7a793d':stem} shade={id==='blueberry'?'#554a34':'#375d3c'} light={id==='blueberry'?'#ba9c69':'#aacc75'} order={i}/>)}
   {leaves.map(([x,y,angle,size],i)=><g key={i} transform={'translate('+x+' '+y+') rotate('+angle+') scale('+size+')'}><g className="pg-unfold-leaf" style={{'--pg-order':i}}><Leaf id={id} light={i%2===0}/></g></g>)}
   {stage>=3&&shape.caps.map(([x,y,size],i)=><g key={i} transform={'translate('+x+' '+y+') scale('+size+')'}><g className="pg-unfold-crown" style={{'--pg-order':i}}><Crown id={id} fruit={stage===4}/></g></g>)}
  </g></g>}
 </svg>;
}
