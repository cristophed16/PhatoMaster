import React,{useId} from 'react';

// Each engraving has its own trunk, crown architecture, ceramic and ink palette.
const designs={
 olive:{bark:['#aa8050','#624737'],ink:'#494332',colors:['#c7d24d','#a4b53f','#638c3b','#28653d'],pot:['#ce9746','#8b431f','#ffe0a1'],
  trunk:'M64 82c9-12 8-21 3-29-4-7-1-15 7-25-2 14-1 17 2 23 5 11 5 22-1 30-4 3-8 3-11 1Z',
  branches:['M72 68Q62 55 43 50l-14-3','M73 55q10-17 31-21','M70 43q-2-13-15-20','M69 55q-5-8-15-12'],
  clusters:[[29,46,1.04],[48,47,1],[103,34,.98],[78,24,1.14],[52,25,.72],[87,48,.62]]},
 jacaranda:{bark:['#a0817c','#5c444f'],ink:'#534359',colors:['#e5a8ff','#c07af0','#9b54d8','#6024a0'],pot:['#8653be','#51256f','#f0bcf9'],
  trunk:'M61 82c6-10 10-24 7-36-3-10-6-14-6-21 6 8 11 15 13 22 4 13 1 25-2 34-5 3-9 3-12 1Z',
  branches:['M70 60Q58 44 45 45 32 45 24 34','M74 50q12-16 23-14l13-12','M71 45Q68 34 59 22l-7-7','M73 46q6-14 19-20'],
  clusters:[[25,35,.91],[45,41,.86],[108,26,.93],[83,19,1.20],[51,18,.98],[67,33,.92],[98,46,.72]]},
 'copper-maple':{bark:['#b88661','#603b32'],ink:'#704439',colors:['#ffca5b','#f88e36','#df5631','#a0313b'],pot:['#b86236','#793124','#ffd183'],
  trunk:'M62 82c5-9 3-15 4-22 2-15 10-25 6-43 4 4 6 14 4 22-3 12-5 26-4 34l8 7c-6 4-12 4-18 2Z',
  branches:['M67 67Q58 49 43 46l-16-8','M71 52q11-10 23-9l15-9','M74 46Q65 33 55 30l-8-7','M75 37q14-13 21-12','M69 62q14-2 25-12'],
  clusters:[[28,38,.98],[47,46,.84],[107,34,.86],[86,19,1.13],[57,20,1.15],[72,33,1.05],[95,51,.68],[38,53,.61]]},
 'moon-bonsai':{bark:['#a2b9ab','#4f6b69'],ink:'#385955',colors:['#dcf79e','#98dcac','#49c9b4','#238478'],pot:['#247f96','#144b66','#fae2a1'],
  trunk:'M58 83c10-9 16-13 15-21-1-6-9-6-12-11-4-6-1-15 8-24 4-5 4-10 4-15 6 7 6 12 2 18-4 7-8 12-5 17 3 5 13 4 15 13 3 12-7 17-10 22-5 3-11 2-17 1Z',
  branches:['M74 64q-18-13-41-6','M69 50q18-10 41-8','M65 39q-9-12-24-8','M76 26q11-10 26-9'],
  clusters:[[29,56,.95],[48,54,.77],[104,39,1.03],[89,40,.73],[42,29,.99],[73,14,.84],[96,15,.72]]},
};
export const isCollectorTree=id=>Object.hasOwn(designs,id);
const glyph='M0-1C-5-5 2-8 3-3 8-5 9 2 3 2 6 7 0 8-2 3-7 5-9-1-3-2-6-7 0-7 0-1Z';
const maple='M0 7l-2-4-7-2 3-3-5-5 8 2 3-8 3 8 8-2-5 5 3 3-7 2-2 4Z';
const fan='M0 3Q-12 5-13-1c2-1 1-4 5-3 0-4 7-6 10-3 4-2 9 1 9 4 4 2 5 5 1 6Z';

