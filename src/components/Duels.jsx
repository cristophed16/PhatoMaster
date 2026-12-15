import {ProfileName} from './Nameplate.jsx';
import QuestionTabs from './QuestionTabs.jsx';
import DuelAlternativeAnalysis from './DuelAlternativeAnalysis.jsx';
import {useDuelHistory} from './useDuelHistory.js';
import {DuelCoinReward} from './GoldCoin.jsx';
import DuelRewardDialog from './DuelRewardDialog.jsx';
import {privateProfile} from '../../server/social-profile-shape.js';
import {ProfileBadge} from './ProfileBadge.jsx';
import DuelStreakFlame from './DuelStreakFlame.jsx';
import ChoiceScratch,{useChoiceScratch} from './ChoiceScratch.jsx';
import React,{useDeferredValue,useEffect,useRef,useState} from 'react';
import {Activity,ArrowLeft,BookOpen,ChevronRight,Clock3,Heart,ListX,History,ShieldPlus,RotateCcw,Swords,Trophy,Users,Zap} from 'lucide-react';
import './duels.css';
import './duel-arena-design.css';
import './duel-arena-motion-v2.css';
import './duel-arena-pro.css';
import './duel-recovery.css';
import PrivateDuelPractice from './PrivateDuelPractice.jsx';
import DuelCopyQuestion from './DuelCopyQuestion.jsx';
import StudyFlag from './StudyFlag.jsx';
import {duelStudyQuestion} from '../core/duelStudyQuestion.js';
import {gardenSfx,prepareGardenSfx} from './garden-audio.js';
import './duel-faceoff.css';
import './duel-wildcards.css';
import './duel-correspondence.css';
import './duel-layout.css';
import './duel-player-look.css';

