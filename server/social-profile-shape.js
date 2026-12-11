const avatars=new Set(['initials','book','scope','bolt','brain','heart','shield','target']);
const colors=new Set(['blue','green','plum','amber','rose','teal']);
const banners=new Set(['aurora','atlas','nocturno','clinica']);
const scale=['Inicial','Bronce','Plata','Oro','Élite'];
const f=new Intl.NumberFormat('es-PE');
const n=v=>f.format(v);
// Each row gives one ordered track; thresholds are achievements, not hidden multipliers.
const tracks=[
 ['practice','Práctica','attempts',[1,50,250,500,1000,1750,2750,4250,6500,10000],
  ['Primer paso','Buen ritmo','Constancia clínica','Medio millar','Mil intentos','Práctica de fondo','Fondo clínico','Maratón de práctica','Disciplina probada','Diez mil respuestas'],
  v=>v===1?'Responde tu primera pregunta.':'Registra '+n(v)+' respuestas de estudio.',{1:'first'}],
 ['explore','Exploración','explored',[25,100,250,400,550,750,950,1150,1350,1600],
  ['Explorador clínico','Centena clínica','Mapa en expansión','Más allá del capítulo','Ruta amplia','Territorio clínico','Horizonte clínico','Atlas de preguntas','Atlas avanzado','Biblioteca recorrida'],
  v=>'Practica '+n(v)+' preguntas distintas.',{25:'explorer',100:'century'}],
 ['correct','Aciertos','correct',[50,150,400,700,1100,1700,2600,4000,6000,9000],
  ['Cincuenta aciertos','Buen ojo clínico','Rumbo firme','Fundamento sólido','Mil claves y más','Criterio afinado','Aciertos de fondo','Referente clínico','Precisión sostenida','Nueve mil aciertos'],
  v=>'Acumula '+n(v)+' respuestas correctas.',{50:'precise'}],
 ['master','Dominio','distinctCorrect',[15,60,150,275,425,600,775,950,1150,1400],
  ['Primer territorio','Base clínica','Terreno conocido','Criterio amplio','Dominio en expansión','Criterio consolidado','Madurez clínica','Dominio versátil','Dominio avanzado','Dominio del banco'],
  v=>'Acierta '+n(v)+' preguntas distintas.',{}],
 ['streak','Rachas de aciertos','answerStreak',[3,7,14,21,30,45,60,90,120,180],
  ['Tres sin fallar','Siete seguidas','Catorce claves','Pulso en racha','Guardia sostenida','Cadena de cuarenta y cinco','Sesenta sin fallar','Noventa en fila','Racha centenaria','Cadena de élite'],
  v=>'Acierta '+n(v)+' preguntas distintas seguidas sin fallar.',{3:'habit',7:'weekly'}],
 ['days','Colección del Jardín','plantsUnlocked',[1,2,4,6,9,12,16,21,27,33],
  ['Primera especie','Dos especies nuevas','Vivero en marcha','Colección en flor','Nueve especies','Jardín diverso','Colección botánica','Vivero excepcional','Jardín de reserva','Colección extraordinaria'],
  v=>'Desbloquea '+n(v)+(v===1?' especie adicional':' especies adicionales')+' del Vivero. Las iniciales no cuentan.',{}],
 ['recover','Errores superados','recovered',[5,15,35,60,100,150,225,325,450,600],
  ['Segunda oportunidad','Aprender del error','Vuelta al caso','Memoria reforzada','Cien errores superados','Ciento cincuenta recuperadas','Maestría en recuperación','Repaso de alto impacto','Cuatrocientas cincuenta recuperadas','Seiscientos errores superados'],
  v=>'Acierta '+n(v)+' preguntas distintas que antes fallaste.',{}],
 ['rapid','Repaso rápido','sessions',[1,5,15,30,50,80,120,175,250,350],
  ['Repaso completado','Ritmo de repaso','Quince repasos rápidos','Treinta sesiones','Cincuenta repasos','Ochenta sesiones','Ciento veinte repasos','Ciento setenta y cinco sesiones','Doscientos cincuenta repasos','Trescientos cincuenta repasos'],
  v=>v===1?'Termina un repaso rápido.':'Completa '+n(v)+' repasos rápidos.',{1:'rapid',5:'rapid-five'}],
 ['accurate','Precisión en repaso','strongRuns',[2,6,15,25,40,60,90,130,180,250],
  ['Doble precisión','Seis rondas sólidas','Quince rondas al 80 %','Veinticinco rondas precisas','Cuarenta rondas sólidas','Sesenta rondas al 80 %','Noventa rondas precisas','Ciento treinta rondas al 80 %','Ciento ochenta rondas sólidas','Doscientas cincuenta rondas precisas'],
  v=>'Completa '+n(v)+' repasos nuevos con al menos 5 preguntas y 80 % de aciertos.',{}],
 ['perfect','Repasos perfectos','perfectRuns',[1,3,8,15,25,40,60,90,125,175],
  ['Primera ronda perfecta','Trío perfecto','Ocho repasos impecables','Quince plenos','Veinticinco plenos','Cuarenta repasos perfectos','Sesenta rondas sin errores','Noventa plenos','Ciento veinticinco repasos perfectos','Ciento setenta y cinco plenos'],
  v=>'Completa '+n(v)+(v===1?' repaso nuevo':' repasos nuevos')+' con al menos 5 preguntas y sin errores.',{}],
];
// Especialidades: 30 preguntas distintas acertadas de un mismo campo desbloquean
// un logro y una planta del jardín ligada a ese campo.
export const SPECIALTY_TARGET=30;
export const SPECIALTY_TRACKS=Object.freeze([
 ['medicina-interna','Medicina interna','Ojo clínico','cinchona','Árbol de la quina'],
 ['infectologia','Infectología','Cultivo positivo','fleming-mushroom','Hongo de Fleming'],
 ['cardiologia','Cardiología','Ritmo sinusal','foxglove','Dedalera (digital)'],
 ['neumologia','Neumología','Aire libre','lungwort','Pulmonaria'],
 ['neurologia','Neurología','Sinapsis','mimosa','Mimosa sensitiva'],
 ['hematologia','Hematología','Sangre de drago','dragon-tree','Drago'],
 ['pediatria','Pediatría','Curva de crecimiento','chamomile','Manzanilla'],
 ['nefrologia','Nefrología','Filtrado glomerular','horsetail','Cola de caballo'],
 ['gastroenterologia','Gastroenterología','Eje hepático','hepatica','Hepática'],
 ['endocrinologia','Endocrinología','Equilibrio hormonal','insulin-plant','Planta de la insulina'],
 ['dermatologia','Dermatología','Ojo dermatológico','calendula','Caléndula'],
 ['ginecologia','Ginecología y obstetricia','Buena esperanza','peony','Peonía'],
 ['psiquiatria','Psiquiatría','Mente serena','st-johns-wort','Hierba de San Juan'],
].map(([id,name,label,plant,plantName])=>Object.freeze({id,name,label,plant,plantName})));
const specialtyIds=new Set(SPECIALTY_TRACKS.map(t=>t.id));
const specialtyRules=SPECIALTY_TRACKS.map(t=>({id:'esp-'+t.id,label:t.label,description:'Acierta '+SPECIALTY_TARGET+' preguntas distintas de '+t.name+'. Desbloquea '+t.plantName+' en el vivero.',
 key:'specialties.'+t.id,target:SPECIALTY_TARGET,series:'specialty',seriesLabel:'Especialidades',level:3,tier:'Plata',plant:t.plant,searchTerms:t.name+' '+t.plantName+' jardín planta'}));
