import {ProfileName} from './Nameplate.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {ArrowUpRight,ChartNoAxesCombined,Copy,Link2,LockKeyhole,RefreshCw,Search,Swords,Target,Trophy,UserPlus,Users,X} from 'lucide-react';
import ProfileShowcase,{showcaseMedals} from './ProfileShowcase.jsx';
import AchievementIcon,{hasAchievementArt} from './AchievementIcon.jsx';
import {ProfileBadge} from './ProfileBadge.jsx';
import {RewardTitle,RewardMilestone} from './ProfileRewards.jsx';
import './friends-community.css';

async function api(body){
 const r=await fetch('/api/friends',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||'No se pudo conectar. Inténtalo de nuevo.');
 return r.json();
}
const fmt=new Intl.NumberFormat('es-PE');
const friendName=f=>f.social?.name||f.alias;
function Progress({value}){
 if(!value)return <p className="fc-private"><LockKeyhole size={15} aria-hidden="true"/> Progreso no compartido</p>;
 const {explored,attempts,correct,streak}=value;
 const pct=attempts?Math.max(0,Math.min(100,Math.round(correct/attempts*100))):null;
 return <div className="fc-friend-progress">
  <dl>
   <div><dt>Exploradas</dt><dd>{fmt.format(explored)}</dd></div>
   <div><dt>Aciertos</dt><dd>{fmt.format(correct)} <small>/ {fmt.format(attempts)}</small></dd></div>
   {streak!=null&&<div><dt>Racha</dt><dd>{fmt.format(streak)} <small>{streak===1?'día':'días'}</small></dd></div>}
  </dl>
  {pct!=null?<div className="fc-accuracy"><label><span>Precisión</span><strong>{pct}%</strong><progress value={pct} max={100}/></label></div>:<p className="fc-private">Todavía no hay respuestas registradas.</p>}
 </div>;
}
function FriendCover({profile,className}){
 if(!profile)return null;
 return <div className={className} data-profile-banner={profile.banner}
  data-reward-cover={profile.rewards?.cover} data-profile-color={profile.color} aria-hidden="true"/>;
}
function FriendView({friend,close,challenge,remove,busy}){
 const dialog=useRef(null),closeButton=useRef(null),[confirm,setConfirm]=useState(false),[allBadges,setAllBadges]=useState(false);
 useEffect(()=>{const d=dialog.current;if(typeof d.showModal==='function')d.showModal();else d.setAttribute('open','');closeButton.current?.focus();return()=>{if(d.open){if(typeof d.close==='function')d.close();else d.removeAttribute('open');}};},[]);
 const value=friend.social||{name:friend.alias};
 const achievements=friend.achievements;
 const featured=Array.isArray(value.featured)?value.featured:value.featured?[value.featured]:[];
 const earned=(achievements||[]).map(a=>({...a,unlocked:true}));
 const showcased=new Set(showcaseMedals(earned,featured).map(a=>a.id));
 const otherBadges=earned.filter(a=>!showcased.has(a.id)).sort((a,b)=>(b.level||0)-(a.level||0));
 return <dialog ref={dialog} className="fc-dialog" aria-labelledby="fc-friend-name" onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
  <article className="fc-dialog-sheet" data-profile-color={value.color}>
   <header className="fc-profile-header" data-has-cover={!!friend.social||undefined}>
    <FriendCover profile={friend.social} className="fc-dialog-hero fc-profile-cover"/>
    <button ref={closeButton} className="fc-icon fc-profile-close" type="button" aria-label="Cerrar perfil" onClick={close}><X size={20} aria-hidden="true"/></button>
    <div className="fc-profile-identity">
     <ProfileBadge value={value}/>
     <div><h2 id="fc-friend-name"><ProfileName name={friendName(friend)} badge={friend.nameplateBadge}/></h2><RewardTitle value={value}/></div>
    </div>
   </header>
   <div className="fc-dialog-body">
    <RewardMilestone value={value}/>
    {value.bio&&<p className="fc-bio">{value.bio}</p>}
    {value.focus&&<p className="fc-focus"><Target size={17} aria-hidden="true"/><span><strong>Enfoque actual</strong> {value.focus}</span></p>}
    {!friend.social&&<p className="fc-private"><LockKeyhole size={15} aria-hidden="true"/> Este amigo no comparte su perfil personalizado.</p>}
    <section aria-labelledby="fc-friend-progress"><h3 id="fc-friend-progress"><ChartNoAxesCombined size={18} aria-hidden="true"/> Progreso compartido</h3><Progress value={friend.progress}/></section>
    {achievements&&<div className="fc-friend-showcase">
     <ProfileShowcase achievements={earned} featured={featured} action={otherBadges.length>0&&<button type="button" className="pm-showcase-all" aria-expanded={allBadges} aria-controls="fc-other-badges" onClick={()=>setAllBadges(x=>!x)}>{allBadges?'Ver menos':'Ver todos'}</button>}/>
     <div id="fc-other-badges" hidden={!allBadges}>
      <ul className="fc-achievements">{otherBadges.map(a=><li key={a.id}>{hasAchievementArt(a.id)?<AchievementIcon id={a.id}/>:<Trophy size={15} aria-hidden="true"/>}{a.label}</li>)}</ul>
     </div>
    </div>}
    <div className="fc-dialog-actions"><button type="button" className="primary" onClick={()=>{close();challenge(friend.uid);}}><Swords size={17} aria-hidden="true"/> Retar a duelo</button>
     {!confirm?<button type="button" className="text-button" onClick={()=>setConfirm(true)}>Eliminar de mis amigos</button>:<div className="fc-remove"><p>Ya no podrán ver lo que compartían como amigos.</p><button type="button" disabled={busy} onClick={async()=>{if(await remove(friend.uid))close();}}>Confirmar eliminación</button><button type="button" className="text-button" onClick={()=>setConfirm(false)} disabled={busy}>Cancelar</button></div>}
    </div>
   </div>
  </article>
 </dialog>;
}
export default function Friends({data,challenge,openProfile,ownProfile,ownAchievements=[],onAlias}){
 const [state,set]=useState(null),[alias,name]=useState(''),[code,invite]=useState(''),[msg,say]=useState(''),[busy,lock]=useState(false),[filter,setFilter]=useState(''),[selected,select]=useState(null);
 const currentRequest=useRef(0),[opening,setOpening]=useState(null);
 const connected=state?.friends||[],friend=connected.find(f=>f.uid===selected);
 const shown=connected.filter(f=>friendName(f).toLowerCase().includes(filter.trim().toLowerCase()));
 const attempts=data.attempts.length,correct=data.attempts.filter(a=>a.correct).length,explored=new Set(data.attempts.map(a=>a.questionId)).size;
 const unlocked=ownAchievements.filter(a=>a.unlocked).length;
 const ownName=ownProfile?.name||state?.me?.alias||'Mi perfil';
 async function refresh(){const next=await api();set(next);if(typeof next.me?.alias==='string')onAlias?.(next.me.alias);return next;}
 async function viewFriend(id){
  const request=++currentRequest.current;
  setOpening(id);say('');
  try{
   const latest=await api();
   if(request!==currentRequest.current)return;
   set(latest);
   if(latest.friends?.some(f=>f.uid===id))select(id);
   else say('Este perfil ya no está disponible.');
  }catch{
   if(request===currentRequest.current)say('No se pudo abrir el perfil. Inténtalo otra vez.');
  }finally{
   if(request===currentRequest.current)setOpening(null);
  }
 }
 const [loadFailed,setLoadFailed]=useState(false);
 useEffect(()=>{refresh().then(s=>{setLoadFailed(false);name(s.me?.alias||ownProfile?.name?.slice(0,40)||'');}).catch(()=>{setLoadFailed(true);say('No se pudieron cargar tus amigos. Puedes reintentar.');});},[]);
 async function run(body,message){lock(true);say('');try{await api(body);await refresh();say(message);return true;}catch(e){say(e.message);return false;}finally{lock(false);}}
 async function copy(){try{await navigator.clipboard.writeText(state.me.invite);say('Código copiado.');}catch{document.getElementById('fc-invite')?.select();say('Código seleccionado. Puedes copiarlo.');}}
 const retry=()=>refresh().then(()=>say('Vista actualizada.')).catch(e=>say(e.message));
 return <div className="fc-community">
  <div className="fc-community-main">
   <section className="fc-panel" aria-labelledby="fc-members-title">
    <div className="fc-panel-head"><div><span className="fc-kicker">TU CÍRCULO DE ESTUDIO</span><h2 id="fc-members-title">Mis amigos {connected.length>0&&<small>{connected.length}</small>}</h2><p>Mira el progreso que decidieron compartir contigo.</p></div><button className="fc-icon" type="button" title="Actualizar vista" aria-label="Actualizar vista" onClick={retry}><RefreshCw size={17}/></button></div>
    {connected.length>0&&<label className="fc-search"><Search size={17} aria-hidden="true"/><input type="search" aria-label="Buscar amigos" placeholder="Buscar por nombre" value={filter} onChange={e=>setFilter(e.target.value)}/></label>}
    {connected.length>0?<ul className="fc-friends-list">{shown.map(f=><li key={f.uid} className="fc-friend-card" data-profile-color={f.social?.color} data-has-cover={!!f.social||undefined}>
     <FriendCover profile={f.social} className="fc-card-cover"/>
     <div className="fc-card-identity"><ProfileBadge value={f.social||{name:f.alias}}/><div><h3><ProfileName name={friendName(f)} badge={f.nameplateBadge}/></h3>{f.social?.focus?<p>{f.social.focus}</p>:null}</div></div>
     <Progress value={f.progress}/>
     <div className="fc-card-actions"><button type="button" onClick={()=>viewFriend(f.uid)} disabled={opening===f.uid} aria-busy={opening===f.uid||undefined} aria-label={'Ver perfil de '+friendName(f)}><span>{opening===f.uid?'Abriendo…':'Ver perfil'}</span><ArrowUpRight size={15} aria-hidden="true"/></button><button type="button" className="fc-duel-action" aria-label={'Retar a duelo a '+friendName(f)} onClick={()=>challenge(f.uid)}><Swords size={16} aria-hidden="true"/><span>Retar a duelo</span></button></div>
    </li>)}</ul>:<div className="fc-empty"><Users size={27} strokeWidth={1.6} aria-hidden="true"/><strong>{state?'Tu círculo empieza con un amigo':loadFailed?'No se pudo cargar tu círculo':'Cargando tu círculo de estudio'}</strong><p>{state?'Genera un código o pega el que recibiste.':loadFailed?'Revisa tu conexión e inténtalo otra vez.':'En cuanto se conecte la app verás tus amigos aquí.'}</p>{!state&&loadFailed&&<button type="button" className="fc-retry" onClick={()=>refresh().then(()=>{setLoadFailed(false);say('');}).catch(()=>say('Sigue sin conexión. Inténtalo más tarde.'))}>Reintentar</button>}</div>}
    {connected.length>0&&!shown.length&&<p className="fc-empty">No hay amigos que coincidan con esa búsqueda.</p>}
   </section>
  </div>
  <aside className="fc-community-aside" aria-label="Tu perfil y conexiones">
   <section className="fc-panel fc-own-panel" data-profile-color={ownProfile?.color}>
    <span className="fc-kicker">SOLO TÚ VES ESTE RESUMEN</span>
    <div className="fc-card-identity"><ProfileBadge value={{...ownProfile,name:ownName}}/><h2><ProfileName name={ownName} badge={ownProfile?.nameplateBadge}/></h2></div>
    <RewardTitle value={ownProfile}/><RewardMilestone value={ownProfile}/>
    <Progress value={{attempts,correct,explored}}/>
    <div className="fc-own-footer"><span><Trophy size={16} aria-hidden="true"/> {unlocked} {unlocked===1?'logro':'logros'}</span><button type="button" onClick={openProfile}>Mi perfil <ArrowUpRight size={15} aria-hidden="true"/></button></div>
   </section>
   <section className="fc-panel fc-connect" aria-labelledby="fc-connect-title">
    <div className="fc-panel-head"><div><span className="fc-kicker">INVITACIONES</span><h2 id="fc-connect-title">Conectar con un amigo</h2></div><span className="fc-connect-icon"><UserPlus size={22} aria-hidden="true"/></span></div>
    {!state?.me?<form onSubmit={e=>{e.preventDefault();void run({action:'setup',alias:alias.trim()},'Tu alias está listo. Ya puedes conectar con amigos.');}}>
     <p>Crea un alias para que tus amigos te reconozcan. No comparte tus respuestas ni activa el progreso público.</p>
     <label>Tu alias <input value={alias} maxLength={40} onChange={e=>name(e.target.value)} autoComplete="off"/></label>
     <button className="primary" disabled={!alias.trim()||busy||!state}>Guardar alias</button>
    </form>:<>
     <p>Usa un código de un solo uso para conectar con quien ya tenga acceso a PathoMaster.</p>
     <button type="button" disabled={busy} onClick={()=>run({action:'invite'},'Código nuevo listo. El anterior ya no funciona.')}><Link2 size={16} aria-hidden="true"/> Crear código</button>
     {state.me.invite&&<div className="fc-invite"><label htmlFor="fc-invite">Código para compartir</label><div><input id="fc-invite" readOnly value={state.me.invite} onFocus={e=>e.target.select()}/><button type="button" className="fc-icon" onClick={copy} aria-label="Copiar código" title="Copiar código"><Copy size={17}/></button></div></div>}
     <form className="fc-join" onSubmit={async e=>{e.preventDefault();if(code&&await run({action:'join',code},'Amistad conectada.'))invite('');}}><label>Código que recibiste<input value={code} onChange={e=>invite(e.target.value.trim())} autoComplete="off" spellCheck="false"/></label><button className="primary" disabled={busy||!code}>Conectar</button></form>
    </>}
    <p className="fc-fineprint"><LockKeyhole size={15} aria-hidden="true"/> Puedes elegir qué ven tus amigos en Mi perfil.</p>
   </section>
   {msg&&<p className="fc-status" role="status">{msg}</p>}
  </aside>
  {friend&&<FriendView key={friend.uid} friend={friend} close={()=>select(null)} challenge={challenge} busy={busy} remove={uid=>run({action:'remove',friend:uid},'Amistad eliminada.')}/>}
 </div>;
}