async function request(path,body,signal){
 const r=await fetch(path,body?{method:'POST',priority:body.action==='answer'?'high':'auto',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal}:{cache:'no-store',signal});
 const data=await r.json().catch(()=>null);
 if(!r.ok||!data)throw Error(data?.error||'No se pudo conectar. Vuelve a intentarlo.');
 return data;
}
const difficultyLabels={1:'Básica',2:'Intermedia',3:'Avanzada'};
const stateText={pending:'Pendiente',ready:'Turno disponible',waiting:'Turno terminado',countdown:'Comienza en unos segundos',playing:'En juego',finished:'Terminada',cancelled:'Cancelada',expired:'Vencida'};
const resultText=new Map([['victory','Victoria'],['defeat','Derrota'],['tie','Empate'],['none','Sin ganador']]);
function MatchStatus({match}){
 const result=match.state==='finished'?resultText.get(match.result):null;
 const label=result||(match.state==='pending'?(match.role==='guest'?'Reto recibido':'Esperando respuesta'):stateText[match.state]);
 return <span className={'duel-status-pill duel-status-'+(result?match.result:match.state)}>{label}</span>;
}
const duelLives=round=>round?.lives===5?5:3;
const timedByCorrespondence=round=>round?.timing==='correspondence';
const matchType=match=>timedByCorrespondence(match)?'Por correspondencia':match?.mode==='boss'?'Caso jefe':'';
const deadlineText=timestamp=>new Intl.DateTimeFormat('es-PE',{dateStyle:'medium',timeStyle:'short'}).format(timestamp);
function CorrespondenceCard({round,busy,start,clock}){
 const canStart=round.canStart&&clock+round.duration*1000<=round.deadline;
 return <section className="duel-postal-card" aria-label="Tu turno por correspondencia">
  <Clock3 size={22} aria-hidden="true"/><div>
   <h3>{round.state==='waiting'?round.self.eliminated?'Agotaste tus vidas':'Tu turno terminó':'Tú eliges cuándo jugar'}</h3>
   <p>{round.state==='waiting'?'El marcador y la comparación se abren cuando ambos terminen. Puedes salir y volver más tarde.':'Tendrás 10 minutos desde que pulses «Empezar mi turno». El reloj no se pausa si sales. Tu rival tiene su propio reloj.'}</p>
   <p className="small"><strong>{round.startOnAccept!==undefined?'Plazo del invitado para empezar:':'Cierre del reto:'}</strong> <time dateTime={new Date(round.deadline).toISOString()}>{deadlineText(round.deadline)}</time></p>
   {round.state==='ready'&&(canStart?<button type="button" className="primary" disabled={busy} onClick={start}>Empezar mi turno</button>:<p className="notice" role="status">Ya no quedan 10 minutos completos para empezar.</p>)}
  </div>
 </section>;
}
const letter=i=>String.fromCharCode(65+i);
const duelTextSizes=[85,100,115,130,150];
const textSizeKey=uid=>'pathomaster:duel-text:'+(uid||'device');
function savedDuelText(uid){
 try{const value=Number(window.localStorage.getItem(textSizeKey(uid)));return duelTextSizes.includes(value)?value:100;}
 catch{return 100;}
}
const availableAgainst=(source,friend)=>Boolean(source)&&(!source.opponents||source.opponents.includes(friend));
const format=ms=>{const t=Math.max(0,Math.ceil(ms/1000));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');};
function duelFriendLook(state,uid){
 const f=state?.friends?.find(entry=>entry.uid===uid);
 return f?.social?{...f.social,nameplateBadge:f.nameplateBadge}:f?.nameplateBadge?{nameplateBadge:f.nameplateBadge,badgeOnly:true}:null;
}
export default function Duels({openFriends,initialFriend='',initialRoom='',onOpenRoom,ownProfile,accountId,studyFlags={},onStudyFlag,onDuelMistakes}){
 const [board,setBoard]=useState(null),[activeTried,setActiveTried]=useState(false),[activeIssue,setActiveIssue]=useState(''),[friends,setFriends]=useState(null),[friend,choose]=useState(initialFriend),[duration,setDuration]=useState(180),[lives,setLives]=useState(3);
 const [banks,setBanks]=useState(null),[bank,setBank]=useState('original'),[topic,setTopic]=useState('mixto'),[shareBank,setShareBank]=useState(false);
 const [mode,setMode]=useState('classic'),[bossTopics,setBossTopics]=useState([]),[timing,setTiming]=useState('live');
 const [textSize,setTextSize]=useState(()=>savedDuelText(accountId));
 const sizeIndex=duelTextSizes.indexOf(textSize);
 function changeText(index){
  const size=duelTextSizes[index];
  if(!size)return;
  setTextSize(size);
  try{window.localStorage.setItem(textSizeKey(accountId),String(size));}catch{}
 }
 const postal=mode==='classic'&&timing==='correspondence';
 const source=banks?.find(item=>item.id===bank);
 const topics=mode==='boss'?bossTopics:source?.topics||[];
 const permitted=mode==='boss'||availableAgainst(source,friend);
 const chapterTopics=topics.filter(t=>t.group==='chapter'), chapterLabels=new Set(chapterTopics.map(t=>t.label));
 const [id,open]=useState(initialRoom),[round,setRound]=useState(null),[clock,tick]=useState(0),[busy,lock]=useState(false),[error,say]=useState('');
 const history=useDuelHistory('/api/duels','duels',!id&&activeTried,accountId,true);
 const [feedback,setFeedback]=useState(null),[picked,setPicked]=useState(null);
 const [rewardIntent,setRewardIntent]=useState(null);
 const reviewList=useRef(null),feedbackTimeout=useRef(null),mounted=useRef(false);
 useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;clearTimeout(feedbackTimeout.current);};},[]);
 const refreshRef=useRef(null);
 const mutation=useRef(false),selection=useRef(initialRoom),clockBase=useRef({server:0,local:0}),latest=useRef(null);
 function update(next){
  if(next.id!==selection.current)return;
  const old=latest.current;
  if(old?.id===next.id&&(old.version>next.version||(old.version===next.version&&old.serverNow>next.serverNow)))return;
  latest.current=next;
  clockBase.current={server:next.serverNow,local:performance.now()};tick(next.serverNow);
  setRound(next);
 }
 useEffect(()=>{
  if(banks||id&&round?.state!=='finished')return;
  const ctl=new AbortController();
  request('/api/duels?catalog=1',null,ctl.signal).then(d=>{const available=d.banks||[{id:'original',label:'Preguntas para duelos',topics:d.topics||[]}];
   setBossTopics(d.bossTopics||[]);setBanks(available);
   if(available.some(b=>b.id==='enam'&&!b.opponents))setBank('enam');}).catch(e=>{if(!ctl.signal.aborted)say(e.message);});
  return()=>ctl.abort();
 },[id,round?.state,banks]);
 useEffect(()=>{
  const ctl=new AbortController();
  let pending=false;
  async function refreshFriends(){
   if(pending||ctl.signal.aborted)return;
   pending=true;
   try{
    const next=await request('/api/friends',null,ctl.signal);
    if(!ctl.signal.aborted)setFriends(next);
   }catch(e){
    if(ctl.signal.aborted)return;
    // Never continue serving a previously seen rival look when access cannot be rechecked.
    setFriends(null);
    if(!id)say(e.message);
   }finally{pending=false;}
  }
  void refreshFriends();
  if(!id)return ()=>ctl.abort();
  const interval=setInterval(()=>{if(document.visibilityState!=='hidden')void refreshFriends();},15000);
  window.addEventListener('focus',refreshFriends);
  return()=>{ctl.abort();clearInterval(interval);window.removeEventListener('focus',refreshFriends);};
 },[id]);
 useEffect(()=>{
  let stopped=false,pending=false;const ctl=new AbortController();
  async function refresh(event){
   const current=latest.current;
   if(stopped||pending||mutation.current||document.visibilityState==='hidden'||id&&['expired','cancelled'].includes(current?.state))return;
   if(id&&current?.state==='finished'){
    const isReturn=event===true||event?.type==='focus'||event?.type==='visibilitychange';
    if(!isReturn)return;
   }
   pending=true;
   try{
    if(id){const d=await request('/api/duels?id='+encodeURIComponent(id),null,ctl.signal);if(!stopped&&!mutation.current)update(d);}
    else{const d=await request('/api/duels?scope=active&badges=1',null,ctl.signal);if(!stopped&&!mutation.current){setBoard(d.duels);setActiveIssue('');}}
   }catch(e){if(!stopped&&!mutation.current)(id?say:setActiveIssue)(e.message);}
   finally{pending=false;if(!stopped&&!id)setActiveTried(true);}
  }
  refreshRef.current=refresh;
  void refresh();
  const timer=setInterval(refresh,id?1500:3000);
  window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
  return()=>{stopped=true;ctl.abort();clearInterval(timer);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[id]);
 useEffect(()=>{
  if(round?.state==='finished'&&round.review)onDuelMistakes?.(round,accountId);
 },[round?.id,round?.state]);
 useEffect(()=>{if(!id)return;
  let last=-1;const t=setInterval(()=>{
   if(['finished','expired','cancelled'].includes(latest.current?.state)){clearInterval(t);return;}
   const b=clockBase.current,now=b.server+performance.now()-b.local,end=latest.current?.ends||0;
   const second=Math.ceil((end-now)/1000);if(second!==last){last=second;tick(now);}
  },200);return()=>clearInterval(t);
 },[id]);
 useEffect(()=>{
  if(round?.state!=='countdown')return;
  const b=clockBase.current;
  const t=setTimeout(()=>refreshRef.current?.(),Math.max(0,round.starts-b.server-performance.now()+b.local)+20);
  return()=>clearTimeout(t);
 },[id,round?.state,round?.starts]);
 function showQuestion(index){
  const element=reviewList.current?.querySelector('[data-review-index="'+index+'"]');
  if(!element)return;
  element.open=true;
  element.querySelector('summary')?.focus();
  element.scrollIntoView?.({block:'nearest'});
 }
 function show(v){if(onOpenRoom){onOpenRoom(v);return;}selection.current=v;latest.current=null;setRound(null);setFeedback(null);setPicked(null);clearTimeout(feedbackTimeout.current);open(v);say('');}
 const scratch=useChoiceScratch(round?.state==='playing'&&round.question?id+':'+round.question.token+':'+round.question.prompt:null);
 async function run(body){
  const startId=selection.current,before=latest.current;
  if(mutation.current||(body.action==='answer'&&(before?.question?.token!==body.token||scratch.isCrossed(body.choice))))return;
  mutation.current=true;lock(true);say('');
  let recheck=false;
  if(body.action==='answer'){prepareGardenSfx();setPicked(body.choice);setFeedback(null);clearTimeout(feedbackTimeout.current);}
  try{
   const next=await request('/api/duels',body);
   if(!mounted.current||selection.current!==startId)return;
   if(body.action==='create'||body.action==='rematch')show(next.id);
   if(body.action==='answer'&&before?.self&&next.self){
    const hit=next.self.correct>before.self.correct;
    gardenSfx(hit?'duel-correct':'duel-incorrect');
    const levelUp=Boolean(next.question?.level>before.question?.level);
    setFeedback({type:hit?'correct':'incorrect',version:next.version,levelUp,
      text:hit?(((next.wildcards?.stock??0)>(before.wildcards?.stock??0)||(next.self.streak===3&&next.hint?.unlocked&&!next.hint.used))?'Comodín ganado':'Acierto')+(Number.isFinite(next.self.points)&&Number.isFinite(before.self.points)?' · +'+(next.self.points-before.self.points)+' pts':''):'Perdiste una vida'});
    clearTimeout(feedbackTimeout.current);
    feedbackTimeout.current=setTimeout(()=>setFeedback(null),1550);
   }
   update(next);
  }
  catch(e){if(mounted.current){say(e.message);recheck=['answer','practiceAnswer','drillAnswer'].includes(body.action);}}
  finally{mutation.current=false;if(mounted.current){lock(false);setPicked(null);if(recheck)void refreshRef.current?.(true);}}
 }
 return <div className="duel-experience" style={{'--duel-reading-scale':textSize/100}}>
  {error&&<p className="notice" role="alert">{error}</p>}
  {!id?<><ArenaLobbyHeader ownProfile={ownProfile} friends={friends} onStart={()=>{const form=document.querySelector('.duel-form');if(form){form.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'center'});form.querySelector('select')?.focus({preventScroll:true});}else openFriends();}}/>{history.items.length>0&&<div className="pm-duel-recent-record" aria-label="Resultados de los últimos duelos cargados"><span>Últimos duelos cargados</span><b>{history.items.filter(match=>match.result==='victory').length} victorias</b><b>{history.items.filter(match=>match.result==='defeat').length} derrotas</b></div>}<div className="duels-grid">
   <section className="panel duel-panel duel-lobby-card"><h2><span className="duel-card-icon"><Users size={18} aria-hidden="true"/></span> Nuevo duelo</h2>
    <p>{postal?'Tu turno empieza al enviar el reto. Tu amigo tiene 48 horas para empezar el suyo.':'El reloj empieza cinco segundos después de que tu amigo acepte.'}</p>
    {friends?.friends?.length>0?<form className="duel-form" onSubmit={e=>{e.preventDefault();void run({action:'create',friend,duration:postal?600:duration,lives:mode==='boss'?3:lives,topic,mode,bank:mode==='boss'?'original':bank,shareBank,shareComparison:true,wildcards:true,...(postal?{timing:'correspondence'}:{})});}}>
      <label>Amigo<select required value={friend} onChange={e=>choose(e.target.value)}><option value="">Elige un amigo</option>{friends.friends.map(f=><option key={f.uid} value={f.uid}>{f.alias}</option>)}</select></label>
      {bossTopics.length>0&&<fieldset className="duel-mode-picker"><legend>Modo de juego</legend><div className="duel-mode-options">{[['classic','Duelo clásico','Preguntas del banco'],['boss','Caso jefe','Una historia · 3 decisiones']].map(([value,title,subtitle])=><label key={value}><input type="radio" name="duel-mode" value={value} checked={mode===value} onChange={()=>{setMode(value);setTopic('mixto');setShareBank(false);}}/><span><strong>{title}</strong><small>{subtitle}</small></span></label>)}</div></fieldset>}
      {mode==='classic'&&<fieldset className="duel-mode-picker"><legend>Formato del duelo</legend><div className="duel-mode-options">{[['live','En vivo','Juegan al mismo tiempo'],['correspondence','Por correspondencia','Juegan cuando puedan']].map(([value,title,subtitle])=><label key={value}><input type="radio" name="duel-timing" value={value} checked={timing===value} onChange={()=>setTiming(value)}/><span><strong>{title}</strong><small>{subtitle}</small></span></label>)}</div></fieldset>}
      {mode==='classic'&&banks?.length>1&&<label>Banco<select value={bank} onChange={e=>{const next=e.target.value;setBank(next);setTopic(banks.find(b=>b.id===next)?.topics[0]?.id||'mixto');setShareBank(false);}}>{banks.map(b=><option value={b.id} key={b.id}>{b.label}</option>)}</select></label>}
      <label>{mode==='boss'?'Área del caso':'Tema del duelo'}<select value={topic} onChange={e=>setTopic(e.target.value)} disabled={!topics?.length}>
       {!topics?.length?<option value="mixto">Cargando temas…</option>:<>{topics.filter(t=>t.group!=='chapter'&&!chapterLabels.has(t.label)).map(t=><option key={t.id} value={t.id}>{t.label}{mode==='classic'?' ('+t.count+')':''}</option>)}{chapterTopics.length>0&&<optgroup label="Capítulos del ENAM">{chapterTopics.map(t=><option key={t.id} value={t.id}>{t.label} ({t.count})</option>)}</optgroup>}</>}
      </select></label>
      {mode==='classic'&&<fieldset className="duel-mode-picker duel-lives-picker"><legend>Vidas por jugador</legend><div className="duel-mode-options">{[3,5].map(n=><label key={n}><input type="radio" name="duel-lives" value={n} checked={lives===n} onChange={()=>setLives(n)}/><span><strong>{n} vidas</strong></span></label>)}</div></fieldset>}
      {postal?<p className="duel-postal-rules"><Clock3 size={16} aria-hidden="true"/><span>10 minutos por turno · 48 horas para iniciar el turno invitado</span></p>:<label>Tiempo por duelo<select value={duration} onChange={e=>setDuration(Number(e.target.value))}>{Array.from({length:10},(_,i)=>i+1).map(n=><option key={n} value={n*60}>{n} {n===1?'minuto':'minutos'}</option>)}</select></label>}

      {mode==='classic'&&source?.opponents&&friend&&!permitted&&<p className="small">Elige al amigo que comparte este banco.</p>}
      {mode==='classic'&&bank==='crimed'&&<label className="duel-share-confirm"><input type="checkbox" checked={shareBank} onChange={e=>setShareBank(e.target.checked)}/><span>Compartir solo las preguntas de este duelo (máximo 40).</span></label>}
      <button className="primary" disabled={!friends.friends.some(f=>f.uid===friend)||!permitted||!topics.some(t=>t.id===topic)||(mode==='classic'&&bank==='crimed'&&!shareBank)||busy}>{postal?'Enviar y empezar':'Enviar reto'}</button>
    </form>:friends?<><p>Conecta con alguien en Amigos para empezar. Solo ustedes dos verán el resultado.</p><button onClick={openFriends}>Ir a Amigos</button></>:<p>Cargando amigos…</p>}

   </section>
   <section className="panel duel-panel duel-lobby-card"><h2><span className="duel-card-icon"><Trophy size={18} aria-hidden="true"/></span> Retos y partidas</h2>
    {activeIssue&&<p role="status">{activeIssue} <button type="button" className="plain" onClick={()=>refreshRef.current?.()}>Actualizar duelos</button></p>}
    {board===null?(!activeIssue&&<p role="status">Cargando duelos activos…</p>):board.length?<ul className="duel-list">{board.map(d=><li key={d.id}><button type="button" onClick={()=>show(d.id)}><span className="duel-match-item"><b><ProfileName name={d.opponent||'Partida'} badge={d.opponentBadge}/></b><small>{[matchType(d),d.topicLabel,d.duration?d.duration/60+' min':'',d.duration?duelLives(d)+' vidas':''].filter(Boolean).join(' · ')}</small></span><MatchStatus match={d}/><ChevronRight size={16} aria-hidden="true"/></button></li>)}</ul>:<p>No tienes duelos activos.</p>}
    <h3>Últimos duelos</h3>
    {history.items.length>0&&<ul className="duel-list">{history.items.map(d=><li key={d.id}><button type="button" onClick={()=>show(d.id)}><span className="duel-match-item"><b><ProfileName name={d.opponent||'Partida'} badge={d.opponentBadge}/></b><small>{[matchType(d),d.topicLabel,d.duration?d.duration/60+' min':'',d.duration?duelLives(d)+' vidas':''].filter(Boolean).join(' · ')}</small></span><MatchStatus match={d}/><ChevronRight size={16} aria-hidden="true"/></button></li>)}</ul>}
    {history.loading&&<p role="status">Cargando historial…</p>}
    {history.error&&<p role="status">{history.error}</p>}
    {!history.loading&&!history.error&&!history.items.length&&!history.next&&<p>Todavía no tienes partidas finalizadas.</p>}
    {(history.next||history.error)&&<button type="button" disabled={history.loading} onClick={history.load}>{history.error?'Reintentar carga':'Cargar duelos anteriores'}</button>}

   </section>
  </div></>:<>
   <button type="button" className="text-button duel-return" disabled={busy} onClick={()=>round?.state==='finished'?setRewardIntent('exit'):show('')}><ArrowLeft size={17} aria-hidden="true"/> Volver a Duelos</button>
   {!round?<p className="panel">Cargando partida…</p>:<section className={'panel duel-panel duel-game duel-phase-'+round.state} data-feedback={feedback?.type} aria-label="Partida">
    <header className="duel-match-head"><div><span className={'duel-match-status duel-status-'+round.state}>{stateText[round.state]}</span><h2>{(timedByCorrespondence(round)?'Duelo por correspondencia':round.mode==='boss'?'Caso jefe':'Duelo')}{round.opponent&&<> con <ProfileName name={round.opponent} badge={duelFriendLook(friends,round.opponentUid)?.nameplateBadge}/></>}</h2>{round.topicLabel&&<p className="duel-topic-label">{round.bank&&round.bank!=='original'?round.bankLabel+' · ':''}{round.topicLabel} · {round.totalQuestions} {round.mode==='boss'?'etapas':'preguntas'}</p>}</div>

     <div className="duel-text-control" role="group" aria-label="Tamaño del texto">
      <button type="button" aria-label="Reducir texto" title="Reducir texto" disabled={sizeIndex===0} onClick={()=>changeText(sizeIndex-1)}>A−</button>
      <button type="button" aria-label="Restablecer tamaño del texto" title="Restablecer: 100 %" onClick={()=>changeText(1)}><span aria-live="polite">{textSize}%</span></button>
      <button type="button" aria-label="Agrandar texto" title="Agrandar texto" disabled={sizeIndex===duelTextSizes.length-1} onClick={()=>changeText(sizeIndex+1)}>A+</button>
     </div>
    </header>
    {['pending','countdown','playing','ready','waiting'].includes(round.state)&&<Arena round={round} clock={clock} ownLook={ownProfile} rivalLook={duelFriendLook(friends,round.opponentUid)}/>}
    {round.state==='pending'&&timedByCorrespondence(round)&&<p className="small">{round.startOnAccept?'Plazo para empezar:':'Cierre del reto:'} <time dateTime={new Date(round.deadline).toISOString()}>{deadlineText(round.deadline)}</time>.</p>}
    {round.state==='pending'&&round.wildcardRules&&<p className="small muted">Un comodín cada tres aciertos seguidos. Puedes guardar hasta tres y activar uno a la vez.</p>}
    {round.state==='pending'&&(round.role==='guest'?<><p>{round.opponent} te retó a {round.duration/60} min. {timedByCorrespondence(round)?(round.startOnAccept?'Tu cronómetro empieza al aceptar.':'Al aceptar podrás elegir cuándo empezar tu turno.'):'Confirma que ambos están listos antes de empezar.'}</p>{round.wildcardRules&&<p className="small">Acierto: 100 pts · Con comodín: 50 pts · Error: 0 pts.</p>}{round.comparison&&<p>Si aceptas, solo ustedes dos podrán comparar las respuestas de esta partida al finalizar.</p>}<div className="duel-actions"><button className="primary" disabled={busy||(timedByCorrespondence(round)&&(round.startOnAccept?clock>=round.deadline:clock+round.duration*1000>round.deadline))} onClick={()=>run({action:'accept',id,shareComparison:true,wildcards:true})}>{timedByCorrespondence(round)&&!round.startOnAccept?'Aceptar reto':'Aceptar y empezar'}</button><button disabled={busy} onClick={()=>run({action:'cancel',id})}>Rechazar</button></div></>:<><p>Tu amigo verá el reto en Amigos. {timedByCorrespondence(round)?'No necesitas quedarte en esta pantalla.':'Mantén esta pantalla abierta.'}</p><button disabled={busy} onClick={()=>run({action:'cancel',id})}>Cancelar reto</button></>)}
    {timedByCorrespondence(round)&&['ready','waiting'].includes(round.state)&&<CorrespondenceCard round={round} clock={clock} busy={busy} start={()=>run({action:'start',id})}/>}
    {round.state==='expired'&&<p>{timedByCorrespondence(round)?'El reto cerró sin ganador porque ambos turnos no se completaron con respuestas. Puedes crear otro desde Duelos.':'El reto venció. Puedes crear otro desde Duelos.'}</p>}
    {round.state==='cancelled'&&<p>La partida se canceló antes de empezar.</p>}
    {(round.state==='playing'||feedback)&&<div className="duel-feedback-lane" aria-live="polite" aria-atomic="true">
     {picked!==null&&<span className="duel-feedback-chip">Enviando…</span>}
     {feedback&&<span key={feedback.version} data-feedback={feedback.type} className="duel-feedback-chip">{feedback.text}</span>}
     {feedback?.levelUp&&<span key={'level-'+feedback.version} className="duel-level-up">Sube el nivel · {difficultyLabels[round.question?.level]}</span>}
    </div>}
    {round.state==='playing'&&<>

     {round.self.eliminated?<p className="duel-eliminated" role="status">Agotaste tus vidas. Tu rival puede seguir jugando.</p>:round.question&&clock<round.ends?<fieldset key={round.question.token} aria-busy={picked!==null} className="duel-question"><legend><span className="duel-case-heading"><span className="duel-case-count">{round.question.stage||'Pregunta'} {round.question.token+1}{round.totalQuestions?' / '+round.totalQuestions:''}</span>{difficultyLabels[round.question.level]&&<span className={'duel-difficulty duel-difficulty-'+round.question.level}>Nivel {round.question.level} · {difficultyLabels[round.question.level]}</span>}</span><span className="duel-case-text">{round.question.prompt}</span></legend>
      {round.question.questionId&&<div className="duel-question-marking"><StudyFlag question={duelStudyQuestion(round.question,round.bank)} flags={studyFlags} onChange={onStudyFlag}/></div>}
      {round.wildcards&&<Wildcards state={round.wildcards} busy={busy} apply={kind=>run({action:'wildcard',id,token:round.question.token,kind})}/>}
      {!round.wildcards&&round.hint?.unlocked&&!round.hint.used&&<button type="button" className="duel-wildcard" disabled={busy} onClick={()=>run({action:'hint',id,token:round.question.token})}><Zap size={17} aria-hidden="true"/> Descartar alternativas <small>1 uso por duelo</small></button>}
      {round.question.options.some(o=>o===null)&&<p className="small muted" role="status">{round.question.options.filter(o=>o===null).length===2?'Dos alternativas incorrectas descartadas.':'Una alternativa incorrecta descartada.'}</p>}
      {round.question.options.map((o,i)=>o===null?null:<ChoiceScratch key={i} letter={letter(i)} crossed={scratch.isCrossed(i)} onToggle={()=>scratch.toggle(i)} disabled={busy}>
       <button type="button" className={'duel-answer'+(picked===i?' duel-answer-picked':'')} disabled={busy||scratch.isCrossed(i)} onClick={()=>run({action:'answer',id,token:round.question.token,choice:i})}><span>{letter(i)}</span><strong className="duel-answer-text pm-scratch-text">{o}</strong></button>
      </ChoiceScratch>)}
     </fieldset>:<p role="status">{round.self.exhausted?'Ya respondiste todas las preguntas. Espera el resultado.':'Se acabó el tiempo. Cargando el marcador…'}</p>}
    </>}
    {round.state==='finished'&&<>
     {round.winner===round.role&&<div className="duel-sparks" aria-hidden="true">{Array.from({length:8},(_,i)=><i key={i} style={{'--angle':i*45+'deg','--delay':i*21+'ms'}}/>)}</div>}
     <Arena round={round} clock={clock} ownLook={ownProfile} rivalLook={duelFriendLook(friends,round.opponentUid)}/>
    </>}
    {round.recovery?.length>0&&<Recovery key={round.id} round={round} clock={clock} showQuestion={showQuestion} onSolved={(index,right,solution)=>{
     const current=latest.current;
     if(!mounted.current||current?.id!==round.id||current.state!=='finished')return;
     update({...current,review:current.review.map((q,i)=>i===index?{...q,recoverySolved:true,recoverySelected:right,optionNotes:solution?.notes}:q)});
    }}/>}
    {round.studyPractice&&<DuelPractice key={'studying-'+round.id} practice={round.studyPractice} finished={round.state==='finished'} busy={busy} submit={(token,choice)=>run({action:round.studyPractice.phase==='recovery'?'drillAnswer':'practiceAnswer',id,token,choice})}/>}
    {round.state==='finished'&&!round.studyPractice&&round.practice?.length>0&&<PrivateDuelPractice key={'practice-'+round.id} remaining={round.practice}/>}
    {round.state==='finished'&&<>
     {round.highlight&&!round.timeline?.length&&<section className="duel-decisive" aria-labelledby="duel-decisive-title">
      <div className="duel-decisive-head"><Zap size={21} aria-hidden="true"/><h3 id="duel-decisive-title">La jugada decisiva</h3></div>
      <p>{momentLabel(round.highlight,round)}</p><strong>{round.highlight.index+1}. {round.highlight.prompt}</strong>
      <button className="text-button" type="button" onClick={()=>showQuestion(round.highlight.index)}>Ver esta pregunta</button>
     </section>}
     {round.wildcardHistory?.length>0&&<WildcardHistory round={round} showQuestion={showQuestion}/>}
     {round.timeline?.length>0&&<Replay round={round} showQuestion={showQuestion}/>}
     <div className="duel-actions duel-rematch">
      {(!round.bank||round.bank==='original'||availableAgainst(banks?.find(b=>b.id===round.bank),round.opponentUid))?<><button className="primary" type="button" disabled={busy} onClick={()=>setRewardIntent('rematch')}><RotateCcw size={17} aria-hidden="true"/> Pedir la revancha</button>
      <span className="small muted">{round.bank&&round.bank!=='original'?'La revancha comparte otra selección de la misma biblioteca con esta persona.':timedByCorrespondence(round)?'Mismo tema, 10 minutos por turno y un nuevo plazo de 48 horas.':round.mode==='boss'?'Mismo rival, modo y tiempo.':'Mismo rival, tema y tiempo.'} Tu amigo debe aceptar.</span></>:<span className="small muted">Quien tiene acceso al banco puede pedir la revancha con ese mismo tema.</span>}
      <button type="button" disabled={busy} onClick={()=>setRewardIntent('exit')}>Terminar duelo</button>
     </div>
     {rewardIntent&&<DuelRewardDialog intent={rewardIntent} won={round.winner===round.role} coins={round.gardenCoins} bonus={round.gardenCoinBonus} scoreBonus={round.gardenCoinScoreBonus}
      onBack={()=>setRewardIntent(null)} onContinue={()=>{
       setRewardIntent(null);
       if(rewardIntent==='rematch')void run({action:'rematch',id,shareComparison:true,shareBank:round.bank!=='original',wildcards:true});
       else show('');
      }}/>}
     {round.review.length>0&&<section ref={reviewList}><h3>{round.comparison?'Comparar respuestas':'Revisa tus respuestas'}</h3>
      {round.comparison&&<div className="duel-compare-key"><span>Tú</span><span><ProfileName name={round.opponent} badge={duelFriendLook(friends,round.opponentUid)?.nameplateBadge}/></span></div>}
      {round.review.map((q,i)=><details className="duel-review" key={i} data-review-index={i} data-decisive={round.highlight?.index===i?'true':undefined}>
       <summary><span className="duel-review-prompt">{i+1}. {q.prompt}</span>
        {round.comparison?<span className="duel-compare-line"><PickStatus label="Tú" pick={q.selected??q.practiceSelected} answer={q.answer} points={q.points} practice={q.practiceSelected!=null}/><PickStatus label={round.opponent} pick={q.opponentSelected??q.opponentPracticeSelected} answer={q.answer} points={q.opponentPoints} practice={q.opponentPracticeSelected!=null}/></span>:<PickStatus label="Tú" pick={q.selected??q.practiceSelected} answer={q.answer} points={q.points} practice={q.practiceSelected!=null}/>}
       </summary>
       {q.recoverySelected!=null&&<p className="small">Tu recuperación: {letter(q.recoverySelected)} · {q.recoverySelected===q.answer?'Acierto':'Desacierto'}</p>}
       {q.selected!=null&&q.selected!==q.answer&&!q.recoverySolved?<p className="small muted">Resuelve esta pregunta en Tiempo de recuperación para consultar la clave y la explicación.</p>:<>
       <div className="duel-review-actions">{q.questionId&&<StudyFlag question={duelStudyQuestion(q,round.bank)} flags={studyFlags} onChange={onStudyFlag}/>}<DuelCopyQuestion prompt={q.prompt} options={q.options}/></div>
       <ul>{q.options.map((o,j)=><li key={j} className={j===q.answer?'correct':j===q.selected?'incorrect':''}>{letter(j)}. {o}
        {j===q.answer?' (correcta)':''}{j===q.selected?(round.comparison?' (tú)':j===q.answer?'':' (marcaste)'):''}{round.comparison&&j===q.opponentSelected?' ('+round.opponent+')':''}
       </li>)}</ul>{q.examReference&&<p className="small">{q.examUrl?<a href={q.examUrl} target="_blank" rel="noreferrer">{q.examReference}</a>:q.examReference}</p>}<QuestionTabs question={duelStudyQuestion(q,round.bank)} context="duel-review" surface={false} flags={studyFlags} onStudyFlag={onStudyFlag}><p>{q.explanation} {q.source&&<a href={q.source} target="_blank" rel="noreferrer">Ver fuente</a>}</p><DuelAlternativeAnalysis options={q.options} notes={q.optionNotes} answer={q.answer}/></QuestionTabs>
       </>}
      </details>)}
     </section>}
    </>}
   </section>}
  </>}
 </div>;
}