const metricOf=(metrics,key)=>key.startsWith('specialties.')?metrics?.specialties?.[key.slice(12)]:metrics?.[key];

const surgeryRule=Object.freeze({id:'surgery-80',label:'Sutura de plata',
 description:'Acierta al menos el 80 % de las preguntas distintas de Cirugía y especialidades quirúrgicas del banco ENAM compartido. Las pendientes cuentan en el total.',
 key:'surgeryCoverage',target:80,unit:'%',series:'specialty',seriesLabel:'Especialidades',level:8,tier:'Oro',searchTerms:'cirugía sutura marco ENAM'});
const rules=tracks.flatMap(([series,seriesLabel,key,thresholds,labels,description,legacy])=>
 thresholds.map((target,i)=>({id:legacy[target]||series+'-'+(i+1),label:labels[i],description:description(target),key,target,series,seriesLabel,level:i+1,tier:scale[Math.floor(i/2)]}))).concat(specialtyRules,surgeryRule);
export const FISCHER_POINTS_THRESHOLD=1500;
export const FISCHER_BADGE=Object.freeze({
 id:'fischer-64',label:'Odio la medicina',description:`Gana 64 duelos configurados a 10 minutos con cero errores y más de ${String(FISCHER_POINTS_THRESHOLD).replace(/\B(?=(\d{3})+$)/g,'.')} puntos en cada uno.`,
 target:64,current:64,unlocked:true,series:'duels',seriesLabel:'Duelos',tier:'Especial',level:10,
 flavor:'Odio la medicina. La de memoria, al menos.',searchTerms:'Bobby Fischer ajedrez rey'
});
export const DUEL_WINS_BADGE=Object.freeze({
 id:'duel-wins-10',label:'Mente de arena',description:'Gana 10 duelos en total.',
 target:10,current:10,unlocked:true,series:'duels',seriesLabel:'Duelos',tier:'Plata',level:3,
 searchTerms:'victorias cerebro avatar'
});
export const ACHIEVEMENT_REWARDS=Object.freeze([
 {badge:'duel-wins-10',kind:'avatar',id:'mente-de-arena-avatar',label:'Avatar Mente de arena',detail:'Un cerebro en vista lateral, con el cerebelo y el tronco encefálico separados.'},
 {badge:'fischer-64',kind:'avatar',id:'gran-maestro-avatar',label:'Avatar Gran maestro de guardia',detail:'Un rey de marfil tallado sobre un damero en sombra.'},
 {badge:'perfect-1',kind:'avatar',id:'pulso-preciso-avatar',label:'Avatar Pulso preciso',detail:'Un corazón anatómico grabado sobre esmalte verde.'},
 {badge:'streak-5',kind:'avatar',id:'vigia-nocturno-avatar',label:'Avatar Vigía nocturno',detail:'Un fanal de guardia en latón, con el vidrio encendido.'},
 {badge:'fischer-64',kind:'title',id:'gran-maestro',label:'Gran maestro de guardia',detail:'Un título de perfil para tu victoria más difícil.'},
 {badge:'fischer-64',kind:'frame',id:'tablero',label:'Marco de Fischer',detail:'El rey de ajedrez corona el borde superior del marco.'},
 {badge:'fischer-64',kind:'cover',id:'fischer-nocturno',label:'Portada de Fischer',detail:'Un rey blanco de pie en el centro del tablero, rodeado de peones negros caídos.'},
 {badge:'perfect-1',kind:'cover',id:'pulso-preciso-cover',label:'Portada Pulso preciso',detail:'Un corazón grabado en esmalte verde, atravesado por un trazo dorado.'},
 {badge:'weekly',kind:'frame',id:'constancia',label:'Marco Constancia',detail:'Un borde de bronce para tu avatar.'},
 {badge:'century',kind:'library',id:'antigua',label:'Biblioteca antigua',detail:'Encuadernación envejecida con filetes de latón en los libros.'},
 {badge:'master-3',kind:'library',id:'atlas',label:'Atlas anatómico',detail:'Portadas cuadriculadas y numeración de atlas en los libros.'},
 {badge:'rapid-five',kind:'library',id:'guardia',label:'Guardia de noche',detail:'Lomos azul noche, acentos fríos y detalles de guardia.'},
 {badge:'perfect-1',kind:'title',id:'pulso-preciso',label:'Pulso preciso',detail:'Un título por tu primera ronda perfecta.'},
 {badge:'perfect-1',kind:'milestone',id:'pleno',label:'Primera ronda perfecta',detail:'Una tarjeta del día de tu primer repaso impecable.'},
 {badge:'recover-1',kind:'milestone',id:'segunda',label:'Segunda oportunidad',detail:'Una tarjeta de tu quinto error superado.'},
 {badge:'streak-5',kind:'frame',id:'guardia-sostenida-frame',label:'Marco Guardia sostenida',detail:'Bronce cálido y un fanal de guardia grabado en el borde.'},
 {badge:'streak-5',kind:'cover',id:'guardia-sostenida-cover',label:'Portada Guardia sostenida',detail:'Un fanal encendido sobre el esmalte de una guardia nocturna.'},
 {badge:'surgery-80',kind:'frame',id:'sutura-plata',label:'Marco Sutura de plata',detail:'Un marco de plata con puntadas de sutura alrededor del borde.'},
 {badge:'master-4',kind:'cover',id:'atlas-de-sala-cover',label:'Portada Atlas de sala',detail:'Un atlas abierto con grabados y anotaciones de estudio.'},
].map(Object.freeze));
export const REWARD_KINDS=Object.freeze(['title','frame','cover','library','milestone','avatar']);
export const rewardFor=(kind,id)=>ACHIEVEMENT_REWARDS.find(r=>r.kind===kind&&r.id===id);
export function eligibleRewards(value,earned){
 const owns=new Set(earned);
 return Object.fromEntries(REWARD_KINDS.flatMap(kind=>{
  const reward=rewardFor(kind,value?.[kind]);
  return reward&&owns.has(reward.badge)?[[kind,reward.id]]:[];
 }));
}
const ids=new Set([...rules.map(row=>row.id),FISCHER_BADGE.id,DUEL_WINS_BADGE.id]);
const text=(value,n)=>typeof value==='string'?Array.from(value.replace(/[\p{Cc}\u202A-\u202E\u2066-\u2069]/gu,' ').trim().replace(/\s+/gu,' ')).slice(0,n).join(''):'';
export function privateProfile(value){
 const rewards=Object.fromEntries(REWARD_KINDS.flatMap(kind=>rewardFor(kind,value?.rewards?.[kind])?[[kind,value.rewards[kind]]]:[]));
 return {...(Object.keys(rewards).length?{rewards}:{}),name:text(value?.name,48),avatar:avatars.has(value?.avatar)?value.avatar:'initials',color:colors.has(value?.color)?value.color:'blue',banner:banners.has(value?.banner)?value.banner:'aurora',bio:text(value?.bio,160),focus:text(value?.focus,55),showProfile:value?.showProfile===true,showProgress:value?.showProgress===true,showAchievements:value?.showAchievements===true,featured:Array.isArray(value?.featured)?[...new Set(value.featured.filter(x=>ids.has(x)))].slice(0,3):[]};
}
export function achievementsFor(metrics){
 return rules.map(({key,...rule})=>{
  const current=key==='surgeryCoverage'?(metrics?.surgery?.total>0?Math.floor(metrics.surgery.correct*100/metrics.surgery.total):0):metricOf(metrics,key)||0;
  return {...rule,current,unlocked:current>=rule.target};
 });
}
export const additionalSocialMetrics=['distinctCorrect','activeDays','recovered','strongRuns','perfectRuns','answerStreak','plantsUnlocked'];
export function validSocialMetrics(me){
 const required=['attempts','correct','explored','streak','bestStreak','sessions','asOf'];
 const valid=x=>Number.isSafeInteger(x)&&x>=0&&x<=10_000_000;
 if(!me||!required.every(k=>valid(me[k]))||!additionalSocialMetrics.every(k=>me[k]===undefined||valid(me[k])))return null;
 const m=Object.fromEntries([...required,...additionalSocialMetrics].map(k=>[k,me[k]??0]));
 // The added fields are optional on the wire to retain compatibility with older tabs.
 if(m.correct>m.attempts||m.explored>m.attempts||m.bestStreak>m.attempts||m.streak>m.bestStreak||m.asOf<18_000||
    m.distinctCorrect>Math.min(m.explored,m.correct)||m.activeDays>m.attempts||m.recovered>m.distinctCorrect||m.perfectRuns>m.strongRuns||m.strongRuns>m.sessions)return null;
 if(m.answerStreak>m.distinctCorrect||m.plantsUnlocked>200)return null;
 if(me.surgery!==undefined){
  const {total,correct}=me.surgery||{};
  if(!valid(total)||total<1||total>16000||!valid(correct)||correct>total||correct>m.correct)return null;
  m.surgery={total,correct};
 }
 // Optional per-specialty counts: known keys only, each within distinct correct answers.
 const sp=me.specialties;
 if(sp!==undefined){
  if(!sp||typeof sp!=='object'||Array.isArray(sp))return null;
  const entries=Object.entries(sp);
  if(entries.some(([k,v])=>!specialtyIds.has(k)||!valid(v)||v>m.distinctCorrect))return null;
  const kept=entries.filter(([,v])=>v>0);
  if(kept.length)m.specialties=Object.fromEntries(kept.sort(([a],[b])=>a.localeCompare(b)));
 }
 return m;
}
export function preserveSocialMilestones(before,next){
 if(!before)return next;
 if(!next||before.attempts>next.attempts)return before;
 const m={...next,bestStreak:Math.max(before.bestStreak,next.bestStreak),sessions:Math.max(before.sessions,next.sessions)};
 for(const key of additionalSocialMetrics)m[key]=Math.max(before[key],next[key]);
 const sp={};
 for(const key of new Set([...Object.keys(before.specialties||{}),...Object.keys(next.specialties||{})]))sp[key]=Math.max(before.specialties?.[key]||0,next.specialties?.[key]||0);
 // Do not let an older client erase the added fields; clamp against the current summary.
 m.distinctCorrect=Math.min(m.distinctCorrect,m.explored,m.correct);
 m.answerStreak=Math.min(m.answerStreak,m.distinctCorrect);
 // An older or offline tab does not erase the last verified Surgery summary.
 if(!m.surgery&&before.surgery&&before.surgery.correct<=m.correct)m.surgery=before.surgery;
 m.recovered=Math.min(m.recovered,m.distinctCorrect);
 m.strongRuns=Math.min(m.strongRuns,m.sessions);
 m.perfectRuns=Math.min(m.perfectRuns,m.strongRuns);
 for(const key of Object.keys(sp))sp[key]=Math.min(sp[key],m.distinctCorrect);
 if(Object.keys(sp).length)m.specialties=Object.fromEntries(Object.entries(sp).sort(([a],[b])=>a.localeCompare(b)));else delete m.specialties;
 if(before.asOf>next.asOf){m.streak=before.streak;m.asOf=before.asOf;}
 return m;
}
