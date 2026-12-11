// Sonido del jardín: ambiente por fondo, música grabada por fondo y efectos de acciones.
// El ambiente y los efectos se sintetizan con Web Audio. La música son grabaciones CC0
// (public/garden-music, ver CREDITOS.md) que se descargan solo al escuchar cada fondo.
// Dos interruptores independientes: «music» (grabación) y «sound» (ambiente y efectos).
const KEYS={music:'pm-garden-music',sound:'pm-garden-sound'};
const VOLUME=1.6,FX_VOLUME=1.4,MUSIC_VOLUME=.3,AMBIENCE_VOLUME=.18;
// Ganancia por pieza. Las piezas ya vienen igualadas a -22 LUFS al codificar.
const MUSIC={clasico:1,zen:1,invernadero:1,claustro:1,crepusculo:1,pradera:1};
const musicSrc=scene=>'/garden-music/'+(MUSIC[scene]?scene:'clasico')+'.m4a';
const listeners=new Set();
const wanted={active:false,scene:'clasico'};
let live=null,previewing=null;

const read=kind=>{try{return localStorage.getItem(KEYS[kind])!=='off';}catch{return true;}};
export function gardenAudioPrefs(){return {music:read('music'),sound:read('sound')};}
export function onGardenAudioChange(fn){listeners.add(fn);return()=>listeners.delete(fn);}
export function setGardenAudio(kind,on){
 if(!KEYS[kind])return;
 try{localStorage.setItem(KEYS[kind],on?'on':'off');}catch{}
 const prefs=gardenAudioPrefs();
 listeners.forEach(fn=>fn(prefs));
 if(previewing!==null)return;
 if(!prefs.music&&!prefs.sound)halt();
 else if(wanted.active){if(live?.active)applyMix();else startGardenSound(wanted.scene);}
}
function applyMix(){
 const L=live,{music,sound}=gardenAudioPrefs();
 L?.layer?.mix(sound);
 if(L)setMusic(L,L.scene,music);
 L?.fx.gain.setTargetAtTime(sound?FX_VOLUME:0,L.ctx.currentTime,.1);
}

const mtof=m=>440*2**((m-69)/12);
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const buffers=new WeakMap();
function noise(c,kind){
 let set=buffers.get(c);
 if(!set)buffers.set(c,set={});
 if(set[kind])return set[kind];
 const len=c.sampleRate*4,b=c.createBuffer(1,len,c.sampleRate),d=b.getChannelData(0);
 let last=0;
 for(let i=0;i<len;i++){
  const w=Math.random()*2-1;
  if(kind==='white')d[i]=w*.5;else{last=(last+.02*w)/1.02;d[i]=last*3.5;}
 }
 return set[kind]=b;
}
function impulse(c,sec=2.6){
 const len=Math.floor(c.sampleRate*sec),b=c.createBuffer(2,len,c.sampleRate);
 for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len)**3;}
 return b;
}
function tone(c,out,t,{f,f2=f,dur=.3,gain=.1,type='sine',attack=.005}){
 const o=c.createOscillator(),g=c.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);
 if(f2!==f)o.frequency.exponentialRampToValueAtTime(f2,t+dur*.8);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g).connect(out);o.start(t);o.stop(t+dur+.05);
}
function burst(c,out,t,{from,to,dur,gain,q=1.2}){
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=noise(c,'white');f.type='bandpass';f.Q.value=q;
 f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 s.connect(f).connect(g).connect(out);s.start(t,Math.random()*3);s.stop(t+dur+.05);
}
function bed(c,out,{type='lowpass',freq,q=.7,gain,lfo=0,depth=.5,white=false}){
 const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
 s.buffer=noise(c,white?'white':'brown');s.loop=true;
 f.type=type;f.frequency.value=freq;f.Q.value=q;g.gain.value=gain;
 s.connect(f).connect(g).connect(out);
 let o=null;
 if(lfo){o=c.createOscillator();o.frequency.value=lfo;const lg=c.createGain();lg.gain.value=gain*depth;o.connect(lg).connect(g.gain);o.start();}
 s.start(c.currentTime,Math.random()*3);
 return ()=>{try{s.stop();o?.stop();}catch{}};
}