const wildcardTypes={
 discard:{name:'Descarte doble',Icon:ListX},
 skip:{name:'Salto táctico',Icon:History},
};
// Retired wildcards remain identifiable in the history of duels where they were used.
const wildcardName=kind=>kind==='rescue'?'Rescate':kind==='clinical'?'Pista clínica':wildcardTypes[kind]?.name;
function WildcardIcon({kind,size=16}){
 const Icon=kind==='rescue'?ShieldPlus:wildcardTypes[kind]?.Icon??Zap;
 return <Icon size={size} aria-hidden="true" focusable="false"/>;
}
function Wildcards({state,busy,apply}){
 const kinds=Object.keys(wildcardTypes), available=state.choices??[];
 return <section className="duel-tactics" aria-label="Comodines">
  <div className="duel-tactics-toolbar">
   <span className="duel-tactics-stock" title="Uno cada 3 aciertos seguidos; máximo 3." aria-label={`${state.stock} de 3 comodines disponibles`}><Zap size={15} aria-hidden="true"/> {state.stock}/3</span>
   {kinds.map(kind=><button key={kind} type="button" data-wildcard={kind} className="duel-tactic" title={wildcardTypes[kind].name} aria-label={wildcardTypes[kind].name}
    disabled={busy||Boolean(state.active)||!available.includes(kind)} onClick={()=>apply(kind)}><WildcardIcon kind={kind} size={20}/></button>)}
  </div>
  {state.active?.kind==='skip'&&<p className="duel-tactics-note" role="status"><WildcardIcon kind="skip"/>{state.returned||state.active.remaining===0?'Volvió la pregunta aplazada':`Vuelve en ${state.active.remaining}`}</p>}
  {state.returned&&state.active?.kind!=='skip'&&<p className="duel-tactics-note" role="status"><WildcardIcon kind="skip"/>Volvió la pregunta aplazada</p>}
  {state.cue&&<p className="duel-tactics-note" role="status"><span><strong>{state.cueType==='guide'?'Pista de razonamiento: ':'Pista clínica: '}</strong>{state.cue}</span></p>}
 </section>;
}
function WildcardHistory({round,showQuestion}){
 return <section className="duel-tactics-log" aria-labelledby="duel-tactics-log-title">
  <h3 id="duel-tactics-log-title">Comodines usados</h3>
  <ul>{round.wildcardHistory.map((move,i)=>{
   const actor=move.side===round.role?'Tú':round.players?.[move.side]?.alias??round.opponent;
   const name=wildcardName(move.kind)??'Comodín';
   return <li key={i}><button className="duel-tactics-entry" type="button" onClick={()=>showQuestion(move.index)} aria-label={`${actor} · ${name} · Pregunta ${move.index+1}`}>
    <span className="duel-tactic" data-wildcard={move.kind} title={name}><WildcardIcon kind={move.kind}/></span>
    <strong>{actor}</strong><span>Pregunta {move.index+1}</span>
   </button></li>;
  })}</ul>
 </section>;
}

