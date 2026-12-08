import React,{useId} from 'react';
import GardenBranch from './GardenBranch.jsx';
import {woodyAxes} from './garden-woody-plates.js';

// Ink, bright edge, midtone, underside, glaze and inlay. All paths are original.
const plates={
 tulip:{colors:['#26553d','#ff8094','#e63056','#a4174c','#d34162','#ffd6bd'],type:'cup',leaf:'blade',stems:[[46,44,.9],[68,23,1.08],[86,48,.82]]},
 iris:{colors:['#214e54','#a4c0ff','#546ce3','#32388c','#226db9','#b5e5ff'],type:'iris',leaf:'blade',stems:[[43,43,.82],[65,25,1.10],[90,48,.82]]},
 aloe:{colors:['#1e6252','#ffb866','#ff7150','#c14931','#dd7641','#ffe49c'],type:'torch',leaf:'succulent',stems:[[59,30,.85],[81,46,.64]]},
 jade:{colors:['#19583e','#b7ea83','#56b34a','#268b56','#187c66','#ffcf8d'],type:'star',leaf:'coin',stems:[[39,48,.7],[62,29,.93],[85,37,.84],[93,54,.70]]},
 dahlia:{colors:['#244f3a','#ffadc7','#ed436f','#a91f55','#bd335c','#ffd49d'],type:'radial',leaf:'lobed',stems:[[44,47,.72],[66,24,1.1],[92,44,.77]]},
 bougainvillea:{colors:['#325b37','#ffc1e4','#f140a8','#a7257f','#4c8c78','#ffe1ad'],type:'bract',leaf:'vine',stems:[[32,49,.83],[42,30,.79],[61,18,.96],[84,23,.90],[103,38,.85],[88,54,.77]]},
 camellia:{colors:['#154b3e','#fff0cf','#ff8b9e','#cb395e','#447ea9','#ffd7b2'],type:'rose',leaf:'broad',stems:[[39,45,.85],[67,24,1.10],[95,44,.85],[73,55,.69]]},
 hydrangea:{colors:['#21615b','#a6e7ff','#59a4fe','#5166c8','#4f7ac3','#d4eaff'],type:'cluster',leaf:'broad',stems:[[40,43,.90],[66,26,1.1],[92,42,.96]]},
 magnolia:{colors:['#67453d','#ffe6ed','#ee8db6','#9f4d88','#a74786','#ffd1a1'],type:'magnolia',leaf:'broad',tree:'M62 85c1-16 5-27 8-35s0-19-4-30c13 10 12 24 9 33-3 11-5 19 1 32Z',stems:[[28,50,.69],[43,29,.83],[71,17,.9],[98,35,.87],[104,56,.68]]},
 ginkgo:{colors:['#625032','#ffe58a','#ffbd32','#d38425','#c7782c','#ffdf85'],type:'fan',leaf:'fan',tree:'M61 85Q65 65 65 52t4-42q8 12 4 32t2 43Z',stems:[[35,50,.78],[45,34,.83],[63,17,.81],[79,24,.90],[95,41,.83],[104,56,.65],[58,50,.74],[79,56,.76]]},
 baobab:{colors:['#546141','#b5e557','#54b748','#238855','#227e70','#ffe18b'],type:'plateau',leaf:'broad',tree:'M51 85c9-14 5-30 6-42s5-20 8-29c3 17 6 23 11 30 2 14-4 26 6 42q-17 5-31-1Z',stems:[[23,40,.70],[40,30,.96],[63,23,1.08],[87,27,1.05],[108,39,.81],[79,43,.77],[44,47,.78]]},
 ceibo:{colors:['#554338','#ffc692','#f75351','#ab2644','#c43845','#ffd371'],type:'ceibo',leaf:'broad',tree:'M59 85c6-12 3-25 7-40s6-20 7-31c7 13 1 24-1 34s-3 26 8 36Z',stems:[[25,45,.8],[40,36,.84],[60,22,1.0],[84,25,1.05],[106,37,.84],[92,51,.75],[48,56,.63],[73,43,.75]]},
 willow:{colors:['#315850','#b9f3ce','#5bd7ad','#237f83','#227ca3','#d3faf2'],type:'cascade',leaf:'blade',tree:'M58 85c2-12 7-26 10-39 4-13-4-19-6-29 14 5 18 17 14 31s-8 26 3 37Z',stems:[[24,42,.84],[38,31,.9],[56,23,.92],[78,20,1.0],[97,27,.94],[111,37,.72],[85,42,.81]]},
 phoenix:{colors:['#743648','#fff186','#ff8f35','#e74745','#763552','#ffdb7d'],type:'feather',leaf:'lobed',tree:'M60 85c10-16 13-23 7-32-7-8-10-13-6-20 4-8 14-10 16-26 7 12 2 22-5 29-4 6 2 9 7 14 9 10 6 24-1 35Z',stems:[[22,43,.86],[37,30,.96],[53,23,.89],[76,23,1],[95,25,.92],[113,41,.78],[87,50,.77],[50,51,.79]]}
};
export const hasBotanicalEdition=id=>Object.hasOwn(plates,id);
const disk='M0 5c-12 0-18-8-14-15 4 1 6 2 9 7 2-7 7-10 12-10 0 5-1 8-3 10 4-4 8-5 12-4 0 9-6 14-16 12Z';
const pointed='M0 0C8-13 21-14 35-6 29 4 14 14 0 0Z';
const scallop='M0 0q2-9 7-7 1-7 8-5 5-6 11-2l9 4-4 6q-1 4-5 3-2 6-8 3-4 6-8 2Z';
const fan='M0 6Q-8 2-14-4q1-4 5-4 2-4 7-3 4-4 8-1 5-1 7 4 3 1 3 5Q10 3 0 6Z';
const paletteLeaves=['#359954','#58bb50','#8dcc56'];
const seeds=[[ -5,3],[4,0],[0,6]];
const leavesByType={
 blade:'M0 0Q9-15 38-32 15-7 0 0Z',succulent:'M0 0Q7-25 29-40c3-5 7-4 6 1C31-21 18-7 0 0Z',
 coin:'M0 0q3-15 18-17c15-2 19 7 13 14-4 5-16 11-31 3Z',vine:'M0 0Q-3-9 7-12q11-1 23 3C24 4 12 11 0 0Z',
 lobed:scallop,broad:pointed,fan:'M0 0Q11-16 30-15q9 9-2 15-15 10-28 0Z'
};
// Axes and leaf attachments follow different habits: basal rosettes, upright
// flowering stems, trailing shrubs, and woody species with secondary forks.
const herbs={
 tulip:{axes:[[65,84,62,65,65,43,68,23,4.1],[61,84,62,68,47,59,46,44,2.7],[71,84,78,72,87,64,86,48,2.9]],leaves:[[65,78,-106,1.3],[67,66,-3,1.16],[56,71,-116,.88],[78,70,11,.75]]},
 iris:{axes:[[65,84,67,64,59,49,65,25,4],[58,84,53,59,39,58,43,43,3.1],[72,84,74,72,96,64,90,48,2.8]],leaves:[[55,81,-107,1.32],[66,82,-84,1.47],[72,81,4,1.41],[66,77,-16,1.22],[58,82,-115,1.07]]},
 aloe:{axes:[[62,82,65,62,54,54,59,30,3.6],[70,81,71,68,83,63,81,46,2.1]],leaves:[[63,83,-123,1.13],[66,83,-107,1.14],[66,82,-78,1.30],[67,83,-50,1.02],[67,83,-27,1.27],[69,83,-12,1.05],[70,82,9,1.24],[61,81,-145,1.04]]},
 jade:{axes:[[64,84,62,69,69,44,62,29,7],[64,70,53,65,45,64,39,48,5],[65,61,72,53,87,55,85,37,5],[77,58,86,61,90,60,93,54,3]],leaves:[[49,62,-154,.92],[54,63,7,.66],[61,44,-143,.96],[64,47,27,.73],[86,49,-51,.88],[83,54,52,.8],[91,59,20,.70],[68,66,34,.86],[60,71,-142,.66]]},
 dahlia:{axes:[[66,84,70,65,59,46,66,24,4.7],[65,70,56,68,47,62,44,47,3.1],[66,57,78,48,86,51,92,44,3.4],[58,66,49,66,42,68,35,59,2]],leaves:[[64,72,-143,.94],[67,62,10,1.0],[53,64,-152,.85],[82,50,-19,.72],[63,51,-125,.81],[67,74,36,.8]]},
 bougainvillea:{axes:[[66,84,60,74,74,61,61,18,5.5],[66,75,54,67,43,63,32,49,4.1],[51,63,43,54,44,45,42,30,3],[67,60,85,65,91,59,88,54,3.1],[67,47,77,36,80,36,84,23,4],[77,39,86,41,95,47,103,38,3.5],[39,58,30,56,24,65,22,68,1.9],[95,43,105,47,108,52,109,64,2]],leaves:[[60,73,-143,.77],[47,62,-156,.67],[42,45,-129,.77],[66,49,36,.89],[73,37,-49,.72],[88,45,20,.76],[101,47,41,.73],[88,58,18,.68]]},
 camellia:{axes:[[65,84,69,70,62,50,67,24,6],[66,71,55,64,43,59,39,45,4.3],[67,66,79,56,88,60,95,44,4.8],[68,70,72,64,69,61,73,55,2.8],[51,63,44,59,36,64,31,60,2.0],[78,60,85,63,95,68,100,63,2.3]],leaves:[[64,74,-151,1],[69,67,17,1],[52,62,-151,.94],[39,55,-102,.80],[66,49,-138,.87],[93,53,18,.85],[72,48,-23,.77],[94,67,43,.75]]},
 hydrangea:{axes:[[64,84,66,65,63,49,66,26,4.8],[62,81,57,68,47,63,40,43,3.8],[69,82,75,72,86,67,92,42,4.2],[59,70,47,64,35,72,31,66,2],[78,71,93,70,103,65,106,58,2.3]],leaves:[[64,76,-144,1.1],[72,76,18,1.01],[51,67,-148,.94],[84,65,12,.95],[62,54,-113,.83],[78,67,-40,.88],[76,78,32,.90]]},
};
const treeLeaves={
 magnolia:['#348047','#579653','#9ac16c'],ginkgo:['#d08924','#e1ab2f','#f0cf5c'],
 baobab:['#36854a','#61b95b','#a0cb55'],ceibo:['#2f7647','#499750','#83bc62'],
 willow:['#358683','#5bb499','#9dd5ad'],phoenix:['#a94146','#e6713c','#efb141']
};
const leafClusters=[[-8,4,-142,.45],[8,-2,-25,.51],[2,3,25,.40],[-1,-2,-109,.42]];
function Leaf({c,index,id}){
 const greens=treeLeaves[id]??(id==='aloe'?['#279967','#53aa78','#90c794']:id==='jade'?['#268955','#4dae69','#8bc959']:paletteLeaves);
 const color=greens[index%3];
 return <><path d={leavesByType[c.leaf]} fill={color} stroke={c.colors[0]} strokeWidth=".85" strokeLinejoin="round"/><path d={c.leaf==='blade'||c.leaf==='succulent'?'m1-1 29-27':'M2 0q12-5 25-7'} fill="none" stroke="#d0e98d" strokeWidth=".8" opacity=".75"/></>;
}
function Flower({c,mature}){
 const [ink,light,mid,shade]=c.colors;
 switch(c.type){
 case 'cup':return <g stroke={ink} strokeWidth=".7"><path d="M-14-9q0-10 6-9 3-1 8 4 5-7 10-5 5 2 5 10L11 4Q1 12-9 6Z" fill={mid}/><path d="M-13-12q10 0 13 16 2-11 12-17Q15 2 9 6 2 14-8 6Z" fill={shade}/><path d="M-11-12q3 2 7 9m11-11q2-1 3-2" stroke={light} strokeWidth="1.4" fill="none" strokeLinecap="round"/></g>;
 case 'iris':return <g stroke={shade} strokeWidth=".75"><path d="M0 1c-7-4-14-6-13-13 4-8 9-3 13 3 2-12 10-14 14-7 0 5-4 10-10 15Z" fill={light}/><path d="M0-5c-1 5-15 1-17 9-2 7 11 7 17-1 1 9 14 10 17 4 2-5-6-10-13-9Z" fill={mid}/><path d="m-9 4 8-4 9 4m-8-4 2-5" stroke={mature?'#ffd154':'#f9efe1'} fill="none" strokeWidth="1.8"/></g>;
 case 'torch':return <g>{[-16,-11,-6,-1,4].map((y,i)=><g key={y} fill={i%2===0?mid:shade} stroke={ink} strokeWidth=".52"><path d="M-2-2q-7-3-8-1 0 4 8 6 4 1 4-2 7-2 8-5-2-2-8 1Z" transform={'translate(0 '+y+') scale('+(1+i*.06)+')'}/><circle r="1" cy={y+1} fill={light}/></g>)}</g>;
 case 'star':case 'bract':return <g>{[[-8,2],[0,-6],[9,2],[0,6]].map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}><path d={c.type==='star'?'M0-5 2-2 6-2 3 1 4 5 0 3-4 5-3 1-6-2-2-2Z':'M0 0Q-9-10-1-9 4-12 4-4 14-4 9 2q-1 6-7 2-5 7-7 1-5-1 5-5Z'} fill={(i%2?light:mid)} stroke={shade} strokeWidth=".55"/><circle r="1.3" fill="#fff3b1"/></g>)}</g>;
 case 'radial':return <g>{Array.from({length:12},(_,i)=><path key={i} transform={'rotate('+i*30+')'} d="M0 2Q-10-8 0-17 9-7 0 2Z" fill={i%2?mid:shade} stroke={light} strokeWidth=".52"/>)}{Array.from({length:8},(_,i)=><path key={i} transform={'rotate('+i*45+')'} d="M0 0Q-6-5 0-11 6-5 0 0Z" fill={i%2?light:mid}/>)}<circle r="3" fill="#f7bb70"/></g>;
 case 'rose':return <g>{[16,12,8,4].map((r,i)=><path key={r} d="M0-14q5-5 10 2 9 1 7 8 6 7-1 11-1 9-9 8-7 6-12 2-9 1-9-6-7-3-4-10-3-8 4-11 3-7 14-4Z" transform={'rotate('+i*28+') scale('+r/17+')'} fill={[shade,mid,light,mid][i]} stroke={shade} strokeWidth=".55"/>)}<circle r="2.6" fill="#ffc270"/></g>;
 case 'cluster':return <g><ellipse rx="19" ry="13" fill={shade}/>{[[-13,0],[-8,-7],[0,-8],[9,-7],[14,-1],[-10,6],[-3,1],[4,2],[10,6],[-2,8]].map(([x,y],i)=><g key={i} transform={'translate('+x+' '+y+')'}><path d="M-1-1q-7 0-4-4 3-4 6 1 4-6 7-2 3 4-3 6 5 2 2 5-3 4-6-1-2 6-6 3-3-3 2-6Z" fill={i%3===0?light:mid} stroke={shade} strokeWidth=".65"/><circle r="1.08" fill="#fff0a0"/></g>)}</g>;
 case 'magnolia':case 'ceibo':return <g stroke={shade} strokeWidth=".63">{[-56,-32,-12,14,38,60].map((angle,i)=><path key={angle} d={c.type==='ceibo'?'M0 4C-5-2-8-14-1-19c2 8 8 9 6 15Z':'M0 4C-10-5-7-17 0-19C8-17 9-5 0 4Z'} transform={'rotate('+angle+')'} fill={[light,mid,shade,mid,light,mid][i]}/>)}<path d={disk} transform="scale(.69 .54)" fill={mid}/><ellipse rx="4" ry="2.6" fill="#e4a44a"/></g>;
 case 'fan':return <g>{[-35,17,64].map((ang,i)=><g key={ang} transform={'rotate('+ang+') translate(4 -6)'}><path d="M0 9Q4 6 0 4" stroke={shade} strokeWidth=".8" fill="none"/><path d={fan} fill={i%2?light:mid} stroke={shade} strokeWidth=".68"/><path d="M0 5-8-6m8 11V-8m0 13L9-5" fill="none" stroke={shade} strokeWidth=".77"/></g>)}</g>;
 case 'plateau':return <g>
  <path d="M-25 4c-2-4 3-7 8-8 2-4 7-8 13-6 4-5 11-5 15-1 6-1 13 4 13 8 6 2 5 6 1 7-4 2-9 0-13 4-4 0-9-3-14-1-6 2-9-2-13-1-5 1-9 1-10-2Z" fill={shade} stroke={ink} strokeWidth=".8"/>
  {[[-18,-1,.71],[-9,-5,.86],[0,-8,.90],[10,-6,.86],[18,0,.73],[-14,4,.66],[-3,2,1],[9,3,.91]].map(([x,y,k],i)=><path key={i} d="M-7 3q-3-3 3-5 3-5 8-3 6 2 6 5-1 3-7 2-6 4-10 1Z" transform={'translate('+x+' '+y+') scale('+k+')'} fill={i===2||i===3?light:mid} opacity={i>4?.82:1}/>)}
  <path d="M-12-4q3-2 7-2m6-6 5 1m9 3 2 2" stroke="#d2e775" strokeLinecap="round" fill="none" strokeWidth=".8"/>
 </g>;
 case 'cascade':return <g>
  <path d="M-19 6C-14-5-7-9 1-6 9-9 17-1 20 7" fill="none" stroke={mid} strokeWidth="2.2" strokeLinecap="round"/>
  {[[-14,0,-7,19],[-9,-3,-5,23],[-4,-4,-5,17],[1,-5,1,27],[6,-5,8,20],[11,-2,10,25],[15,1,9,16]].map(([x,y,w,h],i)=><g key={i} transform={'translate('+x+' '+y+')'}>
   <path d={'M0 0C'+w+' 6 '+w+' 13 '+(w*.7)+' '+h} fill="none" stroke={i%2?light:shade} strokeWidth=".7"/>
   {[.30,.49,.68,.84].map((m,j)=><path key={j} d="M0 0C-2 2-3 6-2 10 1 6 2 2 0 0Z" fill={j%2?mid:light} stroke={shade} strokeWidth=".36" transform={'translate('+(w*m)+' '+(h*m)+') rotate('+((i+j)%2?19:-16)+')'}/>)}
  </g>)}
 </g>;
 default:return <g stroke={shade} strokeWidth=".68">
  {[-65,-40,-14,10,36,61].map((r,i)=><path key={r} d="M0 4C-7 2-9-10 2-21 0-13 10-9 4-4l1 5Z" transform={'rotate('+r+')'} fill={[shade,mid,light,mid,shade,light][i]}/>)}
  <path d="M-4 2Q-7-4 0-11q-1 5 3 7 6 4 0 8Z" fill={light}/>
  {mature&&<path d="m-16 6-2 4m29-10 3-5m-2 14 2 2" stroke="#ffeb93" strokeLinecap="round" strokeWidth="1.2"/>}
 </g>;
 }
}

