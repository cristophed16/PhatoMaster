import {NameplateShop,ProfileName} from './Nameplate.jsx';
import ProfileGarden from './ProfileGarden.jsx';
import PulseCoverMotion from './PulseCoverMotion.jsx';
import React, {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,BookOpen,Brain,Check,ChevronLeft,ChevronRight,Eye,Flame,HeartPulse,Lock,LogOut,Search,Shield,Star,Stethoscope,Target,Trophy,X,Zap,Pencil,Store,ChartNoAxesCombined,Pause,Play,Settings,Cloud,Users,Flag} from 'lucide-react';
import {privateProfile} from '../core/private-profile.js';
import './my-profile.css';
import './profile-overview.css';
import './profile-cover-motion.css';
import AchievementIcon,{hasAchievementArt} from './AchievementIcon.jsx';
import ProfileShowcase from './ProfileShowcase.jsx';
import FischerKing from './FischerKing.jsx';
import {LibraryRewardPreview} from './LibraryAppearance.jsx';
import ProfileRewards,{PremiumAvatarArt,RewardFrameDetail,RewardHint,RewardMilestone,RewardTitle} from './ProfileRewards.jsx';
import './profile-identity.css';
import {ACHIEVEMENT_REWARDS,FISCHER_BADGE,eligibleRewards,rewardFor} from '../../server/social-profile-shape.js';

const AVATARS=[
 ['initials','Iniciales'],['book','Libro',BookOpen],['scope','Estetoscopio',Stethoscope],['bolt','Rayo',Zap],
 ['brain','Cerebro',Brain],['heart','Corazón',HeartPulse],['shield','Escudo',Shield],['target','Diana',Target],
];
const COLORS=[['blue','Azul'],['green','Verde'],['plum','Ciruela'],['amber','Ámbar'],['rose','Rosa'],['teal','Turquesa']];
const BANNERS=[['aurora','Aurora'],['atlas','Atlas'],['nocturno','Nocturno'],['clinica','Clínica']];
const numeric=value=>Number.isFinite(value)?value:0;
const format=new Intl.NumberFormat('es-PE');

export function NoticeCount({count=0,floating=false}){
 return count>0?<span className={'pm-achievement-notice-count'+(floating?' is-floating':'')} aria-hidden="true">{count>99?'99+':count}</span>:null;
}
function NewAchievementNotices({items,onRead,onPreview}){
 const [opened,setOpened]=useState(null);
 const heading=useRef(null);
 useEffect(()=>{if(opened)heading.current?.focus();},[opened]);
 if(!items.length&&!opened)return null;
 return <section className="pm-award-notices" aria-labelledby="pm-award-notices-label">
  <div className="pm-award-notices-heading"><h3 id="pm-award-notices-label">Logros nuevos</h3><NoticeCount count={items.length}/></div>
  {items.length>0&&<ul>{items.map(item=><li key={item.id}><button type="button" onClick={()=>{setOpened(item);onRead(item.id);}}><span>{item.label}</span><NoticeCount count={1}/></button></li>)}</ul>}
  {opened&&<div className="pm-award-notice-detail">
   <h4 tabIndex={-1} ref={heading}>{opened.label}</h4><p>{opened.description}</p><RewardHint id={opened.id}/>
   {grantsFor(opened.id).length>0&&<button type="button" className="pm-award-preview-trigger" onClick={e=>onPreview(e,opened)} aria-haspopup="dialog"><Eye size={15} aria-hidden="true"/> Ver recompensa</button>}
   <button type="button" className="text-button" onClick={()=>setOpened(null)}>Cerrar detalle</button>
  </div>}
 </section>;
}

export function ProfileBadge({value,className,animateAvatar=false}){
 const {name,avatar,color,rewards}=privateProfile(value);
 const Icon=AVATARS.find(([key])=>key===avatar)?.[2];
 const initials=name.trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase()||'PM';
 return <span className={['pm-profile-avatar',className].filter(Boolean).join(' ')} data-profile-color={color} data-reward-frame={rewards?.frame} data-premium-owner={rewards?.avatar} aria-hidden="true">{rewards?.avatar?<PremiumAvatarArt id={rewards.avatar} animate={animateAvatar}/>:Icon?<Icon size={24} strokeWidth={1.75}/>:initials}<RewardFrameDetail id={rewards?.frame}/></span>;
}

function Picker({id,title,options,value,onChange,kind}){
 return <fieldset className="pm-profile-picker">
  <legend>{title}</legend>
  <div className={'pm-profile-options pm-profile-options-'+kind}>
   {options.map(([key,label,Icon,rewardCover,rewardAvatar])=><label className="pm-profile-option" key={key}>
    <input type="radio" name={id} value={key} checked={value===key} onChange={()=>onChange(key)}/>
    <span className="pm-profile-option-tile">
     {kind==='avatar'&&(rewardAvatar?<span className="pm-premium-avatar-swatch"><PremiumAvatarArt id={rewardAvatar}/></span>:Icon?<Icon size={18} aria-hidden="true"/>:<b aria-hidden="true">Aa</b>)}
     {kind==='color'&&<span className="pm-profile-swatch" data-profile-color={key} aria-hidden="true"/>}
     {kind==='banner'&&<span className="pm-profile-banner-swatch" data-profile-banner={rewardCover?undefined:key} data-reward-cover={rewardCover} aria-hidden="true"/>}
     {label}
     <span className="pm-profile-option-mark" aria-hidden="true">{value===key&&<Check size={11} strokeWidth={3}/>}</span>
    </span>
   </label>)}
  </div>
 </fieldset>;
}

