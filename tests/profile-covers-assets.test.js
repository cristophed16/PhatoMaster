import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pulseFrame,PULSE_MS} from '../src/core/pulseTimeline.js';

const css=readFileSync('src/components/profile-covers.css','utf8');
test('Pulso preciso uses standalone PathoMaster vector artwork',()=>{
 const svg=readFileSync('public/profile-covers/pulso-preciso.svg','utf8');
 assert.match(svg,/viewBox="0 0 1200 400"/);
 assert.doesNotMatch(svg,/<(?:image|script|foreignObject)\b|href=["']https?:|data:image\//i);
 assert.ok(css.includes('/profile-covers/pulso-preciso.svg'));
});

test('the Fischer cover uses native vector artwork centered on the king, with six fallen pawns',()=>{
 const art=readFileSync('public/profile-covers/fischer-royal.svg','utf8');
 assert.match(art,/viewBox="0 0 1200 400"/);
 assert.doesNotMatch(art,/<(?:image|script|foreignObject)\b|href=["']https?:|data:image\//i);
 assert.match(art,/data-standing-king="" transform="translate\(608 -29\) scale\(1\.025\) rotate\(-11\.872 0 248\)"/);
 assert.match(art,/data-board-grid="8x8"/);
 assert.equal((art.match(/href="#pawn"/g)||[]).length,6);
 assert.match(art,/data-angled-board="" transform="[^"]*matrix\(/);
 assert.ok(css.includes('/profile-covers/fischer-royal.svg'));
 assert.match(css,/var\(--pm-fischer-art\) center/);
 const identity=readFileSync('src/components/profile-identity.css','utf8');
 assert.match(identity,/var\(--pm-fischer-art\)/);
});

test('both new covers are self-contained vector artwork with a shared duel presentation',()=>{
 for(const [name,id] of [['guardia-sostenida','guardia-sostenida-cover'],['atlas-de-sala','atlas-de-sala-cover']]){
  const svg=readFileSync('public/profile-covers/'+name+'.svg','utf8');
  assert.match(svg,/viewBox="0 0 1200 400"/);
  assert.doesNotMatch(svg,/<(?:image|script|foreignObject)\b|href=["']https?:|data:image\//i);
  assert.ok(css.includes('.duel-station-cover)[data-reward-cover='+id+']'));
  assert.ok(css.includes('/profile-covers/'+name+'.svg'));
 }
});

test('cover motion is a one-shot image transform and opts out for reduced motion',()=>{
 const motion=readFileSync('src/components/profile-cover-motion.css','utf8');
 assert.match(motion,/@media\s*\(prefers-reduced-motion:\s*no-preference\)\s*\{\s*\.pm-profile-banner > \.pm-cover-reveal-art\s*\{\s*animation:/);
 assert.doesNotMatch(motion,/infinite|transition:\s*all/);
});

test('the four starter covers have distinct full-bleed vector scenes without changing equipped rewards',()=>{
 for(const [banner,name,detail] of [
  ['aurora','aurora-cordillera','ridgeMask'],
  ['atlas','atlas-meridianos','compass'],
  ['nocturno','nocturno-guardia','pool'],
  ['clinica','clinica-instrumental','tube'],
 ]){
  const svg=readFileSync('public/profile-covers/'+name+'.svg','utf8');
  assert.match(svg,/viewBox="0 0 1200 400"/);
  assert.ok(svg.includes('id="'+detail+'"'));
  assert.doesNotMatch(svg,/<(?:image|script|foreignObject)\b|href=["']https?:|data:image\//i);
  assert.ok(css.includes('[data-profile-banner='+banner+']:not([data-reward-cover])'));
  assert.ok(css.includes('/profile-covers/'+name+'.svg'));
 }
});

test('Pulso preciso retains anterior anatomy, with only an animated trace under its avatar',()=>{
 const landmarks=['arco-aortico','tronco-pulmonar','venas-cavas','auricula-derecha','orejuela-izquierda','ventriculos-y-apice','surco-interventricular-anterior'];
 for(const file of ['public/profile-avatars/pulso-preciso.svg']){
  const art=readFileSync(file,'utf8');
  assert.match(art,/data-anatomy="vista-anterior"/);
  for(const n of landmarks)assert.ok(art.includes('data-structure="'+n+'"'),file+': '+n);
  assert.doesNotMatch(art,/<(?:image|script|foreignObject)\b|data:image|href=["']https?:/i);
 }
 const avatar=readFileSync('public/profile-avatars/pulso-preciso.svg','utf8');
 const motion=readFileSync('src/components/ProfileRewards.jsx','utf8');
 const pulse=motion.match(/pathLength="100" d="([^"]+)"/)?.[1];
 assert.ok(pulse?.startsWith("M19 108")&&!avatar.includes('d="'+pulse+'"'));
 assert.doesNotMatch(avatar,/M11 83h23/);
});

test('Fischer reflectance is a 3s left-to-right sweep cut out behind all seven pieces',()=>{
 const art=readFileSync('public/profile-covers/fischer-reflejo.svg','utf8');
 assert.match(art,/animation:sweep 3s/);
 assert.match(art,/translateX\(0\)[\s\S]+translateX\(795px\)/);
 assert.equal((art.match(/href="#pawn-occlusion"/g)||[]).length,6);
 assert.match(art,/<mask id="pieces"[\s\S]*?<path transform="translate\(608 -29\)/);
 assert.match(art,/mask="url\(#pieces\)"/);
 assert.match(art,/prefers-reduced-motion:no-preference/);
});

test('Pulso preciso shares myocardial outlines between static art and gold activation',()=>{
 const art=readFileSync('public/profile-covers/pulso-preciso.svg','utf8');
 const motion=readFileSync('src/components/pulso-latido.js','utf8');
 const outline=(svg,id)=>svg.match(new RegExp('id="'+id+'-wall" fill-rule="evenodd" d="([^"]+)"'))?.[1];
 for(const chamber of ['ra','la','rv','lv']){
  assert.ok(outline(art,chamber));
  assert.equal(outline(art,chamber),outline(motion,chamber));
 }
 for(const key of ['sa','right-atrium','left-atrium','av','his','septal','apex','walls','recovery'])
  assert.match(motion,new RegExp('data-pulse-stage="'+key+'" opacity="0"'));
 assert.match(motion,/<rect data-ecg-window="" x="700" y="300" width="0"/);
 assert.doesNotMatch(motion,/@keyframes|<animate/);
 assert.doesNotMatch(art,/M650 339|data-ecg=|ecg-window/);
 assert.equal((motion.match(/data-ecg="animado"/g)||[]).length,1);
 assert.match(motion,/M700 345H733.*H799L805 351 815 309 826 365 835 345H883.*949 345H1000/);
 assert.match(readFileSync('src/components/PulseCoverMotion.jsx','utf8'),/prefers-reduced-motion: no-preference/);
});

test('the ECG and highlights share one phase clock and T sweeps up from the apex',()=>{
 const motion=readFileSync('src/components/pulso-latido.js','utf8');
 assert.match(motion,/<g data-pulse-stage="recovery" opacity="0" mask="url\(#t-apicobasal\)"/);
 assert.match(motion,/<rect data-recovery-front="" x="20" y="272" width="212" height="32"/);
 const at=x=>pulseFrame(PULSE_MS * (x-700)/300);
 const points=[710,725,744,760,780,794,806,817,830,850,885,916,947,970];
 const stages=[null,'sa','right-atrium','left-atrium','av','his','septal','apex','walls',null,'recovery','recovery','recovery',null];
 points.forEach((x,i)=>{
  assert.equal(at(x).width,x-700);
  assert.equal(at(x).stage,stages[i]);
  assert.equal(at(x).intensity>0,stages[i]!==null);
 });
 assert.ok(at(885).recoveryY>265);
 assert.ok(at(916).recoveryY<210 && at(916).recoveryY>180);
 assert.ok(at(947).recoveryY<135);
 assert.deepEqual(pulseFrame(PULSE_MS),pulseFrame(0));
});