export default function GardenBotanicalEdition({id,stage,wilted,animate}){
 const base=plates[id],uid='pg-vivid-'+useId().replace(/[^a-z0-9_-]/gi,'');
 const c=wilted?{...base,colors:[base.colors[0],'#e9cb73','#b7884d','#895d3a',...base.colors.slice(4)]}:base;
 const [ink,light,mid,shade,pot,trim]=c.colors;
 const woody=Boolean(c.tree),singular=['baobab','ceibo','willow','phoenix'].includes(id);
 const factor=stage===1?.50:stage===2?.75:1;
 const herb=herbs[id],axes=woody?woodyAxes[id]:herb.axes;
 const branches=stage===1?c.stems.slice(Math.floor(c.stems.length/2),Math.floor(c.stems.length/2)+1):stage===2?c.stems.filter((_,i)=>i%2===0):c.stems;
 const sprout=id==='aloe'||id==='iris'?herb.leaves.filter((_,i)=>i%2===0):herb?.leaves.slice(0,3);
 const visibleAxes=stage===1?(woody?axes.slice(2,3):c.leaf==='succulent'?[]:axes.slice(0,1)):stage===2?axes.slice(0,Math.min(5,axes.length)):axes;
 const bark=id==='willow'?'#7d9679':id==='phoenix'?'#9e535c':id==='baobab'?'#a88865':'#a97a56';
 const barkShade=id==='willow'?'#3f5b4c':id==='phoenix'?'#693647':'#634536';
 return <svg className="pg-plant" data-species={id} data-grow={animate&&stage>0||undefined} aria-hidden="true" focusable="false" viewBox="0 0 132 116">
  <defs>
   <linearGradient id={uid} x1="0%" x2="100%" y1="0%" y2="66%"><stop stopColor={pot}/><stop offset=".31" stopColor={pot}/><stop offset="1" stopColor={shade}/></linearGradient>
   <linearGradient id={uid+'-wood'} x1="0%" x2="100%"><stop stopColor={barkShade}/><stop offset=".32" stopColor={bark}/><stop offset=".5" stopColor={bark}/><stop offset="1" stopColor={barkShade}/></linearGradient>
  </defs>
  <ellipse cx="66" cy="105" rx="36" ry="4.2" fill="#242d2a" opacity=".29"/>
  <g stroke={ink} strokeWidth="1" strokeLinejoin="round">
   <path fill={'url(#'+uid+')'} d={singular?'M33 84h66l-4 10-10 7-3 3H50l-3-3-10-7Z':woody?'M37 84h58l-5 15q-24 8-48 0Z':'M41 84h50l-7 16q-19 5-36 0Z'}/>
   <path d={singular?'M39 92q26 8 54 0m-49 6q21 5 45 0':'M46 90q20 7 40 0m-36 7q15 4 31 0'} fill="none" stroke={trim} strokeWidth="1.1"/>
   {singular&&<path d="m61 94 5-3 5 3-5 3Z" fill={trim} stroke={ink} strokeWidth=".8"/>}
   <ellipse cx="66" cy="84" rx={singular?33:woody?30:27} ry="5.8" fill={pot}/><ellipse cx="66" cy="84" rx={singular?26:22} ry="3.2" fill="#49352b"/>
   <path d="M45 84q21-7 42 0" fill="none" stroke={trim} opacity=".8"/>
  </g>
  {stage===0?<path d="M62 84q4-4 8 0-4 3-8 0Z" fill={trim}/>:
  <g transform={'translate(66 84) '+(wilted?'skewX(-16) scale('+factor+' '+(.89*factor)+')':'scale('+factor+')')+' translate(-66 -84)'}>
   {woody&&<g className="pg-tree-trunk">
    <path d={c.tree} fill={'url(#'+uid+'-wood)'} stroke={ink} strokeWidth=".76"/>
    <path d={id==='baobab'?'M60 84C63 68 61 56 64 42m7 41q-3-15 .4-26m-16 19 2-8':id==='phoenix'?'M65 83q13-21 2-34-8-10-1-17m7 51q9-18 2-27':'M65 83C69 73 66 65 70 55m-1 24q5-9 4-18'} stroke={id==='willow'?'#b5c59a':'#d5aa77'} opacity=".83" fill="none" strokeWidth="1.0" strokeLinecap="round"/>
    {stage>1&&<path d="M65 81q-7 4-12 3m20-2q5 2 8 1" stroke={bark} fill="none" strokeWidth="1.8" strokeLinecap="round"/>}
   </g>}
   {visibleAxes.map((curve,i)=><GardenBranch key={i} curve={curve} base={woody?bark:c.leaf==='coin'?'#68904a':'#438650'} shade={woody?barkShade:ink} light={woody?'#d6a77d':'#a7ce76'} order={i}/>)}
   {!woody&&(stage===1?sprout:herb.leaves).map(([x,y,r,size],i)=><g key={i} transform={'translate('+x+' '+y+') rotate('+r+') scale('+size+')'}>
    <g className="pg-unfold-leaf" style={{'--pg-order':Math.min(i,6)}}><Leaf c={c} index={i} id={id}/></g>
   </g>)}
   {woody&&branches.map(([x,y,s],i)=><g key={i} transform={'translate('+x+' '+(y+3)+') scale('+s+')'}>
    <g className="pg-unfold-leaf" style={{'--pg-order':Math.min(i,6)}}>
     {leafClusters.slice(0,id==='willow'||id==='baobab'||id==='ginkgo'?2:4).map(([a,b,r,k],j)=><g key={j} transform={'translate('+a+' '+b+') rotate('+(r+(i%2?12:-8))+') scale('+(k*(stage<3?1.35:.83))+')'}><Leaf c={c} index={i+j} id={id}/></g>)}
    </g>
   </g>)}
   {stage>=3&&branches.map(([x,y,s],i)=><g key={i} transform={'translate('+x+' '+y+') scale('+(s*(stage<3?.80:1))+')'}>
    <g className="pg-unfold-crown" style={{'--pg-order':i}}><Flower c={c} mature={stage===4}/>
    {stage===4&&(id==='magnolia'||id==='ceibo')&&i%2===0&&<path d={id==='magnolia'?'M9 4q3 5 1 9-3 2-4-1-1-4 3-8Z':'M7 6q2 6 8 5-4 6-7 2Z'} fill={id==='magnolia'?'#b45047':'#9c6546'} stroke={ink} strokeWidth=".48"/>}
    {stage===4&&!woody&&seeds.slice(0,1+i%3).map(([u,v],j)=><circle key={j} cx={u} cy={v} r="1.13" fill={trim} stroke={shade} strokeWidth=".45"/>)}</g>
   </g>)}
  </g>}
 </svg>;
}