// Sonidos de ambiente, breves y espaciados.
const EV={
 chirp:(c,o,t)=>{const base=rnd(2600,3600),n=2+Math.floor(rnd(0,3));for(let i=0;i<n;i++)tone(c,o,t+i*rnd(.09,.14),{f:base,f2:base*rnd(1.15,1.35),dur:rnd(.06,.1),gain:.03});},
 song:(c,o,t)=>{const base=rnd(2200,3000);for(let i=0;i<5;i++)tone(c,o,t+i*.13,{f:base*(1+.08*(i%3)),f2:base*(1.1+.08*(i%2)),dur:.1,gain:.025});},
 drip:(c,o,t)=>{const f=rnd(1400,3000);tone(c,o,t,{f,f2:f*.6,dur:rnd(.04,.08),gain:rnd(.008,.022)});},
 chime:(c,o,t)=>{const f=mtof(pick([79,81,84,86,88]));for(const [m,g] of [[1,.026],[2.76,.01],[5.4,.005]])tone(c,o,t,{f:f*m,dur:rnd(2,3),gain:g,attack:.003});},
 crickets:(c,o,t)=>{const f=rnd(4200,4700),n=3+Math.floor(rnd(0,3));for(let i=0;i<n;i++)tone(c,o,t+i*.05,{f,dur:.03,gain:.01});},
};
// Cada fondo: lecho de ruido filtrado (viento, agua, lluvia) y sucesos breves.
const SCENES={
 clasico:{beds:[{freq:480,gain:.05,lfo:.07,depth:.6}],events:[['chirp',6,14]]},
 zen:{beds:[{type:'bandpass',freq:1300,q:.9,gain:.07,white:true,lfo:.35,depth:.5},{type:'bandpass',freq:520,q:1,gain:.05,lfo:.2,depth:.4}],events:[['chime',9,20],['drip',1.5,4]]},
 invernadero:{beds:[{type:'highpass',freq:2600,gain:.05,white:true,lfo:.1,depth:.3}],events:[['drip',.12,.5],['chirp',14,28]]},
 claustro:{beds:[{type:'bandpass',freq:850,q:.7,gain:.08,white:true,lfo:.25,depth:.35}],events:[['chirp',5,12],['chime',18,36]]},
 crepusculo:{beds:[{freq:340,gain:.045,lfo:.05,depth:.6}],events:[['crickets',.6,1.6],['crickets',.9,2.2]]},
 pradera:{beds:[{freq:900,gain:.05,lfo:.09,depth:.7}],events:[['chirp',3,7],['song',8,16]]},
};
function makeLayer(c,{out,send},scene){
 const spec=SCENES[scene]||SCENES.clasico;
 const mix=c.createGain(),amb=c.createGain();
 // Entra cuando el fondo anterior ya se apagó, para que nunca suenen dos a la vez.
 mix.gain.setValueAtTime(0,c.currentTime);mix.gain.setTargetAtTime(1,c.currentTime+.35,.45);
 amb.gain.value=AMBIENCE_VOLUME;
 amb.connect(mix);mix.connect(out);mix.connect(send);
 const stops=spec.beds.map(b=>bed(c,amb,b));
 const next=spec.events.map(([,,b])=>c.currentTime+rnd(.5,b));
 return {
  until(T){
   spec.events.forEach(([kind,a,b],i)=>{while(next[i]<T){EV[kind](c,amb,next[i]);next[i]+=rnd(a,b);}});
  },
  mix(sound){
   amb.gain.setTargetAtTime(sound?AMBIENCE_VOLUME:0,c.currentTime,.4);
  },
  stop(){
   // Corte rápido: las notas ya programadas se silencian con la capa y se desconectan.
   mix.gain.cancelScheduledValues(c.currentTime);mix.gain.setTargetAtTime(0,c.currentTime,.07);
   setTimeout(()=>{stops.forEach(s=>s());mix.disconnect();},450);
  },
 };
}

