// Órbita limitada del visor ampliado de Mi museo.
// La escena de estudio (escultura, pedestal, muro y suelo) se horneó en Blender con la misma cámara,
// luces y transformación de color que las imágenes del Atelier; aquí solo se mueve la cámara
// alrededor de la escultura, como máximo ORBIT_MAX_DEG grados en total respecto a la vista frontal.
// Se carga bajo demanda (import dinámico) y solo dibuja cuando cambia el ángulo o el tamaño.
import {WebGLRenderer,Scene,PerspectiveCamera,Mesh,ShaderMaterial,Data3DTexture,LinearFilter,ClampToEdgeWrapping,Vector3,Quaternion} from 'three';
import {ORBIT_MAX_DEG,clampOrbit} from '../core/atelierOrbitMath.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const EV0=-12,EV1=10,N=33;
async function loadLut(url){
 const img=await new Promise((ok,ko)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=ko;i.src=url;});
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const g=c.getContext('2d');g.drawImage(img,0,0);
 const px=g.getImageData(0,0,img.width,img.height).data,d=new Uint8Array(N*N*N*4);
 for(let b=0;b<N;b++)for(let gi=0;gi<N;gi++)for(let r=0;r<N;r++){const s=(gi*img.width+b*N+r)*4,t=((b*N+gi)*N+r)*4;d[t]=px[s];d[t+1]=px[s+1];d[t+2]=px[s+2];d[t+3]=255;}
 const tx=new Data3DTexture(d,N,N,N);tx.minFilter=tx.magFilter=LinearFilter;tx.wrapS=tx.wrapT=tx.wrapR=ClampToEdgeWrapping;tx.unpackAlignment=1;tx.needsUpdate=true;return tx;
}
const vert=`attribute vec3 color;attribute vec3 color_1;uniform float uScale;varying vec3 vRad,vVis,vPos,vNor;
void main(){vRad=color*uScale;vVis=color_1;vPos=position;vNor=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`;
const frag=`precision highp float;precision highp sampler3D;uniform sampler3D uLut;
uniform vec3 uLPos[2],uLNor[2],uLRad[2];uniform float uLSize[2];varying vec3 vRad,vVis,vPos,vNor;
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.0)+1.0;return a2/(3.14159265*d*d);}
float vis(float nl,float nv,float a){float a2=a*a;return 0.5/(nl*sqrt(nv*nv*(1.0-a2)+a2)+nv*sqrt(nl*nl*(1.0-a2)+a2)+1e-5);}
vec3 lobe(vec3 n,vec3 v,vec3 l,float a,float f0,float r){vec3 h=normalize(v+l);float nl=max(dot(n,l),0.0),nv=max(dot(n,v),1e-3),nh=max(dot(n,h),0.0),vh=max(dot(v,h),0.0);
 float ap=clamp(a+r,0.0,1.0),norm=(a/ap)*(a/ap);float f=f0+(1.0-f0)*pow(1.0-vh,5.0);return vec3(ggx(nh,ap)*norm*vis(nl,nv,ap)*f*nl);}
void main(){vec3 n=normalize(vNor),v=normalize(cameraPosition-vPos);if(dot(n,v)<0.0)n=-n;vec3 spec=vec3(0.0);
 for(int i=0;i<2;i++){vec3 d=uLPos[i]-vPos;float r2=dot(d,d),dist=sqrt(r2);vec3 l=d/dist;float cl=max(dot(-l,uLNor[i]),0.0);
  vec3 E=uLRad[i]*uLSize[i]*uLSize[i]*cl/r2;float rad=uLSize[i]*0.564/(2.0*dist);float w=i==0?vVis.x:vVis.y;
  spec+=w*E*(lobe(n,v,l,0.0729,0.028,rad)+0.12*lobe(n,v,l,0.0625,0.04,rad));}
 spec*=5.0;vec3 rad=vRad+spec;
 vec3 u=clamp((log2(max(rad,vec3(1e-7)))-(${EV0.toFixed(1)}))/${(EV1-EV0).toFixed(1)},0.0,1.0);
 vec3 c=texture(uLut,(u*${(N-1).toFixed(1)}+0.5)/${N.toFixed(1)}).rgb;gl_FragColor=vec4(c,1.0);}`;
export async function createOrbit(canvas,{model,lut,camera:startCam,crop:startCrop}){
 if(typeof WebGL2RenderingContext==='undefined')throw new Error('Sin WebGL2');
 let cam=startCam,crop=startCrop;
 const renderer=new WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
 const [gltf,lutTex,meta]=await Promise.all([new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(model),loadLut(lut),fetch(model.replace(/\.glb$/,'.json')).then(r=>r.json())]);
 const scale=meta.radianceScale||1;
 const scene=new Scene(),mat=new ShaderMaterial({vertexShader:vert,fragmentShader:frag,uniforms:{uLut:{value:lutTex},uScale:{value:scale},uLPos:{value:meta.lights.map(l=>new Vector3(...l.pos))},uLNor:{value:meta.lights.map(l=>new Vector3(...l.normal))},uLRad:{value:meta.lights.map(l=>new Vector3(...l.radiance))},uLSize:{value:meta.lights.map(l=>l.size)}}});
 gltf.scene.traverse(o=>{if(o.isMesh)o.material=mat;});scene.add(gltf.scene);
 const camera=new PerspectiveCamera(cam.fovY,1,cam.dist*0.05,cam.dist*6);camera.up.set(0,0,1);
 const target=new Vector3(),d0=new Vector3(),zp=new Vector3(),rt=new Vector3();
 function aim(){camera.fov=cam.fovY;camera.near=cam.dist*0.05;camera.far=cam.dist*6;target.set(...cam.target);d0.set(...cam.dir).normalize();
  zp.set(0,0,1).addScaledVector(d0,-d0.z).normalize();rt.crossVectors(zp,d0).normalize();}
 aim();
 const q=new Quaternion(),k=new Vector3(),dir=new Vector3();let ax=0,ay=0,raf=0;
 function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);
  if(crop){camera.aspect=crop.fullW/crop.fullH;camera.setViewOffset(crop.fullW,crop.fullH,crop.x,crop.y,crop.w,crop.h);}else{camera.aspect=w/h;camera.clearViewOffset();}
  camera.updateProjectionMatrix();}
 function draw(){raf=0;const th=Math.hypot(ax,ay);dir.copy(d0);
  if(th>1e-6){k.copy(zp).multiplyScalar(ax).addScaledVector(rt,ay).normalize();q.setFromAxisAngle(k,th*Math.PI/180);dir.applyQuaternion(q);}
  // Si en el límite la obra tocara el borde, la cámara se aleja un poco y de forma continua (orbitZoom en el borde).
  camera.position.copy(target).addScaledVector(dir,cam.dist*(1+((cam.orbitZoom||1)-1)*Math.min(1,th/ORBIT_MAX_DEG)));camera.lookAt(target);renderer.render(scene,camera);}
 const request=()=>{if(!raf)raf=requestAnimationFrame(draw);};
 size();draw();
 return {
  setAngle(x,y){[ax,ay]=clampOrbit(x,y,ORBIT_MAX_DEG);request();return [ax,ay];},
  get angle(){return [ax,ay];},
  resize(){size();request();},
  setCamera(c,cr){cam=c;crop=cr;aim();size();request();},
  renderNow:draw,
  dispose(){cancelAnimationFrame(raf);gltf.scene.traverse(o=>{if(o.isMesh)o.geometry.dispose();});mat.dispose();lutTex.dispose();renderer.dispose();renderer.forceContextLoss();}
 };
}
