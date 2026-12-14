import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {ORBIT_MAX_DEG,clampOrbit,dragOrbit} from '../src/core/atelierOrbitMath.js';
import {ATELIER_ORBIT,ATELIER_ORBIT_LUT,ATELIER_SCULPTURES,atelierOrbitModel} from '../src/core/atelierCatalog.js';

const close=(a,b,m)=>assert.ok(Math.abs(a-b)<1e-9,m+': '+a+' ≠ '+b);

test('Órbita: el límite es de 10° en total, también en diagonal',()=>{
 assert.equal(ORBIT_MAX_DEG,10);
 assert.deepEqual(clampOrbit(0,0),[0,0]);
 assert.deepEqual(clampOrbit(6,-7),[6,-7],'dentro del círculo no se toca');
 const [x,y]=clampOrbit(10,10);
 close(Math.hypot(x,y),10,'la diagonal se limita a 10° en total');
 close(x,y,'conserva la dirección');
 assert.ok(x<7.1,'no son 10° por eje');
 close(Math.hypot(...clampOrbit(-400,25)),10,'un valor enorme no gira más');
});

test('Órbita: el arrastre responde al instante, llega al límite sin saltos y no se voltea',()=>{
 const W=360;let a=[0,0],prev=0,maxStep=0;
 // Arrastre largo a la derecha en pasos de 4 px: el ángulo crece de forma continua hasta 10°.
 for(let i=0;i<200;i++){a=dragOrbit(a,4,0,W);const r=Math.hypot(...a);maxStep=Math.max(maxStep,Math.abs(r-prev));prev=r;}
 close(Math.hypot(...a),10,'se detiene en el límite');
 assert.ok(a[0]<0,'arrastrar a la derecha desplaza la cámara a la izquierda (la obra gira a la derecha)');
 assert.ok(maxStep<0.35,'sin saltos: cada paso de 4 px mueve menos de 0,35°');
 // Invertir en el borde: el primer píxel de vuelta ya mueve la cámara (sin zona muerta).
 const back=dragOrbit(a,-1,0,W);
 assert.ok(Math.hypot(...back)<10,'responde al primer píxel de vuelta');
 // Diagonal: también 10° en total.
 let d=[0,0];for(let i=0;i<300;i++)d=dragOrbit(d,3,3,W);
 close(Math.hypot(...d),10,'diagonal limitada a 10° en total');close(d[0],d[1],'diagonal a 45°');
 // Vertical: arrastrar hacia abajo sube la cámara.
 assert.ok(dragOrbit([0,0],0,10,W)[1]<0);
 // Recorrer el límite completo pide arrastrar en torno a un tercio del ancho del visor.
 let s=[0,0],px=0;while(Math.hypot(...s)<10-1e-9){s=dragOrbit(s,1,0,W);px++;}
 assert.ok(px>100&&px<160,'distancia de arrastre cómoda: '+px+' px');
});

test('Órbita: cada obra con escena 3D tiene su modelo, sus cámaras y la tabla de color',async()=>{
 await access('public'+ATELIER_ORBIT_LUT);
 const ready=new Set(ATELIER_SCULPTURES.filter(s=>s.ready).map(s=>s.id));
 for(const id of ATELIER_ORBIT){
  assert.ok(ready.has(id),id+' está a la venta o es gratuita');
  const glb=await readFile('public'+atelierOrbitModel(id));
  assert.equal(glb.toString('ascii',0,4),'glTF',id+': GLB válido');
  assert.ok(glb.length<6e6,id+': el modelo pesa menos de 6 MB');
  const meta=JSON.parse(await readFile('public/atelier/'+id+'/orbita.json','utf8'));
  const s=ATELIER_SCULPTURES.find(x=>x.id===id);
  for(const f of ['detalle',...(s.retrato?['retrato']:[])]){
   const c=meta.cameras[f];assert.ok(c,id+': cámara «'+f+'»');
   for(const k of ['target','dir'])assert.equal(c[k].length,3);
   assert.ok(c.dist>0&&c.fovY>0&&c.fovY<90&&c.asp>=1.25);
  }
  assert.equal(meta.lights.length,2);assert.ok(meta.radianceScale>0);
 }
 assert.equal(atelierOrbitModel('pensador-rodin'),null,'las obras sin escena quedan estáticas');
});

test('Órbita: three.js se carga solo al abrir el visor y no entra en la caché inicial',async()=>{
 const sw=await readFile('scripts/service-worker.mjs','utf8');
 assert.match(sw,/\/assets\/atelierOrbit-/);
 const app=await readFile('src/components/Atelier.jsx','utf8');
 assert.match(app,/import\('\.\/atelierOrbit\.js'\)/,'import dinámico');
 assert.doesNotMatch(app,/from 'three'/);
 assert.match(app,/onZoom=\{id=>setZoom\(\{id,orbit:true\}\)\}/,'solo el museo activa la órbita');
 const orbit=await readFile('src/components/atelierOrbit.js','utf8');
 assert.doesNotMatch(orbit,/setAnimationLoop|autoRotate/,'sin bucle continuo ni rotación automática');
});