// Música grabada: un único reproductor, así que nunca suenan dos piezas a la vez.
// Al cambiar de fondo la pieza anterior se apaga en ~0,3 s y solo entonces entra la nueva.
function player(L){
 if(L.music)return L.music;
 const el=new Audio();
 el.loop=true;el.preload='none';
 const g=L.ctx.createGain();g.gain.value=0;
 L.ctx.createMediaElementSource(el).connect(g).connect(L.master);
 return L.music={el,g,scene:null,want:null,timer:null};
}
function setMusic(L,scene,on){
 const M=on&&scene?player(L):L.music;
 if(!M)return;
 const t=L.ctx.currentTime;
 M.want=on&&scene?scene:null;
 clearTimeout(M.timer);
 if(!M.want){
  M.g.gain.cancelScheduledValues(t);M.g.gain.setTargetAtTime(0,t,.12);
  M.timer=setTimeout(()=>{if(!M.want)M.el.pause();},600);
  return;
 }
 const level=MUSIC_VOLUME*(MUSIC[M.want]||1);
 if(M.scene===M.want){
  if(M.el.paused)M.el.play().catch(()=>{});
  M.g.gain.cancelScheduledValues(t);M.g.gain.setTargetAtTime(level,t,.5);
  return;
 }
 M.g.gain.cancelScheduledValues(t);M.g.gain.setTargetAtTime(0,t,.07);
 M.timer=setTimeout(()=>{
  if(!M.want)return;
  M.el.pause();M.scene=M.want;M.el.src=musicSrc(M.want);
  M.el.play().catch(()=>{});
  M.g.gain.setTargetAtTime(MUSIC_VOLUME*(MUSIC[M.want]||1),L.ctx.currentTime+.1,.6);
 },M.scene?320:0);
}

const FX={
 coin:(c,o,t)=>{tone(c,o,t,{f:1318.5,dur:.18,gain:.15});tone(c,o,t+.08,{f:1975.5,dur:.45,gain:.13});tone(c,o,t+.08,{f:3951,dur:.25,gain:.025});},
 equip:(c,o,t)=>{tone(c,o,t,{f:mtof(79),dur:.7,gain:.09,type:'triangle',attack:.01});tone(c,o,t+.12,{f:mtof(84),dur:.9,gain:.09,type:'triangle',attack:.01});},
 water:(c,o,t)=>{burst(c,o,t,{from:1500,to:450,dur:.6,gain:.3});[.15,.27,.4].forEach(d=>tone(c,o,t+d,{f:rnd(350,450),f2:rnd(800,1000),dur:.09,gain:.1}));},
 grow:(c,o,t)=>{tone(c,o,t,{f:330,f2:660,dur:.6,gain:.08,type:'triangle',attack:.05});tone(c,o,t+.45,{f:mtof(88),dur:.8,gain:.05});},
 achievement:(c,o,t)=>{[72,76,79,84].forEach((m,i)=>tone(c,o,t+i*.1,{f:mtof(m),dur:1.4-i*.1,gain:.08,type:'triangle',attack:.01}));tone(c,o,t+.45,{f:mtof(91),dur:1.2,gain:.03});},
};
const ACTION_FX={buy:'coin','buy-scene':'coin','equip-scene':'equip',plant:'equip'};