function Replay({round,showQuestion}){
 return <section className="duel-replay" aria-label="Repetición del duelo">
  <h3><RotateCcw size={19} aria-hidden="true"/> Repetición del duelo</h3>
  <ol>{round.timeline.map((move,i)=><li key={i}>
   <button type="button" className="duel-replay-event" data-kind={move.kind} onClick={()=>showQuestion(move.index)}>
    <span className="duel-replay-icon" aria-hidden="true">{move.kind==='wildcard'?<WildcardIcon kind={move.wildcard}/>:move.kind==='last-life'?<Heart size={16}/>:<Activity size={16}/>}</span>
    <span><strong>{momentLabel(move,round)}</strong><small>Pregunta {move.index+1}{round.highlight?.kind===move.kind&&round.highlight?.index===move.index&&round.highlight?.side===move.side?' · Jugada clave':''}</small></span>
    <span className="duel-replay-score" aria-label={'Marcador: tú '+move[round.role]+', '+round.opponent+' '+move[round.role==='host'?'guest':'host']}>{move[round.role]} : {move[round.role==='host'?'guest':'host']}</span>
   </button>
  </li>)}</ol>
 </section>;
}

function DuelPractice({practice,finished,busy,submit}){
 const [started,setStarted]=useState(practice.completed>0);
 const q=practice.question,recovering=practice.phase==='recovery';
 const title=useRef(null);
 useEffect(()=>{if(started&&q)title.current?.focus();},[started,q?.index]);
 return <section className="duel-recovery duel-private-practice" aria-label={recovering?"Tiempo de recuperación":"Práctica sin puntos"}>
  <div className="duel-recovery-head"><div><span className="duel-recovery-kicker"><BookOpen size={16} aria-hidden="true"/> SIN PUNTOS</span><h3>{recovering?"Tiempo de recuperación":"Práctica del duelo"}</h3></div><span className="duel-recovery-time">{practice.completed}/{practice.total}</span></div>
  <div className="duel-recovery-inner">
   {!q?<p role="status">{finished?'Práctica completada. El marcador no cambió.':'Práctica completada. La comparación se abre al finalizar la partida.'}</p>:!started?
    <button type="button" className="primary" onClick={()=>setStarted(true)}>{recovering?'Empezar recuperación':'Continuar la prueba'}</button>:
    <fieldset className="duel-retry"><legend className="duel-recovery-prompt"><span ref={title} tabIndex={-1}>{q.index+1}. {q.prompt}</span></legend>
     {q.options.map((o,k)=><button key={k} type="button" className="duel-retry-option" disabled={busy} onClick={()=>submit(q.index,k)}><span aria-hidden="true">{letter(k)}</span><strong>{o}</strong></button>)}
    </fieldset>}
  </div>
 </section>;
}
function Recovery({round,clock,showQuestion,onSolved}){
 const items=round.recovery||[],finished=round.state==='finished';
 const [selected,setSelected]=useState(null),[retries,setResults]=useState({}),[pending,setPending]=useState(null),[error,setError]=useState('');
 const busy=useRef(false);
 const results={...Object.fromEntries(items.map(q=>[q.index,{...(q.savedWrong?.length?{wrong:q.savedWrong}:{}),...(q.savedRetry||{})}])),...retries};
 const item=items.find(x=>x.index===selected)||items.find(x=>x.canRetry)||items[0];
 if(!item)return null;
 const i=item.index,current=results[i]||{},solution=current.solution;
 const solved=Object.values(results).filter(value=>value.solution).length;
 const next=items.find(x=>x.index!==i&&!results[x.index]?.solution&&x.canRetry);
 async function retry(choice){
  if(busy.current||!item.canRetry||solution||choice===item.selected||current.wrong?.includes(choice))return;
  busy.current=true;setPending(i);setError('');setSelected(i);
  try{
   const check=await request('/api/duels',{action:'recover',id:round.id,token:i,choice});
   if(check.correct)onSolved?.(i,choice,check.solution);
   setResults(old=>({...old,[i]:check.correct?{...old[i],right:choice,solution:check.solution}:{...old[i],wrong:[...(old[i]?.wrong||[]),choice]}}));
  }catch(e){setError(e.message);}
  finally{busy.current=false;setPending(null);}
 }
 const select=j=>{setError('');setSelected(j);};
 return <section className="duel-recovery" aria-label="Tiempo de recuperación">
  <div className="duel-recovery-head"><div><span className="duel-recovery-kicker"><BookOpen size={16} aria-hidden="true"/> REPASO PRIVADO</span><h3>Tiempo de recuperación</h3></div>{!finished&&!timedByCorrespondence(round)&&<span className="duel-recovery-time">{format(Math.max(0,round.ends-clock))}</span>}</div>
  <div className="duel-recovery-inner">
   <div className="duel-recovery-tabs" aria-label="Tus desaciertos">{items.map(x=><button type="button" key={x.index} aria-pressed={x.index===i} onClick={()=>select(x.index)}>Pregunta {x.index+1}{results[x.index]?.solution?' ✓':''}</button>)}</div>
   <div className="duel-recovery-case" key={i}>
    <fieldset className="duel-retry"><legend className="duel-recovery-prompt">{item.prompt}</legend>
     {item.options.map((option,k)=>{
      const state=k===current.right?'hit':k===item.selected||current.wrong?.includes(k)?'miss':undefined;
      const label=k===item.selected?' «Marcaste esta»':state==='miss'?' «Incorrecta»':state==='hit'?' «Correcta»':'';
      return <button type="button" className="duel-retry-option" key={k} data-result={state} disabled={!item.canRetry||pending!==null||Boolean(solution)||Boolean(state)} onClick={()=>retry(k)}>
       <span aria-hidden="true">{letter(k)}</span><strong>{option}</strong><span className="duel-retry-mark" aria-hidden="true">{state==='miss'?'×':state==='hit'?'✓':''}</span>
       <span className="duel-visually-hidden">{label}</span>
      </button>;
     })}
    </fieldset>
    {!item.canRetry&&!solution&&<p className="small" role="status">{timedByCorrespondence(round)?'El reintento se abre al cerrar la partida.':'Podrás corregir al finalizar. Mientras tanto, continúa sin puntos.'}</p>}
    {error&&<p className="small" role="alert">{error}</p>}
    {item.canRetry&&!solution&&current.wrong?.length>0&&<p className="small" role="status">Esa no es. Prueba otra alternativa.</p>}
    {solution&&<div className="duel-recovery-answer">
     <p className="duel-recovery-success" role="status">Recuperada · {solved}/{items.length}</p>
     {solution.book&&<section><h4>Comentario del libro</h4>{solution.examReference&&<p className="small muted">{solution.examReference}</p>}<p className="duel-book-comment">{solution.book}</p></section>}
     <section><h4>Análisis ampliado</h4><p>{solution.summary} <a href={solution.source} target="_blank" rel="noreferrer">Fuente</a></p>
      <DuelAlternativeAnalysis options={item.options} notes={solution.notes} answer={current.right}/>
     </section>
     {solution.pearl&&<aside className="duel-recovery-mini"><h4>Perla clínica</h4><p>{solution.pearl.text} <a href={solution.pearl.source} target="_blank" rel="noreferrer">Fuente</a></p></aside>}
     {solution.mini&&<details className="duel-recovery-mini"><summary>Probar con otro caso</summary><p>{solution.mini}</p><details><summary>Ver respuesta de la minipregunta</summary><p>{solution.miniAnswer} <a href={solution.miniSource} target="_blank" rel="noreferrer">Fuente</a></p></details></details>}
     {next&&<button type="button" className="primary duel-recovery-next" onClick={()=>select(next.index)}>Siguiente desacierto</button>}
     {!next&&finished&&<button type="button" className="text-button" onClick={()=>showQuestion(i)}>Ver en la comparación</button>}
    </div>}
   </div>
  </div>
 </section>;
}