function Cluster({id,c,ripe}){
 const [pale,mid,rich,deep]=c.colors;
 if(id==='olive')return <g>
  {[-34,-5,28,63,110,151,195,248,282].map((angle,i)=><g key={angle} transform={'rotate('+angle+')'}><path d="M0 0Q5-9 21-2 11 4 0 0Z" fill={i%2?mid:rich} stroke={c.ink} strokeWidth=".42"/><path d="M1 0l17-2" stroke={pale} strokeWidth=".58" opacity=".8"/></g>)}
  {ripe&&<g fill={pale} stroke={c.ink} strokeWidth=".64"><ellipse cx="-5" cy="4" rx="3" ry="4"/><ellipse cx="2" cy="7" rx="3.3" ry="4.6"/><ellipse cx="8" cy="3" rx="2.5" ry="3.6"/><path d="m-5 3 1-2m6 6 1-2m5-1 1-2" fill="none" stroke="#f5e9ba" strokeLinecap="round"/></g>}
 </g>;
 if(id==='jacaranda')return <g>
  <path fill={deep} opacity=".7" d="M-21 3q-1-9 7-10 4-6 12-4 10-4 18 2 8 1 8 8 2 7-7 10-5 5-12 2-9 4-18-1-8 0-8-7Z"/>
  {[[-15,1,.77],[-8,-6,.86],[0,-5,1],[9,-7,.70],[15,-1,.9],[-7,5,.83],[2,3,.87],[11,6,.7],[0,9,.6]].map(([x,y,s],i)=><g key={i} transform={'translate('+x+' '+y+') scale('+s+')'}><path d={glyph} fill={[mid,pale,rich,mid][i%4]} stroke={deep} strokeWidth=".44"/><circle r=".87" fill="#f8e4a8"/></g>)}
  {ripe&&<g stroke="#e3c190" strokeWidth=".9" strokeLinecap="round"><path d="M-6 8l1 5M8 8l2 5"/><ellipse cx="-4" cy="13.5" rx="2.5" ry="1.4" fill="#92685f"/><ellipse cx="10" cy="13.5" rx="2.8" ry="1.4" fill="#92685f"/></g>}
 </g>;
 if(id==='copper-maple')return <g>
  <path fill={deep} opacity=".75" d="M-21 2l-2-6 8-6 8 1 8-5 8 5 9-1 5 7-3 7-8 4-5 4-10-2-8 2Z"/>
  {[[-15,0,-24,.68],[-8,-6,-32,.78],[2,-6,8,.9],[13,-4,36,.69],[-8,5,-31,.7],[3,5,20,.89],[15,3,47,.64]].map(([x,y,a,s],i)=><g key={i} transform={'translate('+x+' '+y+') rotate('+a+') scale('+s+')'}><path d={maple} fill={[rich,pale,mid][i%3]} stroke={deep} strokeWidth=".85"/><path d="M0 6V-9m0 9-6-4m6 4 5-4" fill="none" stroke="#f9d393" strokeWidth=".8" opacity=".68"/></g>)}
  {ripe&&<path d="M3 9q-8-4-10-1 1 4 10 3 7 0 11-3-4-3-11 1Z" fill="#ebc081" stroke="#ad724e" strokeWidth=".7"/>}
 </g>;
 return <g>
  <path d="M-22 5c-3-3 2-6 5-6q-1-5 7-5 4-6 11-3 8-4 13 2 8 0 10 6 2 3-3 6Z" fill={deep} stroke={c.ink} strokeWidth=".56"/>
  {[[-13,0,.67],[-4,-5,.78],[6,-5,.88],[15,0,.63],[-1,1,1.05]].map(([x,y,s],i)=><path key={i} d={fan} fill={[rich,mid,pale,mid][i%4]} stroke={deep} strokeWidth=".55" transform={'translate('+x+' '+y+') scale('+s+')'}/>)}
  <path d="M-14 1l4-2m5-2 3-1m7 1 3 1m5 3 3 1" stroke="#e5efd7" strokeWidth=".75" fill="none" strokeLinecap="round" opacity=".75"/>
  {ripe&&<path d="M-8 6q2 5 4 5m13-5q-1 4-3 5" fill="none" stroke="#d8d6a0" strokeWidth="1.1" strokeLinecap="round"/>}
 </g>;
}

