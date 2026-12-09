// Geometría botánica: ejes suaves, cintas con estrechamiento, hojas y pétalos
// paramétricos. Todo es determinista para que el servidor y el cliente
// produzcan exactamente el mismo dibujo.
export const r=n=>Math.round(n*100)/100;
const P=([x,y])=>r(x)+' '+r(y);
export const DEG=Math.PI/180;

export function seeded(text){
 let h=2166136261;
 for(const c of String(text))h=Math.imul(h^c.codePointAt(0),16777619);
 return ()=>{
  h+=0x6D2B79F5;let t=h;
  t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);
  return ((t^t>>>14)>>>0)/4294967296;
 };
}

// Catmull-Rom → Bézier. Con closed=true cierra la figura con la misma suavidad.
export function smooth(pts,closed=false,k=1){
 const n=pts.length;
 if(n<2)return '';
 const at=i=>closed?pts[(i+n)%n]:pts[Math.max(0,Math.min(n-1,i))];
 let d='M'+P(pts[0]);
 const last=closed?n:n-1;
 for(let i=0;i<last;i++){
  const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2);
  const c1=[p1[0]+(p2[0]-p0[0])*k/6,p1[1]+(p2[1]-p0[1])*k/6];
  const c2=[p2[0]-(p3[0]-p1[0])*k/6,p2[1]-(p3[1]-p1[1])*k/6];
  d+='C'+P(c1)+' '+P(c2)+' '+P(p2);
 }
 return closed?d+'Z':d;
}
export const poly=(pts,closed=true)=>'M'+pts.map(P).join('L')+(closed?'Z':'');

// Evalúa una curva Catmull-Rom que pasa por los puntos de control.
export function spline(ctrl){
 const n=ctrl.length;
 const at=i=>ctrl[Math.max(0,Math.min(n-1,i))];
 const raw=t=>{
  const f=Math.min(.99999,Math.max(0,t))*(n-1),i=Math.floor(f),u=f-i;
  const p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2),u2=u*u,u3=u2*u;
  return [0,1].map(k=>.5*((2*p1[k])+(-p0[k]+p2[k])*u+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*u2+(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*u3));
 };
 // Reparametriza por longitud de arco para que el grosor siga la distancia real.
 const table=[0];let prev=raw(0);
 for(let i=1;i<=48;i++){const p=raw(i/48);table.push(table[i-1]+Math.hypot(p[0]-prev[0],p[1]-prev[1]));prev=p;}
 const length=table[48]||1;
 const param=s=>{
  const goal=s*length;let i=1;
  while(i<48&&table[i]<goal)i++;
  const a=table[i-1],b=table[i];
  return (i-1+(b>a?(goal-a)/(b-a):0))/48;
 };
 const point=s=>raw(param(s));
 const tangent=s=>{
  const a=point(Math.max(0,s-.01)),b=point(Math.min(1,s+.01));
  const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;
  return [(b[0]-a[0])/l,(b[1]-a[1])/l];
 };
 return {point,tangent,length};
}

const LIGHT=[-.62,-.78];
// Cinta orgánica con hombro en la base, punta fina y lado en sombra.
export function ribbon(ctrl,w0,{tip=.12,flare=.35,taper=.9,steps=18,wobble=0,rand=Math.random}={}){
 const s=spline(ctrl),left=[],right=[],center=[],widths=[],normals=[];
 let side=0;
 for(let i=0;i<=steps;i++){
  const t=i/steps,[x,y]=s.point(t),[tx,ty]=s.tangent(t),n=[-ty,tx];
  const w=w0*(tip+(1-tip)*Math.pow(1-t,taper))*(1+flare*Math.exp(-t*14))*(1+(wobble?(rand()-.5)*wobble:0));
  center.push([x,y]);widths.push(w);normals.push(n);
  left.push([x+n[0]*w/2,y+n[1]*w/2]);right.push([x-n[0]*w/2,y-n[1]*w/2]);
  side+=n[0]*LIGHT[0]+n[1]*LIGHT[1];
 }
 // El lado "left" mira hacia la luz cuando side>0.
 const lit=side>=0?1:-1;
 const end=center.at(-1),[ex,ey]=s.tangent(1),tw=widths.at(-1);
 const cap=[end[0]+ex*tw*.6,end[1]+ey*tw*.6];
 const body=smooth([...left,cap,...right.reverse()],false)+'Z';
 right.reverse();
 const strip=(a,b)=>smooth([...center.map((c,i)=>[c[0]+normals[i][0]*widths[i]*a*lit,c[1]+normals[i][1]*widths[i]*a*lit]),
  ...center.map((c,i)=>[c[0]+normals[i][0]*widths[i]*b*lit,c[1]+normals[i][1]*widths[i]*b*lit]).reverse()],false)+'Z';
 return {body,shade:strip(-.04,-.5),core:strip(-.3,-.5),light:strip(.12,.34),center,widths,normals,lit,spline:s};
}