function ArenaLobbyHeader({ownProfile,friends,onStart}){
 const first=friends?.friends?.[0],second=friends?.friends?.[1];
 const initials=alias=>String(alias||'').trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase()||'·';
 return <section className="duel-lobby-hero duel-entrance pm-duel-glass-hero" aria-labelledby="duel-lobby-title"><div className="duel-lobby-art" aria-hidden="true" hidden/>
  <div className="pm-duel-glass-avatars" aria-hidden="true"><ProfileBadge value={ownProfile}/>{first?<span className="pm-duel-friend-avatar">{initials(first.alias)}</span>:<span className="pm-duel-friend-avatar pm-duel-open-avatar"><Users size={20}/></span>}{second&&<span className="pm-duel-friend-avatar pm-duel-third-avatar">{initials(second.alias)}</span>}</div>
  <div className="duel-lobby-copy"><span className="duel-entrance-kicker"><i/> DESAFÍO 1 CONTRA 1</span><h2 id="duel-lobby-title" aria-label="Reta a un amigo">Arena clínica.</h2><p>Las mismas preguntas y el mismo tiempo para los dos.</p></div>
  <button type="button" className="pm-duel-hero-action" onClick={onStart}><Swords size={17} aria-hidden="true"/>Nuevo duelo</button>
 </section>;
}

