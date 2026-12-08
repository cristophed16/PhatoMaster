import React from 'react';
import './garden-branch.css';

// A botanical limb is a tapered ribbon around a cubic centreline. Offsetting
// the controls, rather than stroking the curve, gives it a proper shoulder
// where it leaves the parent and a fine tip underneath the terminal foliage.
const rounded=n=>Math.round(n*100)/100;
const pair=([x,y])=>rounded(x)+' '+rounded(y);
const offset=([x,y],[vx,vy],w)=>{
 const length=Math.hypot(vx,vy)||1;
 return [x-vy*w/length,y+vx*w/length];
};
export default function GardenBranch({curve,base,shade,light,order=0}){
 const [x,y,a,b,c,d,u,v,w=3]=curve;
 const p=[[x,y],[a,b],[c,d],[u,v]],t=[[a-x,b-y],[c-x,d-y],[u-a,v-b],[u-c,v-d]];
 const width=[w/2,w*.44,w*.23,Math.min(.32,w*.10)];
 const edge=(side)=>p.map((point,i)=>offset(point,t[i],side*width[i]));
 const l=edge(1),r=edge(-1);
 const body='M'+pair(l[0])+'C'+l.slice(1).map(pair).join(' ')+'L'+pair(r[3])+'C'+[r[2],r[1],r[0]].map(pair).join(' ')+'Z';
 const vein='M'+pair(offset(p[0],t[0],-w*.20))+'C'+[offset(p[1],t[1],-w*.21),offset(p[2],t[2],-w*.09),offset(p[3],t[3],0)].map(pair).join(' ');
 return <g className="pg-branch-ribbon" style={{'--pg-limb-order':Math.min(6,order)}}>
  <path d={body} fill={base} stroke={shade} strokeWidth={w>3?.5:.26} strokeLinejoin="round"/>
  {w>1.5&&<path d={vein} fill="none" stroke={light} strokeWidth={Math.min(w*.15,1.35)} strokeLinecap="round" opacity=".78"/>}
 </g>;
}