function Planter({id,c,grad}){
 const rect=id==='moon-bonsai'||id==='olive';
 return <>
  <ellipse cx="66" cy="104" rx="39" ry="4" fill="#232a29" opacity=".18"/>
  {rect?<g stroke={c.ink} strokeWidth=".9">
   <path d="M35 84h62l-7 15-9 2v3h-7v-2H56v2h-7v-3l-8-2Z" fill={'url(#'+grad+')'}/>
   <path d="M39 89h55m-50 7h44" stroke={c.pot[2]} opacity=".8" strokeWidth=".75"/>
   <path d="m52 92 3-2 3 2-3 2Zm12 0 3-2 3 2-3 2Zm12 0 3-2 3 2-3 2Z" fill={c.pot[2]} opacity=".79"/>
   <path d="M33 85l8-5h49l10 5-7 3H40Z" fill={c.pot[0]}/><path d="m40 85 4-3h43l6 3-6 1H46Z" fill="#504236"/>
  </g>:<g stroke={c.ink} strokeWidth=".9">
   <path d="M38 84h56l-6 14Q67 108 44 98Z" fill={'url(#'+grad+')'}/>
   <path d="M43 93q22 7 46 0" fill="none" stroke={c.pot[2]} opacity=".82"/>
   <path d="M67 90q-5 2-3 6 3 3 6 0-2-1-3-6Z" fill={c.pot[2]} strokeWidth=".45"/>
   <ellipse cx="66" cy="84" rx="29.5" ry="5.5" fill={c.pot[0]}/><ellipse cx="66" cy="84" rx="23.5" ry="2.8" fill="#51433c"/>
  </g>}
 </>;
}

export default function GardenCollectorTree({id,stage,wilted,animate}){
 const uid='pg-tree-'+useId().replace(/[^a-z0-9_-]/gi,''),original=designs[id];
 const c=wilted?{...original,colors:original.colors.map((v,i)=>['#bca958','#9b8d48','#766b3a','#57592f'][i])}:original;
 const scale=stage===1?.4:stage===2?.72:1;
 const clusters=stage===1?c.clusters.slice(2,3):stage===2?c.clusters.slice(0,4):c.clusters;
 return <svg className="pg-plant pg-collector-tree" data-species={id} data-grow={animate&&stage>0||undefined} aria-hidden="true" focusable="false" viewBox="0 0 132 116">
  <defs><linearGradient id={uid+'pot'} x1="0" x2="1" y1=".2" y2=".9" gradientUnits="objectBoundingBox"><stop stopColor={c.pot[0]}/><stop offset=".52" stopColor={c.pot[1]}/><stop offset="1" stopColor={c.pot[0]}/></linearGradient>
   <linearGradient id={uid+'bark'}><stop stopColor={c.bark[0]}/><stop offset="1" stopColor={c.bark[1]}/></linearGradient></defs>
  <Planter id={id} c={c} grad={uid+'pot'}/>
  {stage===0?<path d="M63 84q4-3 7 0-3 2-7 0Z" fill={c.pot[2]}/>:
   <g transform={'translate(66 84) '+(wilted?'skewX(-17) scale('+scale+' '+(.89*scale)+')':'scale('+scale+')')+' translate(-66 -81)'}>
    <g className="pg-tree-trunk">
     <path d={c.trunk} fill={'url(#'+uid+'bark)'} stroke={c.ink} strokeWidth="1" strokeLinejoin="round"/>
     <path d="M66 80q8-13 6-23" fill="none" stroke={c.bark[0]} strokeWidth="1.3" opacity=".78" strokeLinecap="round"/>
    </g>
    <g stroke={c.bark[1]} fill="none" strokeWidth={stage>=3?3:2.2} strokeLinecap="round">
     {c.branches.slice(0,stage===1?2:undefined).map((d,i)=><path key={d} d={d} pathLength="1" className="pg-stem-trace pg-branch-trace" style={{'--pg-order':i}}/>)}
    </g>
    {clusters.map(([x,y,s],i)=><g key={i} transform={'translate('+x+' '+y+') scale('+s+')'}>
     <g className="pg-unfold-crown" style={{'--pg-order':i}}><Cluster id={id} c={c} ripe={stage===4}/></g>
    </g>)}
   </g>}
 </svg>;
}