function ensure(){
 if(live)return live;
 const Ctx=typeof window!=='undefined'&&(window.AudioContext||window.webkitAudioContext);
 if(!Ctx)return null;
 const ctx=new Ctx(),master=ctx.createGain(),rev=ctx.createConvolver(),send=ctx.createGain(),fx=ctx.createGain();
 master.gain.value=0;master.connect(ctx.destination);
 rev.buffer=impulse(ctx);send.gain.value=.35;send.connect(rev).connect(master);
 fx.gain.value=FX_VOLUME;fx.connect(ctx.destination);fx.connect(send);
 live={ctx,master,send,fx,layer:null,scene:null,timer:null,active:false};
 // Los navegadores solo dejan sonar tras un gesto: el primero que llegue reanuda el audio.
 // En iPhone la grabación también necesita ese gesto para empezar.
 const unlock=()=>{
  if(live.active||live.pending)ctx.resume().catch(()=>{});
  const M=live.music;
  if(M?.want&&M.scene===M.want&&M.el.paused)M.el.play().catch(()=>{});
 };
 for(const type of ['pointerdown','keydown','touchend'])addEventListener(type,unlock,{passive:true});
 document.addEventListener('visibilitychange',()=>{
  const M=live.music;
  if(document.hidden){ctx.suspend().catch(()=>{});M?.el.pause();}
  else if(live.active){ctx.resume().catch(()=>{});if(M?.want&&M.scene===M.want)M.el.play().catch(()=>{});}
 });
 return live;
}
function tick(){
 const L=live;
 if(L?.layer&&L.ctx.state==='running')L.layer.until(L.ctx.currentTime+2.5);
}
function halt(){
 const L=live;
 if(!L)return;
 L.active=false;
 clearInterval(L.timer);L.timer=null;
 L.master.gain.setTargetAtTime(0,L.ctx.currentTime,.25);
 setMusic(L,null,false);
 setTimeout(()=>{if(L.active)return;L.layer?.stop();L.layer=null;L.scene=null;L.ctx.suspend().catch(()=>{});},900);
}
function setLayer(scene){
 const L=live;
 if(L.layer&&L.scene===scene)return;
 L.layer?.stop();
 L.layer=makeLayer(L.ctx,{out:L.master,send:L.send},scene);
 L.scene=scene;
}
export function startGardenSound(scene){
 wanted.active=true;wanted.scene=scene;
 const prefs=gardenAudioPrefs();
 if(!prefs.music&&!prefs.sound)return;
 const L=ensure();
 if(!L)return;
 L.active=true;
 L.ctx.resume().catch(()=>{});
 setLayer(scene);
 applyMix();
 L.master.gain.cancelScheduledValues(L.ctx.currentTime);
 L.master.gain.setTargetAtTime(VOLUME,L.ctx.currentTime,.6);
 if(!L.timer)L.timer=setInterval(tick,1000);
 tick();
}
export function setGardenScene(scene){
 wanted.scene=scene;
 if(live?.active&&previewing===null){setLayer(scene);applyMix();}
}
export function stopGardenSound(){wanted.active=false;previewing=null;halt();}
// Vista previa de la tienda: suena el fondo que se mira, con música y ambiente,
// y al terminar vuelve el fondo equipado con las preferencias de siempre.
export function previewGardenScene(scene){
 const L=ensure();
 if(!L)return;
 previewing=scene;L.active=true;
 L.ctx.resume().catch(()=>{});

 setLayer(scene);L.layer.mix(true);setMusic(L,scene,true);

 L.master.gain.cancelScheduledValues(L.ctx.currentTime);
 L.master.gain.setTargetAtTime(VOLUME,L.ctx.currentTime,.4);
 if(!L.timer)L.timer=setInterval(tick,1000);
 tick();
}
export function endGardenPreview(){
 if(previewing===null)return;
 previewing=null;
 const prefs=gardenAudioPrefs();
 if(wanted.active&&(prefs.music||prefs.sound)&&live){setLayer(wanted.scene);applyMix();}
 else halt();
}
export function gardenSfx(kind){
 const play=FX[kind]||FX[ACTION_FX[kind]];
 if(!play||!gardenAudioPrefs().sound)return;
 const L=ensure();
 if(!L)return;
 L.pending=true;
 L.ctx.resume().then(()=>play(L.ctx,L.fx,L.ctx.currentTime+.03)).catch(()=>{}).finally(()=>{L.pending=false;});
}

// Renderiza unos segundos sin altavoces para medir niveles en las pruebas del navegador.
export async function renderGardenSound({scene='clasico',seconds=12,fx=null,sampleRate=22050}={}){
 const c=new OfflineAudioContext(2,Math.round(sampleRate*seconds),sampleRate);
 const master=c.createGain(),rev=c.createConvolver(),send=c.createGain();
 master.gain.value=fx?FX_VOLUME:VOLUME;master.connect(c.destination);
 rev.buffer=impulse(c);send.gain.value=.35;send.connect(rev).connect(master);
 if(fx)FX[fx](c,master,.05);else makeLayer(c,{out:master,send},scene).until(seconds);
 const data=(await c.startRendering()).getChannelData(0);
 let sum=0,peak=0;
 for(const v of data){sum+=v*v;peak=Math.max(peak,Math.abs(v));}
 return {rms:Math.sqrt(sum/data.length),peak};
}