function PrivacyChoice({checked,disabled,onChange,label,detail}){
 return <label className="pm-profile-privacy-choice">
  <span><strong>{label}</strong><small>{detail}</small></span>
  <input type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={e=>onChange(e.target.checked)}/>
  <span className="pm-profile-checkmark" aria-hidden="true">{checked&&<Check size={16} strokeWidth={3}/>}</span>
 </label>;
}

const pageSize=8;
const grantsFor=id=>ACHIEVEMENT_REWARDS.filter(r=>r.badge===id);
const awardSeries=item=>item.series||'general';
const awardLevel=item=>numeric(item.level)||1;
const foldAwardText=value=>String(value||'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('es');
function awardMatches(item,terms){
 const index=foldAwardText([item.label,item.seriesLabel,item.description,item.tier,item.searchTerms].filter(Boolean).join(' '));
 return terms.every(term=>index.includes(term));
}
function AchievementCard({item,selected,onToggle,onPreview}){
 const isFeatured=selected.includes(item.id);
 const customIcon=hasAchievementArt(item.id);
 const current=numeric(item.current),target=Math.max(1,numeric(item.target));
 return <li data-earned={item.unlocked} data-rarity={item.tier}>
  <div className="pm-profile-achievement-top">
   <span className="pm-profile-medal" data-custom-art={customIcon||undefined}>{customIcon?<><AchievementIcon id={item.id}/>{!item.unlocked&&<span className="pm-achievement-lock"><Lock size={10} aria-hidden="true"/></span>}</>:item.unlocked?<Trophy size={17} aria-hidden="true"/>:<Lock size={15} aria-hidden="true"/>}</span>
   {item.unlocked&&<button type="button" className="pm-profile-pin" aria-label={(isFeatured?'Quitar de destacados: ':'Destacar: ')+item.label} title={isFeatured?'Quitar de destacados':selected.length>=3?'Ya destacaste 3 logros':'Destacar logro'} aria-pressed={isFeatured} disabled={!isFeatured&&selected.length>=3} onClick={()=>onToggle(item.id)}>{isFeatured?<Check size={17} strokeWidth={3} aria-hidden="true"/>:<Star size={17} aria-hidden="true"/>}</button>}
  </div>
  {item.tier&&<span className="pm-profile-achievement-level">Nivel {awardLevel(item)} · {item.tier}</span>}
  <h4>{item.label}</h4><RewardHint id={item.id}/>
  <details className="pm-award-details"><summary>Requisitos</summary><p>{item.description}</p>
  </details>
  <div className="pm-award-card-status">{item.unlocked?<span className="pm-profile-achievement-status"><Check size={14} aria-hidden="true"/> Desbloqueado</span>:<><progress value={Math.min(Math.max(current,0),target)} max={target} aria-label={'Progreso: '+item.label}/><span className="pm-profile-achievement-status">{format.format(current)}{item.unit==='%'?' %':''} / {format.format(target)}{item.unit==='%'?' %':''} · Pendiente</span></>}</div>
  {grantsFor(item.id).length>0&&<button type="button" className="pm-award-preview-trigger" aria-haspopup="dialog" aria-label={'Previsualizar recompensa: '+item.label} onClick={e=>onPreview(e,item)}><Eye size={15} aria-hidden="true"/> <span>Previsualizar recompensa</span></button>}
 </li>;
}
function AchievementShelf({items,selected,onToggle,onPreview,newAchievements,onReadAchievement}){
 const [series,setSeries]=useState('all');
 const [view,setView]=useState('unlocked');
 const [page,setPage]=useState(1);
 const [query,setQuery]=useState('');
 const tabRefs=useRef({}),searchRef=useRef(null);
 const terms=foldAwardText(query).trim().split(/\s+/).filter(Boolean);
 const sections=new Map();
 const spotlight=items.find(item=>item.id==='fischer-64');
 const counts={unlocked:0,locked:0},matches={unlocked:0,locked:0};
 const tabLabel={unlocked:'Desbloqueados',locked:'Pendientes'};
 const other=view==='unlocked'?'locked':'unlocked';
 for(const item of items){
  const state=item.unlocked?'unlocked':'locked';
  counts[state]++;
  if(terms.length&&awardMatches(item,terms))matches[state]++;
  if(item===spotlight)continue;
  const key=awardSeries(item);
  if(!sections.has(key))sections.set(key,{label:item.seriesLabel||'Logros de estudio',items:[]});
  if(item.unlocked===(view==='unlocked'))sections.get(key).items.push(item);
 }
 const categories=[...sections.entries()].filter(([,group])=>group.items.length);
 const groups=categories.filter(([key])=>series==='all'||key===series);
 const results=groups.flatMap(([key,group])=>group.items.slice().sort((a,b)=>awardLevel(a)-awardLevel(b)).filter(item=>awardMatches(item,terms)).map(item=>({key,label:group.label,item})));
 const totalPages=Math.max(1,Math.ceil(results.length/pageSize)),shownPage=Math.min(page,totalPages),from=(shownPage-1)*pageSize;
 const visible=new Map();
 for(const {key,label,item} of results.slice(from,from+pageSize)){
  if(!visible.has(key))visible.set(key,{label,items:[]});
  visible.get(key).items.push(item);
 }
 const tabs=Object.entries(tabLabel);
 const spotlightInTab=!!spotlight&&spotlight.unlocked===(view==='unlocked');
 const showSpotlight=spotlightInTab&&(series==='all'||series===awardSeries(spotlight))&&awardMatches(spotlight,terms);
 const seriesOptions=[...categories.map(([key,group])=>[key,group.label]),...(spotlightInTab&&!categories.some(([key])=>key===awardSeries(spotlight))?[[awardSeries(spotlight),spotlight.seriesLabel]]:[])];
 const activeMatches=results.length+(showSpotlight?1:0);
 function typeSearch(next){setQuery(next);setSeries('all');setPage(1);}
 function selectTab(next){
  if(next===view)return;
  setView(next);setSeries('all');setPage(1);
 }
 function navigateTabs(e,id){
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const next=e.key==='Home'?'unlocked':e.key==='End'?'locked':id==='unlocked'?'locked':'unlocked';
  selectTab(next);tabRefs.current[next]?.focus();
 }
 return <section className="pm-profile-card pm-profile-achievements" aria-labelledby="pm-profile-achievements-title">
  <div className="pm-profile-section-head"><Trophy size={20} aria-hidden="true"/><h2 id="pm-profile-achievements-title">Colección de logros</h2></div>
  <NewAchievementNotices items={newAchievements} onRead={onReadAchievement} onPreview={onPreview}/>
  {items.length===0?<p className="pm-profile-help">Aquí aparecerán tus hitos de estudio.</p>:<>
   <div className="pm-profile-achievement-summary">
    <div><strong>{counts.unlocked} de {items.length}</strong><span>logros desbloqueados</span></div>
    <progress value={counts.unlocked} max={items.length} aria-label="Colección de logros completada"/>
    <span>{selected.length} de 3 destacados</span>
   </div>
   <div className="pm-profile-award-tabs" role="tablist" aria-label="Estado de los logros">
    {tabs.map(([id,label])=><button key={id} type="button" role="tab" id={'pm-award-tab-'+id} aria-controls={'pm-award-panel-'+id} aria-selected={view===id} tabIndex={view===id?0:-1}
     ref={node=>{tabRefs.current[id]=node;}} onClick={()=>selectTab(id)} onKeyDown={e=>navigateTabs(e,id)}>
     {id==='unlocked'?<Trophy size={16} aria-hidden="true"/>:<Lock size={16} aria-hidden="true"/>}
     <span>{label}</span><small>{counts[id]}</small>
    </button>)}
   </div>
   <div className="pm-profile-award-controls">
    <label className="pm-profile-award-search">Buscar logros
     <span className="pm-profile-award-search-field"><Search size={16} aria-hidden="true"/>
      <input type="search" value={query} ref={searchRef} onChange={e=>typeSearch(e.target.value)} placeholder="Nombre, serie o requisito" maxLength={100}/>
      {query&&<button type="button" className="plain" aria-label="Limpiar búsqueda de logros" onClick={()=>{typeSearch('');searchRef.current?.focus();}}><X size={17} aria-hidden="true"/></button>}
     </span>
    </label>
    {seriesOptions.length>1&&<label className="pm-profile-series-filter">Serie <select value={series} onChange={e=>{setSeries(e.target.value);setPage(1);}}><option value="all">Todas las series</option>{seriesOptions.map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label>}
   </div>
   {tabs.map(([id])=><div key={id} role="tabpanel" tabIndex={0} id={'pm-award-panel-'+id} aria-labelledby={'pm-award-tab-'+id} hidden={view!==id}>
    {view===id&&<>
   {showSpotlight&&<aside className="pm-secret-badge" data-earned={spotlight.unlocked} aria-labelledby="pm-fischer-logro-title">
    <div className="pm-fischer-award-top">
     <span className="pm-secret-piece" aria-hidden="true"><FischerKing/></span>
     <div><span className="pm-secret-kicker">DUELOS · LOGRO ESPECIAL</span><h3 id="pm-fischer-logro-title">{spotlight.label}</h3></div>
     {spotlight.unlocked?<button type="button" className="pm-profile-pin" aria-label={(selected.includes(spotlight.id)?'Quitar logro de destacados: ':'Destacar logro: ')+spotlight.label} aria-pressed={selected.includes(spotlight.id)} disabled={!selected.includes(spotlight.id)&&selected.length>=3} onClick={()=>onToggle(spotlight.id)}>
      {selected.includes(spotlight.id)?<Check size={17} aria-hidden="true"/>:<Star size={17} aria-hidden="true"/>}
     </button>:<span className="pm-fischer-lock"><Lock size={15} aria-hidden="true"/><span>Pendiente</span></span>}
    </div>
    <p>{spotlight.description}</p>
    <div className="pm-fischer-award-extras"><RewardHint id={spotlight.id}/></div>
    <div className="pm-fischer-award-actions">
     {spotlight.unlocked?<span className="pm-profile-achievement-status"><Check size={14} aria-hidden="true"/> Desbloqueado</span>:Number.isInteger(spotlight.current)?<div className="pm-special-progress">
      <progress value={spotlight.current} max={spotlight.target} aria-label={'Progreso: '+spotlight.label}/><strong>{spotlight.current} de {spotlight.target} victorias válidas</strong>
     </div>:<p className="pm-special-progress">Progreso aún sin verificar.</p>}
     <button type="button" className="pm-award-preview-trigger" aria-haspopup="dialog" onClick={e=>onPreview(e,spotlight)}><Eye size={15} aria-hidden="true"/> <span>Previsualizar recompensa</span></button>
    </div>
   </aside>}
     {terms.length>0&&<div className="pm-profile-award-matches">
      <p className="pm-profile-achievement-results" role="status">{activeMatches===0?'No hay coincidencias en '+tabLabel[view]+'.':activeMatches+' '+(activeMatches===1?'coincidencia':'coincidencias')+' en '+tabLabel[view]+'.'}</p>
      {matches[other]>0&&<button type="button" className="text-button" onClick={()=>{selectTab(other);tabRefs.current[other]?.focus();}}>Ver {matches[other]} en {tabLabel[other]}</button>}
     </div>}
     {!terms.length&&(results.length>0?<p className="pm-profile-achievement-results" role="status">{'Mostrando '+(from+1)+'–'+Math.min(from+pageSize,results.length)+' de '+results.length}</p>:!showSpotlight&&<div className="pm-profile-award-empty">
      <p>{view==='unlocked'?'Todavía no has desbloqueado ningún logro.':'Ya desbloqueaste todos los logros de la colección.'}</p>
      {view==='unlocked'&&counts.locked>0&&<button type="button" className="text-button" onClick={()=>{selectTab('locked');tabRefs.current.locked?.focus();}}>Ver logros pendientes</button>}
     </div>)}
     <div className="pm-award-series-grid">{[...visible].map(([key,group])=><section className="pm-profile-award-group" key={key} aria-label={group.label}>
      <h3>{group.label}</h3>
      <ul className="pm-profile-achievement-grid">
       {group.items.map(item=><AchievementCard key={item.id} item={item} selected={selected} onToggle={onToggle} onPreview={onPreview}/>)}
      </ul>
     </section>)}</div>
     {totalPages>1&&<nav className="pm-profile-achievement-pages" aria-label="Páginas de logros">
      <button type="button" disabled={shownPage<=1} onClick={()=>setPage(shownPage-1)}><ChevronLeft size={15} aria-hidden="true"/> Anterior</button>
      <span>Página {shownPage} de {totalPages}</span>
      <button type="button" disabled={shownPage>=totalPages} onClick={()=>setPage(shownPage+1)}>Siguiente <ChevronRight size={15} aria-hidden="true"/></button>
     </nav>}
    </>}
   </div>)}
  </>}
 </section>;
}

const coverCanMove=id=>id==='fischer-nocturno'||id==='pulso-preciso-cover';
function CoverArt({id,motionOff}){
 return id?<div className="pm-cover-reveal-art" key={id} data-motion-off={motionOff||undefined} aria-hidden="true">{id==='pulso-preciso-cover'&&!motionOff&&<PulseCoverMotion/>}</div>:null;
}
function CoverMotionControl({id,off,toggle}){
 if(!coverCanMove(id))return null;
 const label=off?'Reproducir animación de portada':'Detener animación de portada';
 return <button type="button" className="pm-cover-motion-toggle" aria-label={label} title={label} onClick={toggle}>{off?<Play size={16} aria-hidden="true"/>:<Pause size={16} aria-hidden="true"/>}</button>;
}

function AchievementPreview({item,value,onClose,selection}){
 const modal=useRef(null),closeButton=useRef(null);
 const [coverStill,setCoverStill]=useState(false);
 const isFischer=item.id===FISCHER_BADGE.id;
 const grants=grantsFor(item.id);
 const library=grants.find(r=>r.kind==='library');
 const rewards=Object.fromEntries(grants.filter(r=>r.kind!=='library').map(r=>[r.kind,r.id]));
 const hasProfile=Object.keys(rewards).length>0;
 const sample=privateProfile({name:'Perfil de muestra',color:value.color,banner:isFischer?'nocturno':value.banner,rewards});
 const avatarPreview=rewardFor('avatar',sample.rewards?.avatar);
 useEffect(()=>{
  const el=modal.current;
  if(typeof el.showModal==='function')el.showModal();else el.setAttribute('open','');
  closeButton.current?.focus();
  return()=>{if(el.open){if(typeof el.close==='function')el.close();else el.removeAttribute('open');}};
 },[]);
 return <dialog ref={modal} className="pm-fischer-preview-dialog" data-fischer={isFischer||undefined} aria-labelledby="pm-fischer-preview-title" aria-describedby="pm-fischer-preview-description"
  onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.currentTarget===e.target)onClose();}}>
  <div className="pm-fischer-preview-sheet">
   <header><div><p className="pm-fischer-preview-kicker">{'RECOMPENSA DE «'+item.label+'»'}</p><h2 id="pm-fischer-preview-title">{selection?.kind==='avatar'?selection.label:isFischer?'Colección Fischer':library?.label||grants.find(r=>r.kind==='cover')?.label||grants[0]?.label}</h2></div>
    <button ref={closeButton} type="button" className="pm-fischer-preview-close" aria-label="Cerrar previsualización" onClick={onClose}><X size={20} aria-hidden="true"/></button>
   </header>
   <div className="pm-fischer-preview-label"><Eye size={18} aria-hidden="true"/><div><strong>PREVISUALIZANDO</strong><p id="pm-fischer-preview-description">{item.unlocked?'Tu perfil no cambia.':'Recompensa no desbloqueada.'}</p></div></div>
   {library&&<LibraryRewardPreview reward={library}/>}
   {hasProfile&&<article className="pm-profile-preview pm-fischer-preview-card" data-profile-color={sample.color} aria-label="Perfil de muestra">
    <div className="pm-profile-banner" data-profile-banner={sample.banner} data-reward-cover={sample.rewards?.cover}><CoverArt id={sample.rewards?.cover} motionOff={coverStill}/><span className="pm-fischer-preview-watermark" aria-hidden="true">PREVISUALIZANDO</span></div>
    <CoverMotionControl id={sample.rewards?.cover} off={coverStill} toggle={()=>setCoverStill(v=>!v)}/>
    <div className="pm-profile-preview-body">
     <ProfileBadge value={sample}/>
     <span className="pm-fischer-sample-name">Perfil de muestra</span>
     <RewardTitle value={sample}/>
     <div className="pm-award-preview-medal">{isFischer?<FischerKing/>:hasAchievementArt(item.id)?<AchievementIcon id={item.id}/>:<Trophy size={16} aria-hidden="true"/>}<b>{item.label}</b></div>
     <RewardMilestone value={sample}/>
    </div>
   </article>}
   {avatarPreview&&<div className="pm-premium-duel-sample" aria-label="Vista previa en Duelos">
    <ProfileBadge value={sample} className="pm-premium-duel-face" animateAvatar={sample.rewards?.cover!=='pulso-preciso-cover'}/>
    <div><strong>Vista en Duelos</strong><small>{avatarPreview.label}</small></div><span aria-hidden="true">VS</span>
   </div>}
   <section className="pm-award-preview-conditions" aria-label="Requisitos del logro"><h3>Cómo se consigue</h3>
    <p>{item.description}</p>
    {grants.length>0&&<RewardHint id={item.id}/>}
   </section>
  </div>
 </dialog>;
}