// Perfiles de lámina: devuelven la semianchura relativa para t∈[0,1].
export const PROFILES={
 lance:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.8)),.9)*(1-.25*t),
 ovate:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.62)),.8),
 obovate:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,1.45)),.75),
 linear:t=>Math.min(1,t*7)*Math.pow(1-t,.45),
 cordate:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.52)),.65)*(1+.25*Math.exp(-t*8)),
 round:t=>Math.pow(Math.sin(Math.PI*t),.55),
 spoon:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,1.9)),.6),
 needle:t=>Math.min(1,t*12)*(1-t),
 strap:t=>Math.min(1,t*5)*Math.pow(1-t,.25),
 petal:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,1.25)),.7),
 tepal:t=>Math.pow(Math.sin(Math.PI*Math.pow(t,.95)),.85),
};

// Lámina en coordenadas locales: base en 0,0 y eje hacia +x.
export function blade({len=10,width=.3,shape='lance',bend=0,twist=1,asym=0,serr=0,teeth=9,wave=0,stalk=0,steps=16,notch=0}={}){
 const prof=PROFILES[shape]||PROFILES.lance;
 const top=[],bottom=[],mid=[];
 const n=serr?Math.max(steps,teeth*2+4):steps;
 for(let i=0;i<=n;i++){
  const t=i/n,u=stalk+(1-stalk)*t;
  const x=len*u,y=bend*len*u*u;
  let h=width*len*prof(t);
  if(notch&&t>.86)h*=1-notch*(t-.86)/.14;
  const tooth=serr?(1+serr*((i%2)?1:-.4)*Math.min(1,t*4)*(1-t*.6)):1;
  const ripple=wave?1+wave*Math.sin(t*Math.PI*5):1;
  mid.push([x,y]);
  top.push([x,y-h*tooth*ripple*(1+asym)]);
  bottom.push([x,y+h*tooth*(1/ripple)*(1-asym)*twist]);
 }
 const tip=mid.at(-1),base=[0,0];
 const outline=serr?poly([base,...top.slice(1),tip,...bottom.slice(1).reverse()]):smooth([base,...top.slice(1,-1),tip,...bottom.slice(1,-1).reverse()],true);
 const half=smooth([base,...mid.slice(1),...bottom.slice(1,-1).reverse()],true);
 const rib=smooth(mid,false);
 const veins=[];
 if(len>7){
  const count=Math.max(2,Math.round(len/5));
  for(let k=1;k<=count;k++){
   const i=Math.round(n*k/(count+1.3)),j=Math.min(n,i+Math.round(n*.16));
   veins.push(poly([mid[i],[(mid[i][0]+top[j][0])/2,top[j][1]*.82+mid[i][1]*.18]],false));
   veins.push(poly([mid[i],[(mid[i][0]+bottom[j][0])/2,bottom[j][1]*.82+mid[i][1]*.18]],false));
  }
 }
 return {outline,half,rib,veins:veins.join(''),tip};
}

export function hex(c){
 let v=c.replace('#','');
 if(v.length===3)v=v.replace(/./g,d=>d+d);
 return [0,2,4].map(i=>parseInt(v.slice(i,i+2),16));
}
export function mix(a,b,t){
 const x=hex(a),y=hex(b);
 return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('');
}
export const polar=(x,y,a,d)=>[x+Math.cos(a*DEG)*d,y+Math.sin(a*DEG)*d];
