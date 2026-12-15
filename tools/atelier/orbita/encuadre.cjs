// node fit.cjs id frame → menor orbitZoom que evita que la obra toque arriba/izquierda/derecha en el anillo de 10°
const {chromium}=require('playwright');(async()=>{const [id,f]=process.argv.slice(2);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage({viewport:{width:980,height:610}});
await p.goto(`http://localhost:8731/test.html?id=${id}&f=${f}&m=-m`);await p.waitForFunction('window.ready',null,{timeout:180000});
const r=await p.evaluate(async()=>{
 const c=document.getElementById('c');const g=document.createElement('canvas');g.width=c.width;g.height=c.height;const x=g.getContext('2d');
 const edge=()=>{x.drawImage(c,0,0);const d=x.getImageData(0,0,g.width,g.height).data,W=g.width,H=g.height,L=i=>0.3*d[i]+0.59*d[i+1]+0.11*d[i+2];
  let top=0,left=0,right=0;for(let k=0;k<4;k++){for(let i=0;i<W;i++)if(L((k*W+i)*4)>165)top++;for(let j=0;j<H*0.85;j++){if(L((j*W+k)*4)>165)left++;if(L((j*W+W-1-k)*4)>165)right++;}}return {top,left,right};};
 o.setAngle(0,0);o.renderNow();const fr=edge();
 for(const z of [1,1.03,1.05,1.08,1.12,1.16,1.2]){cam.orbitZoom=z;let bad=0;
  for(let a=0;a<360;a+=10){o.setAngle(10*Math.cos(a*Math.PI/180),10*Math.sin(a*Math.PI/180));o.renderNow();const e=edge();for(const k in e)if(e[k]>0&&fr[k]===0)bad++;}
  if(!bad)return {z,front:fr};}
 return {z:1.2,front:fr,warn:'sigue tocando'};});
console.log(JSON.stringify({id,f,...r}));await b.close();})();