function PickStatus({label,pick,answer,points,practice=false}){
 return <span className={pick==null?'duel-pick none':pick===answer?'duel-pick hit':'duel-pick miss'}><span className="duel-visually-hidden">{label}: </span>{pick==null?'Sin responder':(practice?'Práctica · ':'')+letter(pick)+(pick===answer?' · Acierto':' · Error')+(Number.isFinite(points)?' · '+points+' pts':'')}</span>;
}

function momentLabel(move,round){
 const self=move.side===round.role;
 const actor=self?'Tú':round.players?.[move.side]?.alias||'Tu rival';
 if(move.kind==='last-life')return actor+(self?' perdiste tu última vida aquí.':' perdió su última vida aquí.');
 if(move.kind==='wildcard')return actor+(self?' usaste ':' usó ')+(wildcardName(move.wildcard)??'el comodín')+'.';
 if(move.kind==='tie')return actor+(self?' igualaste el marcador aquí.':' igualó el marcador aquí.');
 return actor+(self?' tomaste la ventaja aquí.':' tomó la ventaja aquí.');
}
function Arena({round,clock,ownLook,rivalLook}){
 const phase=round.state,role=round.role,other=role==='host'?'guest':'host';
 const waiting=['pending','ready','waiting'].includes(phase),intro=phase==='countdown',live=phase==='playing',done=phase==='finished',postal=timedByCorrespondence(round);
 const deferredRival=useDeferredValue(round.rival);
 const a=done?round.players[role]:round.self||{},b=done?round.players[other]:(live&&!postal?deferredRival:round.rival)||{alias:round.opponent};
 const ms=(intro?round.starts:round.ends)-clock, full=intro?5000:round.duration*1000;
 const remaining=Number.isFinite(full)&&full>0?Math.min(1,Math.max(0,ms/full)):1;
 const pressure=live&&ms<=10000;
 const outcome=round.winner==='tie'?'Empate':round.winner==='none'?'Ambos quedaron fuera':round.winner===role?'¡Ganaste!':round.winner===other?round.players[other].alias+' ganó':'';
 const left=a.points??a.correct,right=b.points??b.correct;
 const status=live?(postal?'Tu turno':a.eliminated||b.eliminated?'Última vida perdida':left===right?'Igualados':left>right?'Vas arriba':'Rival arriba'):'';
 return <section className="duel-arena duel-stage" data-phase={phase} aria-label={done?'Marcador final':waiting?'Cara a cara':postal?'Marcador de tu turno':'Marcador en vivo'}>
  <div className="duel-stage-beam" aria-hidden="true"/>
  {done?<div className="duel-result-mast duel-stage-result" data-won={round.winner===role}>
    <span>{round.winner==='none'?'SIN GANADOR':'RESULTADO DEL DUELO'}</span><h3 className="duel-outcome">{outcome}</h3><DuelCoinReward coins={round.gardenCoins} bonus={round.gardenCoinBonus} scoreBonus={round.gardenCoinScoreBonus}/>
   </div>:null}
  <div className="duel-stage-grid">
   <ArenaPlayer player={a} maxLives={duelLives(round)} look={ownLook} self compact={live} waiting={waiting||intro} winner={done&&round.winner===role} />
   <div className="duel-stage-center">
    <span className="duel-stage-vs" aria-hidden="true">VS</span>
    {intro&&<div className="duel-stage-count"><span className="duel-visually-hidden" role="status">¡Prepárate! Las preguntas aparecerán en segundos.</span><b key={Math.ceil(ms/1000)} aria-hidden="true">{Math.max(0,Math.ceil(ms/1000))||'YA'}</b></div>}
    {waiting&&<span className="duel-stage-context">{round.duration/60} min{postal?' por turno':''}</span>}
    {(waiting||intro)&&<span className="duel-stage-context">{duelLives(round)} vidas</span>}
    {live&&<><span className="duel-stage-clock" data-pressure={pressure} aria-label="Tiempo restante"><Clock3 size={15} aria-hidden="true"/>{format(ms)}</span><span className="duel-stage-context">{status}</span></>}
   </div>
   <ArenaPlayer player={b} maxLives={duelLives(round)} look={rivalLook} compact={live} waiting={waiting||intro||postal&&live} masked={postal&&live} winner={done&&round.winner===other} />
  </div>
  {(live||intro)&&<div className="duel-stage-track" aria-hidden="true" data-pressure={pressure}><span key={phase} style={{'--duel-time':remaining}}/></div>}
 </section>;
}
const ArenaPlayer=React.memo(function ArenaPlayer({player,maxLives,look,self=false,waiting=false,compact=false,winner=false,masked=false}){
 const name=player.alias||(self?'Tú':'Rival'),errors=Math.max(0,Math.min(maxLives,player.livesLost??player.errors??0)),lives=maxLives-errors;
 const appearance=look&&!look.badgeOnly?privateProfile(look):null;
 const initials=Array.from(name.trim())[0]?.toLocaleUpperCase('es')||'?';
 const usePoints=Number.isFinite(player.points),score=usePoints?player.points:player.correct??0;
 return <div className="duel-station" data-side={self?'self':'rival'} data-compact={compact} data-pressure={lives===1?'last':lives===0?'out':undefined}>
  {appearance&&<span className="duel-station-cover" data-profile-banner={appearance.banner} data-reward-cover={appearance.rewards?.cover} aria-hidden="true"/>}
  <div className="duel-station-id">
   {appearance?<ProfileBadge animateAvatar className="duel-station-avatar" value={{...appearance,name:appearance.name||name}}/>:<span className="duel-station-avatar" aria-hidden="true">{initials}</span>}
   <div className="duel-station-name"><small>{self?'TÚ':'RIVAL'}</small><strong title={name}><ProfileName name={name} badge={look?.nameplateBadge}/></strong></div>
  </div>
  {masked&&<small className="duel-postal-masked">Marcador oculto</small>}
  {!waiting&&<><div className="duel-station-score" data-points={usePoints}><b key={score} data-zero={!score}>{score.toLocaleString('es-PE')}</b><span>{usePoints?'pts':player.correct===1?'acierto':'aciertos'}{usePoints&&<small>{player.correct??0} {player.correct===1?'acierto':'aciertos'}</small>}</span></div>
   <div className="duel-station-lives">
    <span key={errors} className="duel-station-hearts" aria-hidden="true">{Array.from({length:maxLives},(_,i)=><Heart key={i} size={16} fill={i<lives?'currentColor':'none'} data-lost={i>=lives}/>)}</span>
    <span>{lives}/{maxLives} vidas</span>
   </div>
   {compact&&player.streak>=3&&<span className="duel-station-streak" role={self?'status':undefined}><DuelStreakFlame streak={player.streak}/> En racha · {player.streak}</span>}
   {winner&&<span className="duel-station-winner"><Trophy size={14} aria-hidden="true"/> Ganador</span>}
  </>}
 </div>;
},(before,after)=>['maxLives','look','self','waiting','compact','winner','masked'].every(k=>before[k]===after[k])&&
 ['alias','points','correct','errors','livesLost','streak'].every(k=>before.player[k]===after.player[k]));