export default function MyProfile({screen='overview',navigate=()=>{},value,onSave,onPrepareSignout,signoutHref,onSignout,achievements=[],newAchievements=[],onReadAchievement=()=>{},metrics={},attempts:studyAttempts=[],sharingStatus,rewardDates,gardenRows,gardenWallet,gardenProfileKey,onOpenGarden,nameplateWallet,onNameplate}){
 const normalized=privateProfile(value);
 const signature=JSON.stringify(normalized);
 const [draft,setDraft]=useState(normalized);
 const [coverStill,setCoverStill]=useState(false);
 const [saveState,setSaveState]=useState(''),[saveError,setSaveError]=useState('');
 const [exitState,setExitState]=useState('idle');
 const [rewardStatus,setRewardStatus]=useState(null);
 const rewardSave=useRef(false);
 const [previewItem,setPreviewItem]=useState(null),[previewSelection,setPreviewSelection]=useState(null);
 const previewTrigger=useRef(null);
 const baseline=useRef(normalized),exitLink=useRef(null),exitButton=useRef(null);
 const owned=new Set(achievements.filter(item=>item.unlocked).map(item=>item.id));
 const earnedRewardValue={...draft,rewards:eligibleRewards(draft.rewards,owned)};
 const featured=(draft.featured||[]).filter(id=>owned.has(id));
 const correct=numeric(metrics.correct),attempts=numeric(metrics.attempts);
 const accuracy=attempts>0?Math.round(100*correct/attempts)+' %':'—';
 const saved={...normalized,rewards:eligibleRewards(normalized.rewards,owned)};
 const editView=screen==='edit',privacyView=screen==='privacy',shopView=screen==='shop',awardsView=screen==='awards',overview=screen==='overview';
 const pageTitle={overview:'Mi perfil',edit:'Editar perfil',privacy:'Privacidad y sesión',shop:'Tienda',awards:'Logros'}[screen]||'Mi perfil';
 const week=Array.from({length:7},(_,i)=>{const date=new Date();date.setHours(0,0,0,0);date.setDate(date.getDate()-6+i);const count=studyAttempts.filter(item=>{const at=new Date(item.at);return Number.isFinite(+at)&&at.getFullYear()===date.getFullYear()&&at.getMonth()===date.getMonth()&&at.getDate()===date.getDate();}).length;return {label:new Intl.DateTimeFormat('es-PE',{weekday:'narrow'}).format(date),count,date};});
 const weekMax=Math.max(1,...week.map(day=>day.count));
 const editableFields=editView?['name','focus','bio','avatar','color','banner']:privacyView?['showProfile','showProgress','showAchievements']:awardsView?['featured']:[];
 const previewCover=earnedRewardValue.rewards?.cover;
 const savedCover=saved.rewards?.cover;
 const coverOptions=[...BANNERS,...ACHIEVEMENT_REWARDS.filter(r=>r.kind==='cover'&&owned.has(r.badge)).map(r=>['reward:'+r.id,r.label,null,r.id])];
 const previewAvatar=earnedRewardValue.rewards?.avatar;
 const avatarOptions=[...AVATARS,...ACHIEVEMENT_REWARDS.filter(r=>r.kind==='avatar'&&owned.has(r.badge)).map(r=>['reward:'+r.id,r.label,null,null,r.id])];
 const dirty=editableFields.some(k=>JSON.stringify(draft[k])!==JSON.stringify(normalized[k]))||(editView&&(previewCover!==savedCover||previewAvatar!==saved.rewards?.avatar));
 useEffect(()=>{setPreviewItem(null);setSaveState('');setRewardStatus(null);setExitState('idle');},[screen]);

 useEffect(()=>{
  const updated=JSON.parse(signature),previous=baseline.current;
  baseline.current=updated;
  setDraft(current=>JSON.stringify(privateProfile(current))===JSON.stringify(previous)?updated:current);
 },[signature]);
 useEffect(()=>{if(exitState==='ready')exitLink.current?.focus();},[exitState]);

 function openPreview(e,item,selection=null){
  if(!grantsFor(item.id).length)return;
  previewTrigger.current=e.currentTarget;setPreviewSelection(selection);setPreviewItem(item);
 }
 function openFischerPreview(e){
  openPreview(e,achievements.find(item=>item.id===FISCHER_BADGE.id)||{...FISCHER_BADGE,unlocked:false});
 }
 function closePreview(){
  setPreviewItem(null);window.requestAnimationFrame(()=>previewTrigger.current?.focus());
 }
 function change(key,next){
  setDraft(current=>({...current,[key]:next}));
  setSaveState('');setExitState('idle');
 }
 function chooseArt(kind,choice){
  const base=kind==='cover'?'banner':'avatar';
  const premium=choice.startsWith('reward:');
  setDraft(current=>{
   const rewards={...current.rewards};
   if(premium)rewards[kind]=choice.slice(7);else delete rewards[kind];
   return {...current,[base]:premium?current[base]:choice,rewards};
  });
  setSaveState('');setExitState('idle');
 }
 function toggleFeature(id){
  if(!owned.has(id))return;
  change('featured',featured.includes(id)?featured.filter(x=>x!==id):featured.length<3?[...featured,id]:featured);
 }
 async function equipReward(kind,id){
  const item=id?rewardFor(kind,id):null;
  if(rewardSave.current||saveState==='saving'||(id&&(!item||!owned.has(item.badge))))return;
  rewardSave.current=true;
  setRewardStatus({pending:true,text:'Guardando recompensa…'});
  try{
   const rewards={...eligibleRewards(normalized.rewards,owned)};
   if(item)rewards[kind]=item.id;else delete rewards[kind];
   const next=privateProfile({...normalized,rewards});
   await onSave(next,{rewardKind:kind});
   setDraft(current=>privateProfile({...current,rewards}));
   setRewardStatus({text:item?'«'+item.label+'» ya se muestra en '+(kind==='library'?'tu biblioteca.':'tu perfil.'):'Recompensa retirada.'});
  }catch(error){setRewardStatus({error:true,text:error?.message||'No se pudo guardar la recompensa. Inténtalo otra vez.'});}
  finally{rewardSave.current=false;}
 }
 async function save(e){
  e.preventDefault();
  if(rewardSave.current)return;
  setSaveState('saving');setSaveError('');
  try{
   const patch=Object.fromEntries(editableFields.map(k=>[k,k==='featured'?featured:draft[k]]));
   const rewards={...saved.rewards};
   if(editView){
    if(previewCover)rewards.cover=previewCover;else delete rewards.cover;
    if(previewAvatar)rewards.avatar=previewAvatar;else delete rewards.avatar;
   }
   const next=privateProfile({...saved,...patch,rewards});
   await onSave(next);
   setDraft(current=>({...current,...Object.fromEntries(editableFields.map(k=>[k,next[k]])),...(editView?{rewards:next.rewards}:{})}));setSaveState('saved');
  }catch(error){setSaveError(error?.message||'No se pudieron guardar los cambios. Inténtalo de nuevo.');setSaveState('error');}
 }
 async function prepareSignout(){
  setExitState('preparing');
  try{if(await onPrepareSignout()===false)throw Error();setExitState('ready');}
  catch{setExitState('error');}
 }

 return <section className="pm-profile" data-profile-view={screen} aria-labelledby="pm-profile-title">
  {!overview&&<header className="pm-profile-head pm-profile-subhead"><h1 id="pm-profile-title">{pageTitle}</h1>
   <button type="button" className="pm-profile-quiet" onClick={()=>navigate('profile')}><ChevronLeft size={20} aria-hidden="true"/><span className="pm-sr-only">Mi perfil</span></button>
  </header>}
  {overview&&<>
   <section className="pm-profile-card pm-profile-preview pm-profile-hero" data-profile-color={saved.color}>
    <div className="pm-profile-frontispiece">
     <div className="pm-profile-banner" data-profile-banner={saved.banner} data-reward-cover={saved.rewards?.cover} aria-hidden="true">
      <CoverArt id={saved.rewards?.cover} motionOff={coverStill}/>
     </div>
     <span className="pm-profile-visibility-pill">{saved.showProfile?<Eye size={15} aria-hidden="true"/>:<Lock size={15} aria-hidden="true"/>}{saved.showProfile?'Visible para amigos':'Perfil privado'}</span>
     <div className="pm-profile-identity">
      <ProfileBadge value={saved}/>
      <h1 id="pm-profile-title"><ProfileName name={saved.name.trim()||'Mi perfil'} badge={value?.nameplateBadge}/></h1>
      <span className="pm-profile-streak-pill"><Flame size={14} aria-hidden="true"/>{format.format(numeric(metrics.streak))} días de racha</span>
      <RewardTitle value={saved}/>
      {saved.focus?.trim()&&<p className="pm-profile-focus">{saved.focus.trim()}</p>}
      {saved.bio?.trim()&&<p className="pm-profile-bio">{saved.bio.trim()}</p>}
     </div>
    </div>
    <div className="pm-profile-identity-actions">
     <button type="button" className="pm-profile-edit-action" aria-label="Editar perfil" onClick={()=>navigate('profile-edit')}><Pencil size={18} aria-hidden="true"/><span className="pm-sr-only">Editar perfil</span></button>
     <button type="button" onClick={()=>navigate('profile-privacy')} aria-label="Privacidad y sesión"><Shield size={16} aria-hidden="true"/> Privacidad</button>
     <CoverMotionControl id={saved.rewards?.cover} off={coverStill} toggle={()=>setCoverStill(v=>!v)}/>
    </div>
   </section>
   <section className="pm-profile-ledger" aria-labelledby="pm-profile-ledger-title">
    <div className="pm-profile-ledger-heading">
     <h2 id="pm-profile-ledger-title">Trayectoria</h2>
     <button type="button" className="pm-profile-inline-action" onClick={()=>navigate('stats')}><ChartNoAxesCombined size={17} aria-hidden="true"/> Mi progreso</button>
    </div>
    <dl className="pm-profile-hero-metrics">
     <div><dt>Preguntas exploradas</dt><dd>{format.format(numeric(metrics.explored))}</dd></div>
     <div><dt>Precisión</dt><dd>{accuracy}</dd></div>
     <div><dt>Mejor racha de aciertos</dt><dd>{format.format(numeric(metrics.answerStreak))}</dd></div>
    </dl>
   </section>
   <div className="pm-profile-glass-lower">
    <section className={week.some(day=>day.count>0)?"pm-profile-week":"pm-profile-week is-empty"} aria-labelledby="pm-profile-week-title">
     <h2 id="pm-profile-week-title">Últimos 7 días</h2>
     <div className="pm-profile-week-bars">{week.map(day=><div key={day.date.toISOString()} aria-label={`${day.count} ${day.count===1?'respuesta':'respuestas'} el ${day.date.toLocaleDateString('es-PE')}`} title={`${day.count} ${day.count===1?'respuesta':'respuestas'}`}><span><i style={{height:`${Math.max(4,day.count/weekMax*100)}%`}}/></span><small>{day.label}</small></div>)}</div>
    {!week.some(day=>day.count>0)&&<p className="pm-profile-week-empty">Sin respuestas esta semana.</p>}</section>
    <nav className="pm-profile-glass-links" aria-label="Accesos de perfil">
     {[[Settings,'Ajustes y respaldo','settings'],[Cloud,'Sincronización','settings'],[Users,'Amigos','friends'],[Flag,'Marcadas','marked']].map(([Icon,label,destination])=><button type="button" key={label} onClick={()=>navigate(destination)}><span><Icon size={18} aria-hidden="true"/>{label}</span><ChevronRight size={16} aria-hidden="true"/></button>)}
    </nav>
   </div>
   <ProfileShowcase achievements={achievements} featured={saved.featured||[]} onShowAll={()=>navigate('profile-awards')} collectionLabel={newAchievements.length?"Logros":"Elegir logros"} collectionNotice={<NoticeCount count={newAchievements.length}/>} collectionAria={newAchievements.length?"Logros: "+newAchievements.length+(newAchievements.length===1?" nuevo":" nuevos"):undefined}
    onPreview={openPreview}
    action={<button type="button" className="pm-profile-inline-action" onClick={()=>navigate('profile-shop')}><Store size={17} aria-hidden="true"/> Tienda</button>}/>
   <RewardMilestone value={saved} dates={rewardDates}/>
   {gardenWallet&&gardenRows&&onOpenGarden&&<ProfileGarden key={gardenProfileKey} profileKey={gardenProfileKey} rows={gardenRows} wallet={gardenWallet} onOpen={onOpenGarden}/>}
  </>}
  {!overview&&<form className="pm-profile-form" onSubmit={save} aria-busy={saveState==='saving'}>
   <fieldset className="pm-profile-fields" disabled={saveState==='saving'||exitState==='preparing'||rewardStatus?.pending} aria-label={pageTitle}>
    {editView&&<div className="pm-profile-grid">
     <section className="pm-profile-card pm-profile-preview pm-profile-editor-preview" aria-label="Vista previa" data-profile-color={draft.color}>
      <div className="pm-profile-banner" data-profile-banner={draft.banner} data-reward-cover={previewCover}><CoverArt id={previewCover} motionOff={coverStill}/><span>VISTA PREVIA</span></div>
      <CoverMotionControl id={previewCover} off={coverStill} toggle={()=>setCoverStill(v=>!v)}/>
      <div className="pm-profile-preview-body"><ProfileBadge value={earnedRewardValue}/>
       <h2>{draft.name.trim()||'Mi perfil'}</h2>
       <RewardTitle value={earnedRewardValue}/>
       {draft.focus?.trim()&&<p className="pm-profile-focus"><Target size={15} aria-hidden="true"/>{draft.focus.trim()}</p>}
       {draft.bio?.trim()&&<p className="pm-profile-bio">{draft.bio.trim()}</p>}
      </div>
     </section>
     <section className="pm-profile-card pm-profile-editor" aria-labelledby="pm-profile-editor-title">
      <div className="pm-profile-section-head"><SparkleMark/><h2 id="pm-profile-editor-title">Identidad</h2></div>
      <label className="pm-profile-label">Nombre<input name="displayName" type="text" autoComplete="off" placeholder="Tu nombre o apodo" maxLength={48} value={draft.name} onChange={e=>change('name',e.target.value)}/></label>
      <label className="pm-profile-label">Enfoque de estudio<input name="focus" type="text" placeholder="Ej. Pediatría" maxLength={55} value={draft.focus||''} onChange={e=>change('focus',e.target.value)}/></label>
      <label className="pm-profile-label">Biografía breve<textarea name="bio" rows={3} maxLength={160} value={draft.bio||''} onChange={e=>change('bio',e.target.value)}/><span className="pm-profile-count" aria-hidden="true">{(draft.bio||'').length}/160</span></label>
      <Picker id="pm-profile-avatar" title="Avatar" options={avatarOptions} kind="avatar" value={previewAvatar?'reward:'+previewAvatar:draft.avatar} onChange={next=>chooseArt('avatar',next)}/>
      <Picker id="pm-profile-color" title="Color de acento" options={COLORS} kind="color" value={draft.color} onChange={next=>change('color',next)}/>
      <Picker id="pm-profile-banner" title="Portada" options={coverOptions} kind="banner" value={previewCover?'reward:'+previewCover:draft.banner} onChange={next=>chooseArt('cover',next)}/>
     </section>
    </div>}
    {privacyView&&<section className="pm-profile-card pm-profile-privacy" aria-labelledby="pm-profile-privacy-title">
     <div className="pm-profile-section-head"><Shield size={20} aria-hidden="true"/><h2 id="pm-profile-privacy-title">Quién ve tu perfil</h2></div>
     <PrivacyChoice label="Mostrar mi perfil" detail="Solo a tus amigos aceptados." checked={!!draft.showProfile} onChange={next=>{if(next)change('showProfile',true);else {setDraft(current=>({...current,showProfile:false,showProgress:false,showAchievements:false}));setSaveState('');}}}/>
     <PrivacyChoice label="Compartir mi progreso" detail="Estadísticas, nunca respuestas individuales." checked={!!draft.showProgress} disabled={!draft.showProfile} onChange={next=>change('showProgress',next)}/>
     <PrivacyChoice label="Compartir mis logros" detail="Tu vitrina y recompensas equipadas, también en los duelos con amigos." checked={!!draft.showAchievements} disabled={!draft.showProfile} onChange={next=>change('showAchievements',next)}/>
     {sharingStatus&&<p className="pm-profile-sharing-status" role="status">{sharingStatus}</p>}
    </section>}
    {shopView&&nameplateWallet&&<NameplateShop wallet={nameplateWallet} onChange={onNameplate}/>}
    {shopView&&<ProfileRewards achievements={achievements} draft={earnedRewardValue} dates={rewardDates} rewardStatus={rewardStatus} onPreviewFischer={openFischerPreview} onPreviewReward={(e,id,selection)=>{const item=achievements.find(a=>a.id===id)||(id===FISCHER_BADGE.id?{...FISCHER_BADGE,unlocked:false}:null);if(item)openPreview(e,item,selection);}} onChange={equipReward}/>}
    {awardsView&&<AchievementShelf items={achievements} selected={featured} onToggle={toggleFeature} onPreview={openPreview} newAchievements={newAchievements} onReadAchievement={onReadAchievement}/>}
    {(editView||privacyView||(awardsView&&(dirty||saveState)))&&<div className="pm-profile-save">
     <div className="pm-profile-status" role={saveState==='error'?'alert':'status'}>
      {saveState==='saved'?'Cambios guardados.':saveState==='error'?saveError:dirty?'Cambios sin guardar.':''}
     </div>
     <div className="pm-profile-actions">
      {dirty&&<button type="button" className="pm-profile-quiet" onClick={()=>{setDraft(current=>({...current,...Object.fromEntries(editableFields.map(k=>[k,normalized[k]])),...(editView?{rewards:normalized.rewards}:{})}));setSaveState('');}}>Descartar</button>}
      <button type="submit" className="pm-profile-primary" disabled={!dirty}>{saveState==='saving'?'Guardando…':'Guardar cambios'}</button>
     </div>
    </div>}
   </fieldset>
  </form>}
  {previewItem&&(overview||shopView||awardsView)&&<AchievementPreview item={previewItem} selection={previewSelection} value={draft} onClose={closePreview}/>}
  {privacyView&&<section className="pm-profile-card pm-profile-session" aria-labelledby="pm-profile-session-title">
   <div><h2 id="pm-profile-session-title">Sesión</h2></div>
   {exitState==='ready'?<div className="pm-profile-exit-confirm">
    {dirty&&<p>Los cambios sin guardar no se conservarán.</p>}
    <div className="pm-profile-actions">
     <a className="pm-profile-danger" ref={exitLink} href={signoutHref} target="_top" onClick={onSignout}>Confirmar cierre <ArrowUpRight size={16} aria-hidden="true"/></a>
     <button type="button" className="pm-profile-quiet" onClick={()=>{setExitState('idle');requestAnimationFrame(()=>exitButton.current?.focus());}}>Cancelar</button>
    </div>
   </div>:<div>
    <button type="button" className="pm-profile-danger" ref={exitButton} onClick={prepareSignout} disabled={!signoutHref||exitState==='preparing'||saveState==='saving'}><LogOut size={17} aria-hidden="true"/>{exitState==='preparing'?'Preparando…':'Cerrar sesión'}</button>
    {exitState==='error'&&<p className="pm-profile-exit-error" role="alert">Todavía no se puede cerrar la sesión. Inténtalo de nuevo.</p>}
   </div>}
  </section>}
 </section>;
}
function SparkleMark(){return <Zap size={20} aria-hidden="true"/>;}
