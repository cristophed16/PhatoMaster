import {ProfileName} from './Nameplate.jsx';
import DuelAlternativeAnalysis from './DuelAlternativeAnalysis.jsx';
import {useDuelHistory} from './useDuelHistory.js';
import {DuelCoinReward} from './GoldCoin.jsx';
import DuelRewardDialog from './DuelRewardDialog.jsx';
import React,{useCallback,useEffect,useRef,useState} from 'react';
import {Check,Clock3,Heart,Send,Swords,Trophy,Users} from 'lucide-react';
import './group-duels.css';
import PrivateDuelPractice from './PrivateDuelPractice.jsx';
import DuelCopyQuestion from './DuelCopyQuestion.jsx';
import StudyFlag from './StudyFlag.jsx';
import {duelStudyQuestion} from '../core/duelStudyQuestion.js';
import {gardenSfx,prepareGardenSfx} from './garden-audio.js';

const endpoint='/api/group-duels';
export const groupRoute=id=>id?'grupo-'+id:'grupo';
const phases={lobby:'Sala de espera',countdown:'Por comenzar',playing:'En juego',finished:'Terminó',cancelled:'Cancelada',expired:'Vencida'};
const letters='ABCDE';
const statusText={ready:'Listo',invited:'Pendiente',declined:'No participa'};
const clockText=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
async function request(path='',body,signal){
 const r=await fetch(endpoint+path,body?{method:'POST',priority:body.action==='answer'?'high':'auto',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal}:{cache:'no-store',signal});
 const obj=await r.json().catch(()=>null);
 if(!r.ok||!obj)throw Error(obj?.error||'No se pudo conectar. Inténtalo de nuevo.');
 return obj;
}
export function useGroupRooms(accountId,enabled,needsActive=false){
 const [rooms,setRooms]=useState(null);
 const [issue,setIssue]=useState('');
 const current=useRef(0),started=useRef(null);
 const refresh=useCallback(async signal=>{
  const version=++current.current;
  try{
   const response=await request('?scope='+(needsActive?'active':'invites'),undefined,signal);
   if(version===current.current&&!signal?.aborted){setRooms({accountId,needsActive,items:Array.isArray(response.rooms)?response.rooms:[]});setIssue('');}
  }catch(e){if(version===current.current&&!signal?.aborted)setIssue(e.message);}
 },[accountId,needsActive]);
 useEffect(()=>{
  const ctrl=new AbortController();
  setRooms(null);setIssue('');
  if(!enabled)return;
  const tick=()=>{
   if(document.visibilityState==='hidden'||started.current===ctrl.signal)return;
   started.current=ctrl.signal;
   void refresh(ctrl.signal).finally(()=>{if(started.current===ctrl.signal)started.current=null;});
  };
  tick();
  const timer=window.setInterval(tick,6500);
  window.addEventListener('focus',tick);document.addEventListener('visibilitychange',tick);
  return()=>{ctrl.abort();clearInterval(timer);window.removeEventListener('focus',tick);document.removeEventListener('visibilitychange',tick);};
 },[refresh,enabled]);
 return {rooms:rooms&&rooms.accountId===accountId&&rooms.needsActive===needsActive?rooms.items:null,issue,refresh};
}
function Lobby({accountId,rooms,issue,refresh,open,openFriends}){
 const history=useDuelHistory(endpoint,'rooms',rooms!==null||!!issue,accountId);
 const [settings,setSettings]=useState(null),[fetchedFriends,setFetchedFriends]=useState(null);
 const [topic,setTopic]=useState('mixto'),[bank,setBank]=useState('original'),[duration,setDuration]=useState(300),[lives,setLives]=useState(3);
 const [selected,setSelected]=useState([]),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [loadError,setLoadError]=useState(''),[loadAttempt,retryLoad]=useState(0);
 const pending=useRef(false);
 useEffect(()=>{
  const ctrl=new AbortController();
  setLoadError('');
  Promise.all([request('?catalog=1',undefined,ctrl.signal),fetch('/api/friends',{cache:'no-store',signal:ctrl.signal}).then(r=>{
   if(!r.ok)throw Error('No se pudo cargar tu lista de amigos.');return r.json();
  })]).then(([catalog,contacts])=>{if(!ctrl.signal.aborted){setSettings(catalog);setFetchedFriends(contacts.friends||[]);}}).catch(e=>{if(!ctrl.signal.aborted)setLoadError(e.message);});
  return()=>ctrl.abort();
 },[loadAttempt]);
 const current=settings?.banks?.find(b=>b.id===bank);
 const friends=fetchedFriends||[];
 const chosen=selected.filter(id=>friends.some(friend=>friend.uid===id));
 const chosenTopic=current?.topics?.some(t=>t.id===topic)?topic:current?.topics?.[0]?.id;
 const blocker=loadError?'No se cargaron las opciones para enviar el reto.'
  :!settings||!fetchedFriends?'Cargando amigos y temas…'
  :friends.length<2?'Necesitas al menos 2 amigos aceptados para un duelo grupal.'
  :chosen.length<2?'Selecciona al menos 2 amigos para enviar el reto.'
  :!chosenTopic?'No hay preguntas disponibles para este banco.' :'';

 const changeFriend=id=>setSelected(a=>a.includes(id)?a.filter(x=>x!==id):a.length<7?[...a,id]:a);
 async function submit(event){
  event.preventDefault();
  if(pending.current||blocker)return;
  pending.current=true;
  setBusy(true);setError('');
  try{
   const room=await request('',{action:'create',friends:chosen,duration,lives,topic:chosenTopic,bank});
   void refresh();open(room.id);
  }catch(e){setError(e.message);}
  finally{pending.current=false;setBusy(false);}
 }
 const recent=rooms||[];
 return <div className="pm-group-lobby">
  <section className="panel pg-panel" aria-labelledby="pg-create">
   <h2 id="pg-create"><Swords size={21} aria-hidden="true"/> Crear duelo grupal</h2>
   <form onSubmit={submit} className="pg-form">
    <fieldset><legend>Invita amigos <small>{chosen.length} seleccionados · máx. 7</small></legend>
    {!!friends.length&&<div className="pg-friend-list">{friends.map(f=><label key={f.uid} data-selected={chosen.includes(f.uid)||undefined}><input type="checkbox" checked={chosen.includes(f.uid)} disabled={busy||chosen.length===7&&!chosen.includes(f.uid)} onChange={()=>changeFriend(f.uid)}/><span><ProfileName name={f.alias} badge={f.nameplateBadge}/></span>{chosen.includes(f.uid)&&<Check size={15} aria-hidden="true"/>}</label>)}</div>}
    </fieldset>
    <div className="pg-settings">
     {settings?.banks?.length>1&&<label>Banco<select value={bank} onChange={e=>{setBank(e.target.value);setTopic('mixto');}}>{settings.banks.map(b=><option key={b.id} value={b.id}>{b.label}</option>)}</select></label>}
     <label>Tema<select value={chosenTopic||''} disabled={!current||busy} onChange={e=>setTopic(e.target.value)}>{current?.topics?.map(t=><option value={t.id} key={t.id}>{t.label}</option>)}</select></label>
     <label>Duración<select value={duration} onChange={e=>setDuration(Number(e.target.value))}>{Array.from({length:10},(_,i)=>i+1).map(i=><option key={i} value={60*i}>{i} {i===1?'minuto':'minutos'}</option>)}</select></label>
     <label>Vidas<select value={lives} onChange={e=>setLives(Number(e.target.value))}><option value={3}>3 vidas</option><option value={5}>5 vidas</option></select></label>
    </div>
    {loadError&&<p className="notice" role="alert">{loadError} <button type="button" className="plain" onClick={()=>retryLoad(n=>n+1)}>Reintentar</button></p>}
    {error&&<p className="notice" role="alert">{error}</p>}
    <div className="pg-send">
     <button type="submit" className="primary" disabled={busy||!!blocker} aria-describedby={blocker?'pg-send-reason':undefined}><Send size={16} aria-hidden="true"/>{busy?'Enviando…':chosen.length>=2?'Enviar reto a '+chosen.length+' amigos':'Enviar reto grupal'}</button>
     {blocker&&<p id="pg-send-reason" aria-live="polite">{blocker}</p>}
     {fetchedFriends&&friends.length<2&&<button type="button" className="plain" onClick={openFriends}>Ir a Mis amigos</button>}
    </div>
   </form>
  </section>
  <section className="panel pg-panel" aria-labelledby="pg-rooms">
   <h2 id="pg-rooms"><Users size={21} aria-hidden="true"/> Retos y partidas grupales</h2>
   {issue&&<p role="status">{issue} <button type="button" className="plain" onClick={()=>refresh()}>Actualizar</button></p>}
   {!recent.length&&!issue&&<p>{rooms?'No tienes salas activas.':'Cargando salas…'}</p>}
   {!!recent.length&&<ul className="pg-list">{recent.map(r=><li key={r.id}>
    <button type="button" onClick={()=>open(r.id)}>
     <span><strong>{r.host}</strong><small>{r.topic} · {r.duration/60} min</small></span>
     <b>{r.state==='lobby'&&r.role==='guest'&&r.status==='invited'?'Reto recibido':phases[r.state]}</b>
    </button>
   </li>)}</ul>}
   <h3>Últimos duelos</h3>
   {history.items.length>0&&<ul className="pg-list">{history.items.map(r=><li key={r.id}>
    <button type="button" onClick={()=>open(r.id)}>
     <span><strong>{r.host}</strong><small>{r.topic} · {r.duration/60} min</small></span>
     <b>{r.state==='lobby'&&r.role==='guest'&&r.status==='invited'?'Reto recibido':phases[r.state]}</b>
    </button>
   </li>)}</ul>}
   {history.loading&&<p role="status">Cargando historial…</p>}
   {history.error&&<p role="status">{history.error}</p>}
   {!history.loading&&!history.error&&!history.items.length&&!history.next&&<p>Todavía no tienes partidas finalizadas.</p>}
   {(history.next||history.error)&&<button type="button" disabled={history.loading} onClick={history.load}>{history.error?'Reintentar carga':'Cargar duelos anteriores'}</button>}

  </section>
 </div>;
}
function GroupRoom({id,accountId,ownProfile,studyFlags={},onStudyFlag,onDuelMistakes,close,refresh}){
 const [friendBadges,setFriendBadges]=useState({});
 useEffect(()=>{
  const controller=new AbortController();
  async function readBadges(){
   try{
    const r=await fetch('/api/friends',{cache:'no-store',signal:controller.signal});
    if(!r.ok)throw Error('Amigos no disponibles');
    const data=await r.json();if(!controller.signal.aborted)setFriendBadges(Object.fromEntries((data.friends||[]).map(f=>[f.uid,f.nameplateBadge])));
   }catch{if(!controller.signal.aborted)setFriendBadges({});}
  }
  void readBadges();window.addEventListener('focus',readBadges);
  return()=>{controller.abort();window.removeEventListener('focus',readBadges);};
 },[id,accountId]);
 const badgeFor=uid=>uid===accountId?ownProfile?.nameplateBadge:friendBadges[uid];
 const [room,setRoom]=useState(null),[loadError,setLoadError]=useState(''),[actionError,setActionError]=useState(''),[busy,setBusy]=useState(false);
 const [now,setNow]=useState(Date.now),[showReward,setShowReward]=useState(false);
 const [picked,setPicked]=useState(null),[feedback,setFeedback]=useState(null),feedbackTimer=useRef(null);
 const roomRef=useRef(null),busyRef=useRef(false);
 const pollRef=useRef(null),pollNow=useRef(null),roomNow=useRef(0),questionTitle=useRef(null),loading=useRef(false);
 const update=useCallback(data=>{
  const current=roomRef.current;
  if(data.id!==id||current&&(data.version<current.version||data.serverNow<current.serverNow))return;
  roomRef.current=data;setRoom(data);setLoadError('');
  roomNow.current=Date.now()-data.serverNow;setNow(Date.now());
 },[id]);
 const reload=useCallback(async signal=>{
  try{const next=await request('?id='+encodeURIComponent(id),undefined,signal);if(!signal?.aborted&&!busyRef.current)update(next);}
  catch(e){if(!signal?.aborted&&!busyRef.current)setLoadError(e.message);}
 },[id,update]);
 useEffect(()=>{
  const ctrl=new AbortController();
  pollRef.current=ctrl.signal;
  const tick=()=>{
   const phase=roomRef.current?.state;
   if(document.visibilityState==='hidden'||busyRef.current||loading.current||['finished','cancelled','expired'].includes(phase))return;
   loading.current=true;
   void reload(ctrl.signal).finally(()=>{loading.current=false;});
  };
  pollNow.current=tick;
  tick();
  const poll=setInterval(tick,1500);
  let lastSecond=null;
  const clock=setInterval(()=>{
   const current=roomRef.current;
   if(['finished','cancelled','expired'].includes(current?.state)){clearInterval(clock);return;}
   if(!current||!['countdown','playing'].includes(current.state))return;
   const now=Date.now(),anchor=current.state==='countdown'?current.starts:current.ends;
   const second=Math.ceil((anchor-now+roomNow.current)/1000);
   if(second!==lastSecond){lastSecond=second;setNow(now);}
  },200);
  window.addEventListener('focus',tick);document.addEventListener('visibilitychange',tick);
  return()=>{ctrl.abort();clearInterval(poll);clearInterval(clock);clearTimeout(feedbackTimer.current);window.removeEventListener('focus',tick);document.removeEventListener('visibilitychange',tick);};
 },[reload]);
 useEffect(()=>{
  if(room?.state==='finished'&&room.review)onDuelMistakes?.(room,accountId,true);
 },[room?.id,room?.state]);
 useEffect(()=>{
  if(room?.state!=='countdown')return;
  const t=setTimeout(()=>pollNow.current?.(),Math.max(0,room.starts-Date.now()+roomNow.current)+20);
  return()=>clearTimeout(t);
 },[room?.state,room?.starts]);
 async function action(name,extra={}){
  const before=roomRef.current,answering=name==='answer';
  if(busyRef.current||answering&&before?.question?.token!==extra.token)return;
  busyRef.current=true;setBusy(true);setActionError('');
  const display=pollRef.current;
  if(answering){prepareGardenSfx();setPicked(extra.choice);setFeedback(null);clearTimeout(feedbackTimer.current);}
  let recheck=false;
  try{
   const next=await request('',{action:name,id,...extra},answering?undefined:display);
   if(display?.aborted)return;
   update(next);
   if(answering&&next.self){
    const correct=next.self.correct>before.self.correct;
    gardenSfx(correct?'duel-correct':'duel-incorrect');
    setFeedback({version:next.version,correct});
    feedbackTimer.current=setTimeout(()=>setFeedback(null),1550);
   }else if(!answering)void refresh();
  }catch(e){
   if(!display?.aborted){setActionError(e.message);recheck=true;}
  }finally{
   busyRef.current=false;
   if(!display?.aborted){setBusy(false);setPicked(null);if(recheck)void reload(display);}
  }
 }
 const ready=room?.players.filter(p=>p.status==='ready').length||0,winners=room?.ranking?.filter(p=>p.rank===1&&!p.eliminated)||[];
 const elapsedNow=now-roomNow.current;
 const seconds=Math.max(0,Math.ceil((((room?.state==='countdown'?room.starts:room?.ends)||0)-elapsedNow)/1000));
 const question=room?.question;
 useEffect(()=>{if(question?.token>0)questionTitle.current?.focus();},[question?.token]);
 const roomEnded=['finished','cancelled','expired'].includes(room?.state);
 return <section className="panel pg-panel pg-room" aria-labelledby="pg-title">
  <button type="button" className="plain" onClick={()=>room?.state==='finished'?setShowReward(true):close()}>Volver a salas</button>
  {!room?(loadError?<p role="alert">{loadError}</p>:<p role="status">Abriendo sala…</p>):<>
   <header className="pg-room-head"><div><span className="eyebrow">DUELO GRUPAL</span><h2 id="pg-title">{room.topic}</h2><p>{room.host} · {room.duration/60} min · {room.lives} vidas</p></div>
    {['playing','countdown'].includes(room.state)&&<span className="pg-clock" aria-label={room.state==='countdown'?'Cuenta regresiva':'Tiempo restante'}><Clock3 size={19} aria-hidden="true"/>{room.state==='countdown'?seconds:clockText(seconds)}</span>}
   </header>
   {actionError&&<p className="notice" role="alert">{actionError}</p>}
   {loadError&&<p className="notice" role="status">{loadError}</p>}
   {room.state==='lobby'&&<>
    <h3>Participantes <span>{ready}/{room.players.length} listos</span></h3>
    <ul className="pg-players">{room.players.map(p=><li key={p.uid}><strong><ProfileName name={p.alias} badge={badgeFor(p.uid)}/>{p.uid===accountId?' (tú)':''}</strong><small>{statusText[p.status]}</small></li>)}</ul>
    <div className="pg-actions">{room.role==='host'?<>
     <button type="button" className="primary" disabled={busy||ready<3} onClick={()=>action('start')}>Empezar con {ready}</button>
     <button type="button" disabled={busy} onClick={()=>action('cancel')}>Cancelar sala</button>
    </>:<>
     {room.status!=='ready'&&<button type="button" className="primary" disabled={busy} onClick={()=>action('accept')}>Estoy listo</button>}
     {room.status!=='declined'&&<button type="button" disabled={busy} onClick={()=>action('decline')}>{room.status==='ready'?'Salir de la sala':'Rechazar'}</button>}
    </>}</div>
    {room.role==='host'&&ready<3&&<p>Se necesitan 3 jugadores listos para empezar.</p>}
   </>}
   {room.state==='countdown'&&<p role="status">Prepárate. Juegan {ready}.</p>}
   {(room.state==='playing'||feedback)&&<div className="duel-feedback-lane" aria-live="polite" aria-atomic="true">
    {picked!==null&&<span className="duel-feedback-chip">Enviando…</span>}
    {feedback&&<span className="duel-feedback-chip" data-feedback={feedback.correct?'correct':'incorrect'} key={feedback.version}>{feedback.correct?'Acierto · +100 pts':'Perdiste una vida'}</span>}
   </div>}
   {room.state==='playing'&&<>
    <div className="pg-stats"><span><Heart size={17} aria-hidden="true"/> {Math.max(0,room.lives-room.self.errors)} vidas</span><span>{room.self.correct*100} pts</span><span>{room.self.answered}/{room.totalQuestions}</span></div>
    {question&&seconds>0?<fieldset className="pg-question" key={question.token} aria-busy={picked!==null}><legend ref={questionTitle} tabIndex={-1}>{question.prompt}</legend>
     {question.questionId&&<div className="duel-question-marking"><StudyFlag question={duelStudyQuestion(question,room.bank,true)} flags={studyFlags} onChange={onStudyFlag}/></div>}
     {question.options.map((option,i)=><button type="button" className={'duel-answer'+(picked===i?' duel-answer-picked':'')} key={i} disabled={busy} onClick={()=>action('answer',{token:question.token,choice:i})}><span>{letters[i]}</span><span className="pg-answer-text">{option}</span></button>)}
    </fieldset>:<p role="status">{room.self.eliminated?'Agotaste tus vidas. Verás las respuestas cuando cierre la partida.':seconds===0?'Tiempo cumplido. Calculando resultados…':'Ya terminaste. Esperando a los demás.'}</p>}
   </>}
   {room.state==='finished'&&room.ranking&&<>
    <h3 className="pg-result"><Trophy size={21} aria-hidden="true"/>{!room.review.length||!winners.length?'Sin ganador':winners.length===1?winners[0].alias+' ganó':'Empate en primer lugar'}</h3>
    <DuelCoinReward coins={room.gardenCoins} bonus={room.gardenCoinBonus} scoreBonus={room.gardenCoinScoreBonus}/>
    <ol className="pg-ranking">{room.ranking.map(p=><li key={p.uid}><strong>{p.rank}. <ProfileName name={p.alias} badge={badgeFor(p.uid)}/>{p.uid===accountId?' (tú)':''}</strong><span>{p.points} pts · {p.correct} aciertos{p.eliminated?' · Sin vidas':''}</span></li>)}</ol>
    <PrivateDuelPractice key={room.id+'-recovery'} recovery missed={room.review.flatMap(q=>{const selected=q.picks[room.players.findIndex(p=>p.uid===accountId)];return Number.isInteger(selected)&&selected!==q.answer?[{...q,selected}]:[];})}/>
    {room.practice?.length>0&&<PrivateDuelPractice key={room.id+'-practice'} remaining={room.practice}/>}
    <div className="pg-actions"><button type="button" onClick={()=>setShowReward(true)}>Terminar duelo</button></div>
    {showReward&&<DuelRewardDialog intent="exit" won={winners.length===1&&winners[0].uid===accountId} coins={room.gardenCoins} bonus={room.gardenCoinBonus} scoreBonus={room.gardenCoinScoreBonus}
     onBack={()=>setShowReward(false)} onContinue={close}/>}
    {room.review.length>0&&<section aria-label="Comparar respuestas"><h3>Comparar respuestas</h3>{room.review.map((q,i)=><details key={i} className="duel-review">
     <summary>{i+1}. {q.prompt}</summary>
     <div className="duel-review-actions">{q.questionId&&<StudyFlag question={duelStudyQuestion(q,room.bank,true)} flags={studyFlags} onChange={onStudyFlag}/>}<DuelCopyQuestion prompt={q.prompt} options={q.options}/></div>
     <ol type="A">{q.options.map((option,j)=><li key={j} className={q.answer===j?'correct':undefined}>{option}</li>)}</ol>
     <ul className="pg-picks">{room.players.map((p,j)=><li key={p.uid} data-result={q.picks[j]===null?'skip':q.picks[j]===q.answer?'correct':'incorrect'}>{p.alias}: {q.picks[j]===null?'Sin respuesta':<>{letters[q.picks[j]]}<span className="pg-sr-only">{q.picks[j]===q.answer?' (acierto)':' (error)'}</span></>}</li>)}</ul>
     <p>{q.explanation}</p>{q.examReference&&<small>{q.examUrl?<a href={q.examUrl} target="_blank" rel="noreferrer">{q.examReference}</a>:q.examReference} </small>}{q.source&&<a href={q.source} target="_blank" rel="noreferrer">Fuente</a>}
     <DuelAlternativeAnalysis options={q.options} notes={q.optionNotes} answer={q.answer}/>
    </details>)}</section>}
   </>}
   {roomEnded&&room.state!=='finished'&&<p role="status">{phases[room.state]}.</p>}
  </>}
 </section>;
}
export default function GroupDuels({roomId,accountId,ownProfile,rooms,issue,refresh,open,openFriends,studyFlags={},onStudyFlag,onDuelMistakes}){
 return roomId?<GroupRoom key={roomId+':'+accountId} id={roomId} accountId={accountId} ownProfile={ownProfile} studyFlags={studyFlags} onStudyFlag={onStudyFlag} onDuelMistakes={onDuelMistakes} close={()=>{void refresh();open('');}} refresh={refresh}/>:<Lobby key={accountId} accountId={accountId} rooms={rooms} issue={issue} refresh={refresh} open={open} openFriends={openFriends}/>;
}
