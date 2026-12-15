import {ProfileName} from './components/Nameplate.jsx';
import {changeNameplate} from './core/nameplateLedger.js';
import {achievementNoticeTrack,baselineAchievementNotices,mergeAchievementNotices,unreadAchievements} from './core/achievementNotices.js';
import {isGardenStudy,usesStudyScene} from './core/gardenReviewTiming.js';
import {studyableQuestions} from './core/studyableQuestions.js';
import {createEnamRefresh,createSurgeryAchievementCatalog} from './core/enamManifest.js';
import {duelMistakes,updateDuelMistakes} from './core/duelMistakes.js';
import {sessionGardenRewards} from './core/sessionGardenRewards.js';
import StudyCompletion from './components/StudyCompletion.jsx';
import SyncExitDialog from './components/SyncExitDialog.jsx';
import {gardenWallet,editGardenNursery,addGardenDuelRewards,addStudyStars,gardenStarRewardEntries,studyStarSessionId,markGardenReinforcement} from './core/gardenNursery.js';
import ProgressGarden from './components/ProgressGarden.jsx';
import {buildProgressGarden,gardenPlotKey} from './core/progressGarden.js';
import {GARDEN_ENAM_LONG_ROUND,gardenEnamLimit,gardenEnamReviews,gardenEnamQueue,gardenEnamRoundInfo,gardenReviewOptionOrders} from './core/gardenEnamReview.js';
import {estimateRetrievability} from './core/learningPriorities.js';
import {setErrorReason} from './core/errorReasons.js';
import './appearance.css';
import {THEME_KEY,THEME_MEDIA,normalizeTheme,resolveTheme,readTheme,setDocumentTheme} from './core/appearance.js';
import './app-visual.css';
import './profile-entry.css';
import './mobile-controls.css';
import {eligibleRewards} from '../server/social-profile-shape.js';
import {ProfileBadge,NoticeCount} from './components/ProfileBadge.jsx';
import ShareLibrary,{AcceptSharedLibrary} from './components/ShareLibrary.jsx';
import {readSharedLibrary,installSharedLibrary} from './core/library-share-client.js';
import {shareHash,tokenFromHash} from '../server/share-question.js';
import {DUEL_WINS_BADGE,FISCHER_BADGE,privateProfile,signoutHref,studyMetrics,rewardMilestoneDates,achievementsFor,socialProfileRequest} from './core/private-profile.js';
import StudyHome from './components/StudyHome.jsx';
import WardRound from './components/WardRound.jsx';
import {studyRecommendation} from './core/studyRecommendation.js';
import {ENAM_SIMULATION,buildEnamSimulation,enamSimulationCount,clinicalRevenge} from './core/studyModes.js';
import {routeFor,nextRoute,writeRoute} from './core/navigation.js';
import {newRapidSession,newRapidRetry,pauseRapid,resumeRapid} from './core/rapid.js';
import RapidStudy from './components/RapidStudy.jsx';
import RapidResults from './components/RapidResults.jsx';
import RapidCompletion from './components/RapidCompletion.jsx';
import {categoriesIn, isEnam} from './core/enam.js';
import {synchronize} from './core/sync.js';
import {CRIMED_ALL,CRIMED_CASES,CRIMED_PRIORITY,CRIMED_VISUAL,crimedScopeLabel,crimedSpecialties,isCrimed,isCrimedScope,withQuestionScope} from './core/crimed.js';
import {hasCrimedBank,withOwnerCrimed} from './core/installCrimed.js';
import Crimed from './components/Crimed.jsx';
import {groupRoute,useGroupRooms} from './components/GroupDuels.jsx';
import {DuelInvitePopup,useDuelInvites,groupDuelInvites} from './components/DuelInvites.jsx';
import React,{useState,useEffect,useLayoutEffect,useRef,useMemo,lazy,Suspense} from 'react';
const StudyScene=lazy(()=>import('./components/StudyScene.jsx')),SessionMusic=lazy(()=>import('./components/SessionMusic.jsx'));
const QuickReview=lazy(()=>import('./components/QuickReview.jsx'));
import {setCollabOwner} from './core/collabApi.js';
import {featureEnabled,switchOffFeature} from './core/features.js';
const MyLibrary=lazy(()=>import('./components/library/MyLibrary.jsx'));
const SimulationHub=lazy(()=>import('./components/SimulationHub.jsx'));
const VideoGames=lazy(()=>import('./components/VideoGames.jsx'));
const HemostasisFrame=lazy(()=>import('./components/HemostasisFrame.jsx'));
import MarkedQuestions from './components/MarkedQuestions.jsx';
import {markedQuestions,markedQueue,setStudyFlag} from './core/studyFlags.js';
const Atelier=lazy(()=>import('./components/Atelier.jsx'));
// Social and profile screens load on first visit, outside the start-up bundle.
const MyProfile=lazy(()=>import('./components/MyProfile.jsx'));
const FriendsHub=lazy(()=>import('./components/FriendsHub.jsx'));
import './components/atelier-shell.css';
import './mobile-glass.css';
import {atelierQueue} from './core/atelierQueue.js';
import {atelierProgress} from './core/atelier.js';
import {addAtelierPracticeMiss} from './core/atelierPracticeMisses.js';
import {atelierSources} from './core/atelierSources.js';
import ErrorBank from './components/ErrorBank.jsx';
import {errorBankQueue,getErrorBank} from './core/errorBank.js';
import {recurringConfusions} from './core/recurringConfusions.js';
import {Bookmark,LayoutDashboard,BookOpen,Upload,Sprout,Settings,ArrowLeft,Brain,RotateCcw,FileQuestion,Wifi,WifiOff,Menu,PanelLeftClose,PanelLeftOpen,X,Users,Ellipsis,Timer,Swords,Moon,Sun,Flag,Gamepad2,Play,Landmark,ChevronDown} from 'lucide-react';
import {selectProfile,loadState,freshState,saveState,loadDraft,saveDraft,hasPendingProgress,subscribeProgressPending} from './core/storage.js';
import {createLibraryLearningState,isLibraryLearningSession,libraryLearningSummary,librarySessionSnapshot,restoreLibrarySession} from './core/libraryLearning.js';
import {buildNewQueue,buildRepeatQueue,answeredQuestions,unansweredQuestions,groups} from './core/scheduler.js';
import Study from './components/Study.jsx';
import Importer from './components/Importer.jsx';
import Insights from './components/Insights.jsx';
import CalibrationMap from './components/CalibrationMap.jsx';
import {buildInterleavedQueue} from './core/interleaving.js';
import Evidence,{scienceTitle} from './components/Evidence.jsx';
import Library from './components/Library.jsx';
import Preferences from './components/Preferences.jsx';
const nav=[['home','Mi espacio',LayoutDashboard],['games','Videojuegos',Gamepad2],['library','Biblioteca',BookOpen],['my-library','Mi biblioteca',Bookmark],['crimed','CRIMED',FileQuestion],['import','Importar material',Upload],['stats','Mi progreso',Sprout],['atelier','Atelier',Landmark],['rapid-results','Repaso rápido',Timer],['errors','Errores',RotateCcw],['marked','Preguntas marcadas',Flag],['friends','Amigos',Users],['settings','Ajustes y respaldo',Settings]];
const navGroups=[['Estudiar',['home']],['Videojuegos',['games']],['Mi material',['library','my-library']],['Mi progreso',['stats','atelier','errors']],[null,['friends']]];
const profileViews={profile:'overview','profile-shop':'shop','profile-edit':'edit','profile-privacy':'privacy','profile-awards':'awards'};
const extraPageTitles={evidence:scienceTitle,'ward-round':'Pase de visita','quick-review':'Repaso rápido',games:'Videojuegos','hemostasis-game':'Hemostasia','simulation-hub':'Simulacro ENAM','profile-shop':'Tienda','profile-edit':'Editar perfil','profile-privacy':'Privacidad','profile-awards':'Logros','rapid-complete':'Repaso guardado','study-complete':'Práctica completada'};
const singleEnamChapter=(data,key)=>({...data,questions:data.questions.filter(q=>isEnam(q)&&(q.book+'::'+q.chapter)===key)});
const examSession=(queue,extra={})=>({queue,index:0,mode:'exam',stage:'options',answerText:'',reasoning:'',confidence:null,selected:null,written:null,attemptId:crypto.randomUUID(),seconds:0,...extra});
const mobileTabs=[['home','Inicio',LayoutDashboard],['library','Biblioteca',BookOpen],['duels','Duelos',Swords],['stats','Jardín',Sprout],['atelier','Atelier',Landmark]];
// El control nativo conserva el selector del teléfono. Su rótulo puede ocupar varias líneas.
function SessionBankSelect({children,value,onChange}){
 const field=useRef(null),caption=useRef(null);
 useLayoutEffect(()=>{
  caption.current.textContent=field.current.selectedOptions[0]?.textContent||'';
 },[value,children]);
 return <span className="pm-bank-select">
  <span aria-hidden="true"><span ref={caption}/><ChevronDown size={18}/></span>
  <select ref={field} value={value} onChange={onChange}>{children}</select>
 </span>;
}

export default function App(){const[data,setData]=useState(null),[route,setRoute]=useState(()=>routeFor(window.location.hash,window.history.state)),[session,setSession]=useState(null),[toast,setToast]=useState(''),[fatal,setFatal]=useState(''),[mobile,setMobile]=useState(false),[online,setOnline]=useState(navigator.onLine),[config,setConfig]=useState(null);const [syncStatus,setSyncStatus]=useState('Pendiente de sincronizar');
 const appearanceDevice=useMemo(()=>window.matchMedia?.(THEME_MEDIA),[]);
 const [appearance,setAppearance]=useState(()=>readTheme(window));
 const [deviceDark,setDeviceDark]=useState(()=>appearanceDevice?.matches===true);
 const darkMode=resolveTheme(appearance,deviceDark)==='dark';
 useEffect(()=>{
  const onMatch=e=>setDeviceDark(e.matches);
  const onStorage=e=>{if(e.key===THEME_KEY||e.key===null)setAppearance(readTheme(window));};
  if(appearanceDevice?.addEventListener)appearanceDevice.addEventListener('change',onMatch);
  else appearanceDevice?.addListener?.(onMatch);
  window.addEventListener('storage',onStorage);
  return ()=>{
   if(appearanceDevice?.removeEventListener)appearanceDevice.removeEventListener('change',onMatch);
   else appearanceDevice?.removeListener?.(onMatch);
   window.removeEventListener('storage',onStorage);
  };
 },[appearanceDevice]);
 useEffect(()=>setDocumentTheme(document,appearance,deviceDark),[appearance,deviceDark]);
 function changeAppearance(value){
  const next=normalizeTheme(value);
  setDocumentTheme(document,next,appearanceDevice?.matches===true);
  setAppearance(next);
  try{window.localStorage.setItem(THEME_KEY,next);}catch{}
 }
 const [leavingSession,setLeavingSession]=useState(false),[accountAlias,setAccountAlias]=useState('');
 const [sidebarHidden,setSidebarHidden]=useState(true);
 const navigationPanel=useRef(null);
 const sidebarClose=useRef(null),sidebarOpen=useRef(null),focusSidebarToggle=useRef(false),drawerOpener=useRef(null),restoreDrawerFocus=useRef(false);
 useEffect(()=>{
  if(!focusSidebarToggle.current)return;
  focusSidebarToggle.current=false;
  (sidebarHidden?sidebarOpen:sidebarClose).current?.focus({preventScroll:true});
 },[sidebarHidden]);
 useEffect(()=>{
  const breakpoint=window.matchMedia?.('(max-width: 720px)');
  function resetSidebar(){setMobile(false);setSidebarHidden(true);}
  breakpoint?.addEventListener?.('change',resetSidebar);
  return()=>breakpoint?.removeEventListener?.('change',resetSidebar);
 },[]);
 function toggleSidebar(hidden){
  focusSidebarToggle.current=true;
  setMobile(false);
  setSidebarHidden(hidden);
 }
 useEffect(()=>{
  if(mobile||!restoreDrawerFocus.current)return;
  restoreDrawerFocus.current=false;
  drawerOpener.current?.focus({preventScroll:true});
 },[mobile]);
 function closeSidebarDrawer(){
  restoreDrawerFocus.current=true;setMobile(false);
 }
 function toggleSidebarDrawer(event){
  if(mobile){closeSidebarDrawer();return;}
  drawerOpener.current=event.currentTarget;setMobile(true);
 }
 const [libraryToken,setLibraryToken]=useState(()=>tokenFromHash(window.location.hash));
 const {page,id:routeId}=route,routeRef=useRef(route),main=useRef(null),focusView=useRef(false);
 const sessionDialog=useRef(null),closingStudy=useRef(false),startingGardenReview=useRef(false),sessionSetupOpen=Boolean(config);
 useEffect(()=>{
  if(!sessionSetupOpen||!sessionDialog.current)return;
  const el=sessionDialog.current,previous=document.activeElement,openedFrom=routeRef.current;
  el.querySelector('#session-title')?.focus({preventScroll:true});
  function keyboard(e){
   if(e.key==='Escape'){e.preventDefault();setConfig(null);return;}
   if(e.key!=='Tab')return;
   const fields=[...el.querySelectorAll('button:not(:disabled),select:not(:disabled),input:not(:disabled),a[href]')].filter(x=>!x.closest('[hidden]'));
   const first=fields[0],last=fields.at(-1);
   if(!first){e.preventDefault();return;}
   if(!fields.includes(document.activeElement)||(e.shiftKey&&document.activeElement===first)||(!e.shiftKey&&document.activeElement===last)){
    e.preventDefault();(e.shiftKey?last:first).focus();
   }
  }
  document.addEventListener('keydown',keyboard);
  return ()=>{
   document.removeEventListener('keydown',keyboard);
   if(routeRef.current===openedFrom&&previous?.isConnected)previous.focus({preventScroll:true});
  };
 },[sessionSetupOpen]);
 useEffect(()=>{
  if(!mobile)return;
  const panel=navigationPanel.current;
  if(!panel||sessionSetupOpen)return;
  panel.querySelector('.pm-sidebar-dismiss')?.focus({preventScroll:true});
  const handleDrawerKey=e=>{
   if(e.key==='Escape'){e.preventDefault();closeSidebarDrawer();return;}
   if(e.key!=='Tab')return;
   const fields=[...panel.querySelectorAll('a[href],button:not(:disabled):not([tabindex="-1"])')];
   const first=fields[0],last=fields.at(-1);
   if(!panel.contains(document.activeElement)||document.activeElement===(e.shiftKey?first:last)){
    e.preventDefault();(e.shiftKey?last:first)?.focus();
   }
  };
  document.addEventListener('keydown',handleDrawerKey);
  return()=>document.removeEventListener('keydown',handleDrawerKey);
 },[mobile,sessionSetupOpen]);
 const [socialAudience,setSocialAudience]=useState(null);
 const [socialUnavailable,setSocialUnavailable]=useState(false);
 const audienceRef=useRef(null),lastAudienceCheck=useRef(0),lastSharedMetrics=useRef('');
 function receiveAudience(result){
  for(const [key,badge] of [['fischer',FISCHER_BADGE],['duelWins',DUEL_WINS_BADGE]]){
   const earned=audienceRef.current?.[key]===true||result[key]===true,progress=key+'Progress';
   result={...result,[key]:earned,[progress]:earned?badge.target:Object.hasOwn(result,progress)?result[progress]:audienceRef.current?.[progress]??null};
  }
  audienceRef.current=result;lastAudienceCheck.current=Date.now();
  setSocialAudience(result);setSocialUnavailable(false);
  return result;
 }
 async function fetchAudience(awards=Object.hasOwn(profileViews,routeRef.current.page)){
  const before=audienceRef.current;
  try{
   const response=await socialProfileRequest(undefined,{awards});
   if(audienceRef.current===before)return receiveAudience(response);
   // Keep the newest privacy settings even if the progress check finishes later.
   const awardFields=Object.fromEntries(['fischer','fischerProgress','duelWins','duelWinsProgress'].filter(key=>Object.hasOwn(response,key)).map(key=>[key,response[key]]));
   if(Object.keys(awardFields).length)return receiveAudience({...audienceRef.current,...awardFields});
   return audienceRef.current;
  }catch(e){if(audienceRef.current===before)setSocialUnavailable(true);throw e;}
 }
 useEffect(()=>{
  if(data&&online&&(Object.hasOwn(profileViews,page)||page==='friends'||page==='duels'))void fetchAudience(Object.hasOwn(profileViews,page)||!audienceRef.current).catch(()=>{});
 },[page,online,!!data]);
 async function refreshSharedStudy(state){
  try{
   const access=Date.now()-lastAudienceCheck.current>120000?await fetchAudience(false):audienceRef.current;
   if(!access?.showProfile||(!access.showProgress&&!access.showAchievements))return;
   const metrics=studyMetrics(state,Date.now(),surgeryCatalogRef.current), fingerprint=access.version+JSON.stringify(metrics);
   if(lastSharedMetrics.current===fingerprint)return;
   const shared=await socialProfileRequest({action:'progress',metrics});
   if(shared.shared&&!shared.retry)lastSharedMetrics.current=fingerprint;
  }catch{}
 }
 const profileId=useRef('');
 const requestedDuel=page==='duels'?routeId:'',rapidResultId=page==='rapid-results'?routeId||null:null;
 const [dismissedDuels,setDismissedDuels]=useState([]),[studyPausedForDuel,setStudyPausedForDuel]=useState(false);
 const socialOnline=Boolean(data&&online&&!fatal);
 const duelInvites=useDuelInvites(socialOnline);
 const groupRooms=useGroupRooms(profileId.current,socialOnline,requestedDuel==='grupo');
 const nextInvite=[...duelInvites,...groupDuelInvites(groupRooms.rooms,groupRoute)].find(invite=>invite.id!==requestedDuel&&!dismissedDuels.includes(invite.id));
 function dismissInvite(id){setDismissedDuels(old=>[...old.slice(-39),id]);}
 function openInvite(id){
  if(routeRef.current.page==='study'&&session)setStudyPausedForDuel(true);
  dismissInvite(id);go('duels',id);
 }
 const [reviewClock,setReviewClock]=useState(0);
 const [gardenSelection,setGardenSelection]=useState(null),[studyCompletion,setStudyCompletion]=useState(null);
 // A paused Garden session uses the same equipped scene as its plot,
 // even if an old draft lacks the Library flag or arrives through history.
 const libraryStudy=page==='study'&&usesStudyScene(session);
 const sceneStudy=libraryStudy;
 const gardenWalletVisible=sceneStudy||page==='home'||page==='stats'||page==='atelier'||page==='profile'||page==='profile-shop'||Boolean(data?.settings?.nameplates?.equipped?.id);
 const nurseryWallet=useMemo(()=>gardenWalletVisible&&data?gardenWallet(data):null,[gardenWalletVisible,data]);
 const studyScene=sceneStudy?nurseryWallet?.scene:null;
 const sceneAttemptIds=sceneStudy?[...(session.completedAttemptIds||[]),session.attemptId].join('|'):'';
 const doneScene=page==='study-complete'?studyCompletion?.scene||null:null,gardenScene=page==='stats'?nurseryWallet?.scene:null,shellScene=studyScene||doneScene||(gardenScene==='clasico'?null:gardenScene);
 const sceneGrowth=useMemo(()=>{if(!sceneAttemptIds)return 0;const ids=new Set(sceneAttemptIds.split('|'));let n=0;for(const a of data.attempts||[])if(a.correct&&ids.has(a.id))n++;return n;},[sceneAttemptIds,data?.attempts]);
 const gardenBusy=useRef(false);
 const [crimedFailed,setCrimedFailed]=useState(false);
 const enamRefresh=useRef(null),surgeryCatalogRef=useRef(null);
 const [enamManifest,setEnamManifest]=useState(null),[surgeryCatalog,setSurgeryCatalog]=useState(null);
 const [enamDownload,setEnamDownload]=useState(null);
 function refreshEnam(force=false){
  enamRefresh.current??=createEnamRefresh();
  return enamRefresh.current({force,onStatus:setEnamDownload,onManifest:setEnamManifest,onSaved:next=>setData(prev=>!prev||next.revision>=prev.revision?next:prev)});
 }
 useEffect(()=>{
  if(!data?.questions||!enamManifest)return;
  let active=true;
  void createSurgeryAchievementCatalog({questions:data.questions},enamManifest).then(catalog=>{
   if(!active)return;
   surgeryCatalogRef.current=catalog;setSurgeryCatalog(catalog);
  }).catch(()=>{if(active){surgeryCatalogRef.current=null;setSurgeryCatalog(null);}});
  return()=>{active=false;};
 },[data?.questions,enamManifest]);
 const profileMetrics=useMemo(()=>studyMetrics(data,Date.now(),surgeryCatalog),[data?.attempts,data?.questions,data?.rapidRuns,data?.settings?.garden,surgeryCatalog,reviewClock]);
 const profileAchievements=useMemo(()=>[...achievementsFor(profileMetrics),{...DUEL_WINS_BADGE,current:socialAudience?.duelWinsProgress??null,unlocked:socialAudience?.duelWins===true},{...FISCHER_BADGE,current:socialAudience?.fischerProgress??null,unlocked:socialAudience?.fischer===true}],[profileMetrics,socialAudience?.duelWins,socialAudience?.duelWinsProgress,socialAudience?.fischer,socialAudience?.fischerProgress]);
 const [progressPending,setProgressPending]=useState(false);
 const [syncExit,setSyncExit]=useState(null),[syncExitWaiting,setSyncExitWaiting]=useState(false);
 const allowSignout=useRef(false),progressPendingRef=useRef(false);
 useEffect(()=>{
  if(!data)return;
  let active=true,generation=0;
  const update=value=>{generation++;progressPendingRef.current=value;setProgressPending(value);};
  const check=()=>{const request=++generation;void hasPendingProgress().then(value=>{if(active&&request===generation)update(value);}).catch(()=>{});};
  const unsubscribe=subscribeProgressPending(update);
  check();window.addEventListener('focus',check);
  document.addEventListener('visibilitychange',check);
  return()=>{active=false;unsubscribe();window.removeEventListener('focus',check);document.removeEventListener('visibilitychange',check);};
 },[!!data]);
 useEffect(()=>{
  if(!progressPending)return;
  const warn=e=>{if(!allowSignout.current){e.preventDefault();e.returnValue='';}};
  window.addEventListener('beforeunload',warn);
  return()=>window.removeEventListener('beforeunload',warn);
 },[progressPending]);
 function dismissSyncExit(){setSyncExit(null);setSyncExitWaiting(false);}
 function requestSyncExit(leave){
  if(progressPendingRef.current)setSyncExit(()=>leave);
  else leave();
 }
 function waitForProgress(){
  if(!navigator.onLine||syncExitWaiting)return;
  setSyncExitWaiting(true);
  void syncNow().finally(()=>setSyncExitWaiting(false));
 }
 function finishSignout(event){
  if(progressPendingRef.current&&!allowSignout.current){
   event.preventDefault();
   const link=event.currentTarget;
   setSyncExit(()=>()=>{allowSignout.current=true;try{link.click();}finally{setTimeout(()=>{allowSignout.current=false;},1500);}});
   return;
  }
  setCollabOwner('');setLeavingSession(true);
 }
 const [noticeSyncReady,setNoticeSyncReady]=useState(false);
 const noticeKey=profileId.current?'pathomaster:achievement-notices:'+profileId.current:'';
 const [localNotices,setLocalNotices]=useState(null);
 const noticeProgress=localNotices?.key===noticeKey?localNotices.value:null;
 const noticesLoaded=localNotices?.key===noticeKey;
 function readAchievementNotices(key){
  try{return mergeAchievementNotices(JSON.parse(window.localStorage.getItem(key)));}catch{return null;}
 }
 useEffect(()=>{
  if(!noticeKey)return;
  const load=()=>setLocalNotices({key:noticeKey,value:readAchievementNotices(noticeKey)});
  const update=e=>{if(e.key===noticeKey)load();};
  load();window.addEventListener('storage',update);
  return()=>window.removeEventListener('storage',update);
 },[noticeKey]);
 function keepAchievementNotices(edit){
  if(!noticeKey||!noticesLoaded)return;
  const previous=mergeAchievementNotices(noticeProgress,readAchievementNotices(noticeKey));
  const next=edit(previous);
  if(!next||JSON.stringify(next)===JSON.stringify(previous))return;
  try{window.localStorage.setItem(noticeKey,JSON.stringify(next));}catch{}
  setLocalNotices({key:noticeKey,value:next});
 }
 const trackFor=id=>achievementNoticeTrack(id,DUEL_WINS_BADGE.id,FISCHER_BADGE.id);
 const newAwards=unreadAchievements(noticeProgress,profileAchievements,trackFor);
 const newAwardCount=newAwards.length;
 const noticesLabel=newAwardCount?(', '+newAwardCount+(newAwardCount===1?' logro nuevo':' logros nuevos')):'';
 useEffect(()=>{
  if(!online||!data||socialAudience)return;
  if(!Object.hasOwn(profileViews,page)&&page!=='friends'&&page!=='duels')void fetchAudience(true).catch(()=>{});
 },[online,!!data]);
 useEffect(()=>{
  if(!data||!noticesLoaded||online&&!noticeSyncReady)return;
  const ready=['study',...(surgeryCatalog?['surgery']:[]),...['duelWins','fischer'].filter(track=>Number.isInteger(socialAudience?.[track+'Progress']))];
  keepAchievementNotices(current=>baselineAchievementNotices(current,profileAchievements,ready,trackFor));
 },[!!data,noticesLoaded,noticeProgress,profileAchievements,surgeryCatalog,noticeSyncReady,online]);
 const rewardDates=useMemo(()=>Object.hasOwn(profileViews,page)?rewardMilestoneDates(data):null,[page,data?.attempts,data?.rapidRuns]);
 const legacyData=useMemo(()=>data?withQuestionScope(data,q=>!isCrimed(q)):null,[data]);
 const marked=useMemo(()=>markedQuestions(data),[data?.questions,data?.settings?.studyFlags,data?.settings?.studyFlagSnapshots]);
 const legacyErrors=useMemo(()=>getErrorBank(legacyData||{}),[legacyData,reviewClock]);
 const crimedErrors=useMemo(()=>getErrorBank({questions:data?.questions.filter(isCrimed),attempts:data?.attempts,settings:data?.settings}),[data,reviewClock]);
 const [gardenRetention,setGardenRetention]=useState({});
 useEffect(()=>{
  if(page!=='stats'||!data){setGardenRetention({});return;}
  let active=true;const refresh=()=>{
   const now=new Date();estimateRetrievability(data.cards,data.settings.retention,now).then(values=>{if(active)setGardenRetention(values);}).catch(()=>{if(active)setGardenRetention({});});
  };
  refresh();window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
  return()=>{active=false;window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[page,data?.cards,data?.settings?.retention]);
 const gardenRows=useMemo(()=>['stats','home','profile'].includes(page)&&data?buildProgressGarden(data,{now:new Date(),retentionEstimates:gardenRetention,errorBanks:[legacyErrors,crimedErrors],targetRetention:data.settings.retention}):[],[page,data,legacyErrors,crimedErrors,gardenRetention]);
 const gardenReviews=useMemo(()=>page==='stats'&&gardenRows.length?gardenEnamReviews(data,gardenRows):new Map(),[page,data,gardenRows]);
 const recommendation=useMemo(()=>studyRecommendation(legacyData,legacyErrors.due.length,crimedErrors.due.length),[legacyData,legacyErrors,crimedErrors]);
 const errorBank=page==='crimed-errors'||(page==='study'&&session?.scopeBank==='crimed')?crimedErrors:legacyErrors;
 const [errorTab,setErrorTab]=useState('pending');
 const confusionBank=page==='crimed-errors'||config?.confusion?.bank==='crimed'?'crimed':'legacy';
 const confusions=useMemo(()=>{
  if(!data||!['errors','crimed-errors'].includes(page))return [];
  return recurringConfusions(confusionBank==='crimed'?withQuestionScope(data,isCrimed):legacyData);
 },[data,legacyData,page,confusionBank]);
 useEffect(()=>{
  const refresh=()=>setReviewClock(count=>count+1);
  const id=setInterval(refresh,30000);
  window.addEventListener('focus',refresh);document.addEventListener('visibilitychange',refresh);
  return()=>{clearInterval(id);window.removeEventListener('focus',refresh);document.removeEventListener('visibilitychange',refresh);};
 },[]);const timer=useRef(),isOwner=useRef(false);async function syncNow(force=false,afterGardenSave=false){
  if(!navigator.onLine){setSyncStatus('Sin conexión · guardado local');return;}
  // The shared catalog must be available even while a private backup is stalled.
  const catalog=refreshEnam(force===true).then(()=>true,()=>false);
  setSyncStatus('Sincronizando…');
  try{
   let result=await synchronize({force:force===true,afterGardenSave});
   const show=()=>setData(current=>!current||result.data.revision>=current.revision?result.data:current);
   show();setNoticeSyncReady(true);
   if(!result.libraryError&&isOwner.current&&!result.data.settings.crimedBankDisabled&&!hasCrimedBank(result.data)){    try{
     const installed=await withOwnerCrimed(result.data);setCrimedFailed(false);
     if(hasCrimedBank(installed)){setData(current=>!current||installed.revision>=current.revision?installed:current);result=await synchronize();show();}
    }catch{setCrimedFailed(true);}
   }
   if(!result.progressError||!result.libraryError)void refreshSharedStudy(result.data);
   // The private snapshot may have filled a missing catalog while its
   // independent download was in flight. Recheck before reporting failure.
   const catalogReady=await catalog||(!result.libraryError&&await refreshEnam().then(()=>true,()=>false));
   if([result.progressError,result.libraryError].some(e=>e?.message?.includes('El servidor se quedó sin espacio')))setSyncStatus('Servidor sin espacio · guardado local');
   else if(!catalogReady)setSyncStatus('ENAM incompleto · se reintentará automáticamente');
   else if(result.libraryError&&result.progressError)setSyncStatus('Guardado local · se reintentará automáticamente');
   else if(result.libraryError)setSyncStatus(result.libraryError.status===413?'Progreso sincronizado · biblioteca pendiente por tamaño':'Progreso sincronizado · biblioteca pendiente');
   else if(result.progressError)setSyncStatus('Biblioteca sincronizada · progreso pendiente');
   else setSyncStatus('Sincronizado con tu cuenta');
  }catch(e){setNoticeSyncReady(true);setSyncStatus('Guardado local · se reintentará automáticamente');}
 }
 function notify(msg){setToast(msg);clearTimeout(timer.current);timer.current=setTimeout(()=>setToast(''),9000);}
 async function commit(next,activeSession,options){
  let candidate=next;
  if(activeSession&&isLibraryLearningSession(activeSession)){
   const current=next.settings?.libraryStudySession;
   const revision=(current?.id===activeSession.learning.sessionId?current.revision:0)+1;
   candidate={...next,settings:{...next.settings,libraryStudySession:librarySessionSnapshot(activeSession,revision,new Date().toISOString())}};
  }
  const s=await saveState(candidate,options);setData(old=>!old||s.revision>=old.revision?s:old);void syncNow(false,isGardenStudy(activeSession)||options?.gardenProgress===true);return s;
 }
 async function commitGardenChange(edit,activeSession,options){
  for(let retry=0;retry<4;retry++){
   const latest=await loadState();
   if(!latest)throw Error('No se pudo abrir el progreso local.');
   try{return await commit(await edit(latest),activeSession,{...options,gardenProgress:true});}
   catch(e){if(retry===3||!e.message.includes('otra pestaña'))throw e;}
  }
 }
 async function persistLibrarySession(activeSession){
  if(!isLibraryLearningSession(activeSession)||!data)return;
  const current=await loadState();if(current)await commit(current,activeSession);
 }
 useEffect(()=>{(async()=>{const identity=await fetch('/api/me',{cache:'no-store'});if(identity.status===401){setCollabOwner('');throw new Error('Inicia sesión con ChatGPT para abrir tu perfil.');}if(!identity.ok)throw new Error('No se pudo conectar con el servidor. Vuelve a intentarlo.');const {uid,owner,alias,studyNotes}=await identity.json();if(studyNotes===false){switchOffFeature('notes');switchOffFeature('library');}setAccountAlias(typeof alias==='string'?alias:'');if(!uid)throw new Error('Identidad no disponible.');setCollabOwner(uid);isOwner.current=owner;profileId.current=uid;selectProfile(uid,owner);let d=await loadState();if(!d){const r=await fetch('/pilot.json');if(!r.ok)throw new Error('No se pudo cargar el material piloto.');d=await saveState({...freshState(await r.json()),...(!owner?{baseline:null}:{})});}if(d.schemaVersion!==1)throw new Error('Versión de datos incompatible. No se modificó el progreso.');setData(d);const draft=await loadDraft(),resumed=restoreLibrarySession(draft,d.settings?.libraryStudySession);if(resumed){const remote=d.settings?.libraryStudySession;if(resumed!==draft)await saveDraft({...resumed,_persistedAt:remote?.updatedAt,_syncRevision:remote?.revision||0});setSession(resumed);}else setSession(isLibraryLearningSession(draft)?null:draft?.mode==='rapid'?(d.rapidRuns||[]).some(r=>r.id===draft.runId)?null:pauseRapid(draft,draft.lastObservedAt??draft.runningSince??Date.now()):draft);void syncNow().then(async()=>{if(routeRef.current.page==='study')return;const latest=await loadState(),local=await loadDraft(),snapshot=latest?.settings?.libraryStudySession;if(!latest)return;const synced=restoreLibrarySession(local,snapshot);setSession(current=>{if(snapshot?.closed&&current?.learning?.sessionId===snapshot.id&&snapshot.revision>(current?._syncRevision||0))return null;return synced||current||null;});if(synced)await saveDraft({...synced,_persistedAt:snapshot.updatedAt,_syncRevision:snapshot.revision||0});else if(isLibraryLearningSession(local))await saveDraft(null);});})().catch(e=>setFatal(e.message));const on=()=>setOnline(navigator.onLine);window.addEventListener('online',on);window.addEventListener('offline',on);return()=>{window.removeEventListener('online',on);window.removeEventListener('offline',on);clearTimeout(timer.current);};},[]);
 useEffect(()=>{if(!data)return;if(!session)closingStudy.current=false;
  const persist=()=>!closingStudy.current&&saveDraft(session?.mode==='rapid'?{...session,lastObservedAt:Date.now()}:isLibraryLearningSession(session)?{...session,_persistedAt:new Date().toISOString(),_syncRevision:data.settings?.libraryStudySession?.id===session.learning.sessionId?data.settings.libraryStudySession.revision||0:0}:session).catch(e=>notify('No se pudo guardar el borrador: '+e.message));
  const t=setTimeout(persist,session?.mode==='rapid'?0:300);
  const checkpoint=session?.mode==='rapid'&&session.runningSince!=null?setInterval(persist,5000):null;
  return()=>{clearTimeout(t);if(checkpoint)clearInterval(checkpoint);};
 },[session]);
 useEffect(()=>{
  const suspend=()=>{if(document.visibilityState==='hidden')setSession(s=>pauseRapid(s));};
  document.addEventListener('visibilitychange',suspend);
  return()=>document.removeEventListener('visibilitychange',suspend);
 },[]);
 useEffect(()=>{
  if(!data)return;
  let pending;
  const retry=()=>{if(!navigator.onLine||document.visibilityState!=='visible')return;clearTimeout(pending);pending=setTimeout(()=>void syncNow(),180);};
  const reconnect=()=>{clearTimeout(pending);void syncNow();};
  const offline=()=>setSyncStatus('Sin conexión · guardado local');
  const id=setInterval(retry,30000);
  window.addEventListener('online',reconnect);window.addEventListener('offline',offline);
  window.addEventListener('focus',retry);window.addEventListener('pageshow',retry);
  document.addEventListener('visibilitychange',retry);
  return()=>{clearInterval(id);clearTimeout(pending);window.removeEventListener('online',reconnect);window.removeEventListener('offline',offline);window.removeEventListener('focus',retry);window.removeEventListener('pageshow',retry);document.removeEventListener('visibilitychange',retry);};
 },[!!data]);
 function applyRoute(next,previous){
  if(previous.page==='study'&&next.page!=='study')setSession(s=>pauseRapid(s));
  routeRef.current=next;focusView.current=true;setRoute(next);setConfig(null);setMobile(false);
 }
 function go(p,id='',replace=false){
  const previous=routeRef.current,next=nextRoute(previous,p,id,replace);
  if(next===previous){setMobile(false);setConfig(null);return;}
  writeRoute(window,next,replace);applyRoute(next,previous);
 }
 function back(){
  const current=routeRef.current;
  if(current.depth>0)window.history.back();
  else if(current.page!=='home')go(current.page!=='profile'&&Object.hasOwn(profileViews,current.page)?'profile':'home','',true);
 }
 function changeDuelRoom(id){
  const current=routeRef.current;
  if(!id&&current.depth>0&&current.prevPage==='duels'&&!current.prevId){back();return;}
  go('duels',id,!id);
 }
 useEffect(()=>{
  if(!tokenFromHash(window.location.hash))writeRoute(window,routeRef.current,true);
  const change=()=>{const token=tokenFromHash(window.location.hash);setLibraryToken(token);if(token)return;const previous=routeRef.current,next=routeFor(window.location.hash,window.history.state);
   if(next.page===previous.page&&next.id===previous.id&&next.depth===previous.depth)return;
   if(next.page==='study'&&previous.page!=='study')setSession(s=>resumeRapid(s));
   applyRoute(next,previous);
  };
  window.addEventListener('popstate',change);window.addEventListener('hashchange',change);
  return()=>{window.removeEventListener('popstate',change);window.removeEventListener('hashchange',change);};
 },[]);
 useEffect(()=>{
  const title=page==='sharing'?'Compartir biblioteca':page==='profile'?'Mi perfil':page==='duels'?'Duelos':page==='study'?'Sesión de estudio':page==='crimed-errors'?'Errores de CRIMED':extraPageTitles[page]||nav.find(n=>n[0]===page)?.[1];
  document.title=title?title+' · PathoMaster':'PathoMaster';
  if(focusView.current&&main.current){
   focusView.current=false;window.scrollTo(0,0);main.current.focus({preventScroll:true});
  }
 },[route,!!data]);
 function resume(){setStudyPausedForDuel(false);setSession(s=>resumeRapid(s));go('study');}
 function configure(mode='written',chapter='all',repeatAnswered=false,origin){setConfig({mode,chapter,repeatAnswered,...(origin?{origin}:{}),limit:chapter===CRIMED_CASES?6:chapter===CRIMED_VISUAL?10:data.settings.sessionSize,lockedCrimed:isCrimedScope(chapter)});}
 function openSimulation(){setConfig({special:'simulation',limit:20});}
 function openRevenge(){setConfig({special:'revenge',bank:data.questions.some(isEnam)||!data.questions.some(isCrimed)?'enam':'crimed',limit:data.settings.sessionSize});}
 function openInterleaved(){setConfig({special:'interleaved',limit:data.settings.sessionSize});}
 function reviewWeakest(result){setConfig({special:'weak-review',focus:result});}
 function openRecommendation(){
  if(recommendation.kind==='due')return startErrorReview({kind:'due',bank:recommendation.bank});
  if(recommendation.kind==='explore')return go('ward-round');
  if(recommendation.kind==='weak')return setConfig({special:'mini-simulation',chapter:recommendation.chapter,limit:recommendation.limit});
  configure();
 }
 function startSpecial(){
  if(config.special==='simulation'||config.special==='mini-simulation'){
   const mixed=config.special==='simulation',scope=mixed?ENAM_SIMULATION:config.chapter;
   const previousKey='pathomaster:last-first:'+profileId.current+':'+scope;let previousFirst=null;
   try{previousFirst=localStorage.getItem(previousKey);}catch{}
   const queue=buildEnamSimulation(mixed?data:singleEnamChapter(data,scope),{limit:config.limit,previousFirst});
   if(!queue.length){notify('No quedan preguntas nuevas en esta selección del ENAM.');return;}
   try{localStorage.setItem(previousKey,queue[0]);}catch{}
   const label=mixed?'Simulacro ENAM':('Miniensayo ENAM · '+(data.questions.find(q=>q.id===queue[0])?.chapterTitle||'Especialidad'));
   setSession({...newRapidSession(queue,scope,label),...(mixed?{showClinicalTitle:false}:{})});
  }else if(config.special==='interleaved'){
   const queue=buildInterleavedQueue(data,{limit:config.limit});
   if(!queue.length){notify('Empieza al menos dos capítulos para mezclar sus preguntas.');return;}
   setSession(examSession(queue,{interleaved:true}));
  }else if(config.special==='revenge'){
   const queue=clinicalRevenge(data,{limit:config.limit,bank:config.bank}).map(x=>x.questionId);
   if(!queue.length){notify('Todavía no hay un caso nuevo vinculado a tus desaciertos en este banco.');return;}
   setSession(examSession(queue,{clinicalRevenge:true,scopeBank:config.bank==='crimed'?'crimed':undefined}));
  }else{
   const queue=weakReviewQueue;
   if(!queue.length){notify('No quedan preguntas de este resultado disponibles para repasar.');return;}
   setSession(examSession(queue,{errorReview:'simulation',backToResult:rapidResultId}));
  }
  setConfig(null);go('study');
 }
 useEffect(()=>{
  if(page!=='stats'||!data||!online)return;
  const controller=new AbortController(),{signal}=controller,profile=profileId.current;
  async function persist(rewards){
   if(!rewards.length||signal.aborted||profile!==profileId.current)return;
   for(let retry=0;retry<3;retry++){
    const latest=await loadState();
    if(!latest||signal.aborted||profile!==profileId.current)return;
    const next=addGardenDuelRewards(latest,rewards);
    if(next===latest)return;
    try{
     const saved=await saveState(next,{preserveSettingsClock:true});
     if(profile===profileId.current){
      setData(current=>!current||saved.revision>=current.revision?saved:current);
      void syncNow();
     }
     return;
    }catch(e){if(!/Los datos cambiaron en otra pestaña/.test(e.message))throw e;}
   }
  }
  async function read(mode,onPage){
   let after=null;
   do{
    const query=new URLSearchParams({mode});
    if(after){query.set('beforeId',after.id);query.set('beforeAt',String(after.at));}
    const response=await fetch('/api/garden-rewards?'+query,{signal,cache:'no-store'});
    if(!response.ok)return;
    const result=await response.json();
    if(!Array.isArray(result.rewards)||signal.aborted)return;
    await onPage(result.rewards);
    if(result.next?.id&&result.next.id===after?.id&&result.next.at===after?.at)return;
    after=result.next;
   }while(after&&!signal.aborted);
  }
  let saves=Promise.resolve();
  const onPage=rewards=>(saves=saves.catch(()=>{}).then(()=>persist(rewards)));
  void Promise.allSettled(['solo','group'].map(mode=>read(mode,onPage)));
  return()=>controller.abort();
 },[page,online,!!data]);
 async function updateGarden(action){
  if(gardenBusy.current)return false;
  gardenBusy.current=true;
  try{
   for(let retry=0;retry<3;retry++){
    const latest=await loadState();
    if(!latest)throw Error('No se pudo abrir tu jardín.');
    const keys=new Set(gardenRows.map(row=>row.key));
    const next=editGardenNursery(latest,action,keys);
    if(next===latest)return true;
    try{
     const saved=await saveState(next,{preserveSettingsClock:true});
     setData(current=>!current||saved.revision>=current.revision?saved:current);
     void syncNow();
     if(action.kind==='buy'||action.kind==='claim-plant')notify('Planta añadida a tu colección.');
     if(action.kind==='buy-scene')notify('Fondo desbloqueado. Ya puedes equiparlo.');
     if(action.kind==='equip-scene')notify('Fondo equipado en tu jardín.');
     return true;
    }catch(e){if(!/Los datos cambiaron en otra pestaña/.test(e.message))throw e;}
   }
   notify('El jardín se actualizó en otro dispositivo. Vuelve a intentarlo.');
  }catch(e){notify(e.message||'No se pudo guardar el cambio.');}
  finally{gardenBusy.current=false;}
  return false;
 }
 function startConfusion(id,confirmed=false){
  const topic=confusions.find(item=>item.id===id);
  if(!topic?.queue.length){setConfig(null);notify('No quedan preguntas nuevas para este reto.');return;}
  if(session&&!confirmed){setConfig({confusion:{id,label:topic.label,count:topic.queue.length,bank:confusionBank}});return;}
  setSession(examSession(topic.queue,{confusionDrill:topic.label,scopeBank:confusionBank==='crimed'?'crimed':undefined}));
  go('study');
 }
 async function saveStudyFlag(id,active,question=null){
  try{
   for(let i=0;i<3;i++){
    const current=await loadState();
    if(!current)throw Error('No se pudo abrir tu progreso.');
    const next=setStudyFlag(current,id,active,Date.now(),question);
    if(next===current)return;
    try{
     const saved=await saveState(next,{preserveSettingsClock:true});
     setData(latest=>!latest||saved.revision>=latest.revision?saved:latest);
     void syncNow();return;
    }catch(e){if(i===2||!e.message.includes('otra pestaña'))throw e;}
   }
  }catch(e){notify(e.message||'No se pudo guardar la marca.');}
 }
 async function saveDuelMistakes(rows,uid=profileId.current){
  if(!Object.keys(rows).length||!uid||profileId.current!==uid)return;
  try{
   for(let i=0;i<3;i++){
    const current=await loadState();
    if(!current||profileId.current!==uid)return;
    const next=updateDuelMistakes(current,rows);
    if(next===current)return;
    try{
     const saved=await saveState(next,{preserveSettingsClock:true});
     if(profileId.current===uid){setData(latest=>!latest||saved.revision>=latest.revision?saved:latest);void syncNow();}
     return;
    }catch(e){if(i===2||!e.message.includes('otra pestaña'))throw e;}
   }
  }catch(e){notify('No se guardaron los desaciertos del duelo. Puedes volver a abrir el resultado.');}
 }
 function collectDuelMistakes(result,uid,group){
  if(result?.state==='finished'&&uid===profileId.current&&navigator.onLine)void fetchAudience(true).catch(()=>{});
  return saveDuelMistakes(duelMistakes(result,uid,group),uid);
 }
 function startMarked(id,confirmed=false){
  const queue=markedQueue(data,{id});
  if(!queue.length){setConfig(null);notify('No hay preguntas marcadas para repasar.');return;}
  if(session&&!confirmed){setConfig({markedReview:{id,count:queue.length}});return;}
  setSession(examSession(queue,{markedReview:true}));
  go('study');
 }
 function start(){
  if(config.markedReview){startMarked(config.markedReview.id,true);return;}
  if(config.confusion){startConfusion(config.confusion.id,true);return;}
  if(config.special){startSpecial();return;}
  if(config.retry){startRetry(config.retry,true);return;}
  if(config.errorReview){startErrorReview(config.errorReview,true);return;}
  const previousKey='pathomaster:last-first:'+profileId.current+':'+config.mode+':'+config.chapter+(config.repeatAnswered?':repeat':'');let previousFirst=null;
  try{previousFirst=localStorage.getItem(previousKey);}catch{}
  const queue=(config.repeatAnswered?buildRepeatQueue:buildNewQueue)(data,{...config,previousFirst});
  if(!queue.length){notify(config.repeatAnswered?'Todavía no hay preguntas respondidas en esta selección.':'No quedan preguntas nuevas en esta selección. Elige otra o abre tu banco de errores.');return;}
  try{localStorage.setItem(previousKey,queue[0]);}catch{}
  if(config.mode==='rapid'){
   const title=crimedScopeLabel(data,config.chapter)||(config.chapter==='all'?'ENAM y otros libros':config.chapter==='enam:all'?'ENAM · todas las categorías':categoriesIn(data).find(g=>g.key===config.chapter)?.title||groups(data).find(g=>g.key===config.chapter)?.title||'Selección de preguntas');
   setSession({...newRapidSession(queue,config.chapter,config.repeatAnswered?title+' · Repetición':title),repeatAnswered:config.repeatAnswered,scopeBank:isCrimedScope(config.chapter)?'crimed':undefined});
  }else{
   const fromLibrary=config.origin==='library'&&config.mode!=='rapid',attemptId=crypto.randomUUID();
   const next={queue,index:0,mode:config.mode,repeatAnswered:config.repeatAnswered,scopeBank:isCrimedScope(config.chapter)?'crimed':undefined,...(fromLibrary?{fromLibrary:true,learning:createLibraryLearningState(crypto.randomUUID())}:{}),stage:config.mode==='exam'?'options':'write',answerText:'',reasoning:'',confidence:null,selected:null,written:null,attemptId,seconds:0};
   setSession(next);if(fromLibrary)void persistLibrarySession(next).catch(e=>notify('La sesión se conserva en este dispositivo, pero no pudo sincronizarse: '+e.message));
  }
  setConfig(null);go('study');
 }
 async function startGardenReview(row,requestedSize,confirmed=false){
  if(startingGardenReview.current)return;
  const size=gardenEnamLimit(requestedSize);
  const review=gardenReviews.get(row.key)||gardenEnamReviews(data,[row]).get(row.key);
  const {count}=gardenEnamRoundInfo(review,size);
  if(!count){notify('No hay preguntas del ENAM disponibles para este refuerzo.');return;}
  if(session&&!confirmed){setConfig({gardenReview:row,gardenReviewSize:size,count});return;}
  const recentKey='pathomaster:garden-enam:'+JSON.stringify([profileId.current,row.key]);
  let previous=[];
  try{const stored=JSON.parse(localStorage.getItem(recentKey)||'[]');if(Array.isArray(stored))previous=stored.slice(0,GARDEN_ENAM_LONG_ROUND);}catch{}
  startingGardenReview.current=true;
  try{
   const current=await loadState();
   if(!current)throw Error('No se pudo abrir el progreso.');
   const actual=gardenEnamReviews(current,[row]).get(row.key);
   const queue=gardenEnamQueue(actual,{previous,limit:size});
   if(!queue.length){setConfig(null);notify('Ya no quedan preguntas en esta selección.');return;}
   const learning=createLibraryLearningState(crypto.randomUUID());
   const gardenOptionOrders=gardenReviewOptionOrders(actual,queue,current.attempts,learning.sessionId);
   const next=examSession(queue,{fromLibrary:true,gardenStudy:true,gardenReview:{key:row.key,bank:row.bank,title:row.title,size},gardenFreshIds:actual.fresh.filter(q=>queue.includes(q.id)).map(q=>q.id),gardenOptionOrders,learning});
   // The new synced snapshot replaces the draft; saved answers are left intact.
   await commit(current,next,{clearDraft:true});
   try{localStorage.setItem(recentKey,JSON.stringify(queue));}catch{}
   setSession(next);go('study');
  }catch(e){notify('No se pudo iniciar el refuerzo. Tu sesión anterior se conserva. '+e.message);}
  finally{startingGardenReview.current=false;}
 }
 function startRetry(run,confirmed=false){
  const next=newRapidRetry(run,data.questions);
  if(!next){setConfig(null);notify('No quedan preguntas disponibles para esta repetición.');return;}
  if(session&&!confirmed){setConfig({retry:run,count:next.queue.length});return;}
  setSession({...next,scopeBank:isCrimedScope(run.scope)?'crimed':undefined});setConfig(null);go('study');
 }
 async function saveAtelierPracticeMiss(id){
  const at=Date.now(),uid=profileId.current;
  for(let retry=0;retry<3;retry++){
   const latest=await loadState();
   if(!latest||!uid||profileId.current!==uid)throw Error('No se pudo abrir el Taller de esta cuenta.');
   const next=addAtelierPracticeMiss(latest,id,at);
   if(next===latest)return;
   try{
    const saved=await saveState(next,{preserveSettingsClock:true});
    if(profileId.current===uid){setData(current=>!current||saved.revision>=current.revision?saved:current);void syncNow();}
    return;
   }catch(e){if(retry===2||!e.message.includes('otra pestaña'))throw e;}
  }
 }
 function startAtelierSession(specialty){
  const progress=atelierProgress(data),spec=progress.specialties.find(s=>s.id===specialty);
  const queue=atelierQueue(progress.bank,specialty,{limit:data.settings.sessionSize,reinforcementIds:spec?.reinforcementIds||[]});
  if(!queue.length){notify('No hay refuerzos disponibles para esta obra.');return;}
  if(session&&!window.confirm('¿Reemplazar la sesión pausada? Tus respuestas guardadas se conservan.'))return;
  setSession(examSession(queue,{errorReview:'due',atelier:specialty}));
  go('study');
 }
 function startErrorReview(plan,confirmed=false){
  const isCrimedReview=plan.bank==='crimed';
  const queue=errorBankQueue(isCrimedReview?crimedErrors:legacyErrors,{...plan,limit:data.settings.sessionSize});
  if(!queue.length){setConfig(null);notify('No hay preguntas pendientes en esta ronda.');return;}
  if(session&&!confirmed){setConfig({errorReview:plan,count:queue.length});return;}
  setSession({queue,index:0,mode:'exam',errorReview:plan.kind,errorBankReview:true,errorCoinRound:crypto.randomUUID(),scopeBank:isCrimedReview?'crimed':undefined,stage:'options',answerText:'',reasoning:'',confidence:null,selected:null,written:null,attemptId:crypto.randomUUID(),seconds:0});
  setConfig(null);go('study');
 }
 function showRapidResult(id){
  if(!id&&routeRef.current.page==='rapid-results'&&routeRef.current.id){
   const activeRun=data.rapidRuns?.find(run=>run.id===routeRef.current.id);
   if(activeRun?.scope===ENAM_SIMULATION){go('simulation-hub');return;}
  }
  go('rapid-results',id||'');
 }
 function saveRapidResult(id){setSession(null);showRapidResult(id);}
 async function leaveRapid(runId){
  const persisted=await loadState();
  if(!persisted?.rapidRuns?.some(run=>run.id===runId))throw Error('No he podido verificar el guardado del repaso. Inténtalo de nuevo.');
  if(routeRef.current.page!=='rapid-results'||routeRef.current.id!==runId)return;
  void syncNow();go('rapid-complete',runId,true);
 }
 function finishRapidExit(){if(routeRef.current.page==='rapid-complete')go('home','',true);}
 async function saveErrorReason(attemptId,reason){
  for(let retry=0;retry<3;retry++){
   const current=await loadState();
   if(!current)throw Error('No se pudo abrir el progreso.');
   const next=setErrorReason(current,attemptId,reason);
   if(next===current)return;
   try{
    const saved=await saveState(next);
    setData(latest=>!latest||saved.revision>=latest.revision?saved:latest);
    void syncNow();return;
   }catch(e){
    if(retry===2||!e.message.includes('otra pestaña'))throw e;
   }
  }
 }
 function configureAnotherRapid(scope){if(scope===ENAM_SIMULATION)openSimulation();else configure('rapid',scope);}
 function continueRapid(scope){
  if(routeRef.current.page!=='rapid-complete')return;
  go('rapid-results','',true);
  configureAnotherRapid(scope);
 }

 function readAchievement(id){
  if(profileAchievements.some(a=>a.id===id&&a.unlocked))keepAchievementNotices(old=>mergeAchievementNotices(old,{read:[id]}));
 }

 async function updateNameplate(kind,id){
  const identity=profileId.current;
  let current=await loadState();
  if(!current||!identity||identity!==profileId.current)throw Error('No se pudo abrir tu colección.');
  const at=Date.now(),wallet=gardenWallet(current);
  changeNameplate(current,wallet,kind,id,at);
  if(kind==='equip'){
   if(!navigator.onLine)throw Error('Conéctate para actualizar la insignia que ven tus amigos.');
   for(let tries=0;tries<2;tries++){
    const access=await fetchAudience(false);
    if(identity!==profileId.current)throw Error('Cambió la cuenta.');
    try{receiveAudience(await socialProfileRequest({action:'nameplate',id,version:access.version}));break;}
    catch(e){if(tries||e.status!==409)throw e;}
   }
  }
  for(let tries=0;tries<3;tries++){
   current=await loadState();
   if(!current||identity!==profileId.current)throw Error('Cambió la cuenta.');
   const next=changeNameplate(current,gardenWallet(current),kind,id,at);
   try{if(next!==current)await commit(next);return;}
   catch(e){if(tries===2||!e.message.includes('otra pestaña'))throw e;}
  }
 }
 async function savePrivateProfile(value,{rewardKind}={}){
  let current=await loadState();
  if(!current)throw new Error('No se pudo abrir el perfil local.');
  let target=privateProfile({...value,rewards:eligibleRewards(value?.rewards,profileAchievements.filter(a=>a.unlocked).map(a=>a.id))});
  if(!target.showProfile)target={...target,showProgress:false,showAchievements:false};
  let access=audienceRef.current;

  if(rewardKind!=='library'&&navigator.onLine&&!access){try{access=await fetchAudience();}catch{}}
  const previous=privateProfile(current.settings.privateProfile);
  const published=rewardKind!=='library'&&(target.showProfile||access?.showProfile||(!access&&previous.showProfile));
  if(published){
   if(!navigator.onLine||!access)throw Error('Conéctate para confirmar qué pueden ver tus amigos.');
   try{
    const updated=await socialProfileRequest({action:'profile',version:access.version,profile:target,metrics:target.showProgress||target.showAchievements?studyMetrics(current,Date.now(),surgeryCatalogRef.current):undefined});
    receiveAudience(updated);lastSharedMetrics.current='';
   }catch(e){if(e.status===409)await fetchAudience().catch(()=>{});throw e;}
  }
  for(let tries=0;tries<3;tries++){
   try{
    current=await loadState();
    let profileToSave=target;
    if(rewardKind){
     // A reward shortcut must not commit unsaved profile text or privacy settings.
     const latest=privateProfile(current.settings.privateProfile);
     const rewards={...latest.rewards};
     if(target.rewards?.[rewardKind])rewards[rewardKind]=target.rewards[rewardKind];else delete rewards[rewardKind];
     profileToSave=privateProfile({...latest,rewards});
    }
    await commit({...current,settings:{...current.settings,privateProfile:profileToSave}});
    return;
   }catch(e){if(tries===2||!e.message.includes('otra pestaña'))throw e;}
  }
 }
 async function saveLibraryAppearance(theme,presentation){
  for(let tries=0;tries<3;tries++){
   try{
    const current=await loadState();
    if(!current)throw Error('No se pudo abrir la biblioteca.');
    const earned=new Set(achievementsFor(studyMetrics(current,Date.now(),surgeryCatalogRef.current)).filter(a=>a.unlocked).map(a=>a.id));
    if(eligibleRewards(current.settings.privateProfile?.rewards,earned).library!==theme)throw Error('Activa este estilo en Mi perfil antes de personalizarlo.');
    const settings={...current.settings,libraryPresentation:{...current.settings.libraryPresentation,[theme]:presentation}};
    await commit({...current,settings});
    return;
   }catch(e){if(tries===2||!e.message.includes('otra pestaña'))throw e;}
  }
 }
 async function revokeLegacySummary(){
  try{
   const access=await fetchAudience();
   if(access?.legacy)receiveAudience(await socialProfileRequest({action:'profile',version:access.version,profile:{showProfile:false}}));
   notify('El resumen anterior ya no es visible para tus amigos.');
  }catch(e){notify(e.message);}
 }
 async function prepareSignout(){
  if(!session)return;
  const paused=session.mode==='rapid'?pauseRapid(session):session;
  await saveDraft(paused?.mode==='rapid'?{...paused,lastObservedAt:Date.now()}:paused);
  setSession(paused);
 }
 useEffect(()=>{
  const restore=e=>{if(e.persisted)window.location.reload();};
  window.addEventListener('pageshow',restore);
  return()=>window.removeEventListener('pageshow',restore);
 },[]);
 function closeLibraryInvite(open=false){
  setLibraryToken('');
  const previous=routeRef.current;
  if(open&&previous.page!=='library')go('library','',true);
  else writeRoute(window,previous,true);
 }
 async function acceptLibraryInvite(){
  const payload=await readSharedLibrary(libraryToken);
  const current=await loadState();
  if(!current)throw Error('No se pudo abrir tu biblioteca personal.');
  await commit(installSharedLibrary(current,payload));
  closeLibraryInvite(true);
  notify('La biblioteca compartida ya está en tu espacio.');
 }
 const signInHref='/signin-with-chatgpt?return_to='+encodeURIComponent('/'+shareHash(libraryToken));
 const signedOut=fatal.includes('Inicia sesión')&&new URLSearchParams(window.location.search).get('sesion')==='cerrada';
 if(leavingSession)return <div className="boot" role="status"><h1>Cerrando sesión…</h1></div>;
 if(fatal)return <div className="boot"><Brain size={40}/><h1>{signedOut?'Cerraste sesión en PathoMaster':fatal.includes('Inicia sesión')?'Inicia sesión en PathoMaster':'No pudimos abrir tus datos'}</h1><p>{signedOut?'Tu progreso sigue guardado.':fatal}</p>{fatal.includes('Inicia sesión')?<a className="primary" href={signInHref} target="_top">Iniciar sesión con ChatGPT</a>:<><p>Los datos existentes no se borraron.</p><button onClick={()=>location.reload()}>Volver a intentar</button></>}</div>;if(!data)return <div className="boot"><img src="/icon.svg" width="64" alt=""/><h1>PathoMaster</h1><p>Preparando tu espacio de aprendizaje…</p></div>;
 if(libraryToken)return <AcceptSharedLibrary accept={acceptLibraryInvite} cancel={()=>closeLibraryInvite()}/>;
 const canCrimed=!data.settings.crimedBankDisabled&&(isOwner.current||data.questions.some(isCrimed));
 const savedProfile=privateProfile(data.settings.privateProfile);
 const localProfile={...savedProfile,nameplateBadge:nurseryWallet?.nameplateBadge,rewards:eligibleRewards(savedProfile.rewards,profileAchievements.filter(a=>a.unlocked).map(a=>a.id))};
 const profile=socialAudience?{...localProfile,showProfile:socialAudience.showProfile,showProgress:socialAudience.showProgress,showAchievements:socialAudience.showAchievements}:localProfile;
 const profileSharing=socialUnavailable?'No se pudo comprobar la visibilidad para amigos.':socialAudience?.legacy?'Tus amigos aún pueden ver el resumen que compartiste antes.':socialAudience?.showProfile?'Visible solo para tus amigos de PathoMaster.':'Perfil privado hasta que actives compartir con amigos.';
 const enamCategories=categoriesIn({questions:studyableQuestions(data.questions)}),crimedCategories=crimedSpecialties(data);
 const availableNew=config&&!config.gardenReview&&!config.special&&!config.retry&&!config.errorReview&&!config.confusion?unansweredQuestions(data,config.chapter).length:0;
 const availableRepeat=config&&!config.gardenReview&&!config.special&&!config.retry&&!config.errorReview&&!config.confusion?answeredQuestions(data,config.chapter).length:0;
 const pausedChapterTitle=session&&config&&!config.gardenReview&&!config.special&&!config.retry&&!config.errorReview&&!config.confusion&&!config.markedReview&&config.chapter&&config.chapter!=='all'
  ?crimedScopeLabel(data,config.chapter)||categoriesIn(data).find(g=>g.key===config.chapter)?.title||groups(data).find(g=>g.key===config.chapter)?.title||'Selección de preguntas'
  :null;
 const pausedGardenQuestion=config?.gardenReview&&session?data.questions.find(q=>q.id===(session.queue[session.index]||session.queue.at(-1))):null;
 const pausedGardenLabel=config?.gardenReview?(session?.gardenReview?.title||pausedGardenQuestion?.chapterTitle||pausedGardenQuestion?.book):null;
 const pausedChapterCount=pausedChapterTitle?Math.min(config.limit||data.settings.sessionSize,config.repeatAnswered?availableRepeat:availableNew):0;
 const specialTotal=config?.special==='simulation'?enamSimulationCount(data):config?.special==='mini-simulation'?enamSimulationCount(singleEnamChapter(data,config.chapter)):0;
 const interleavedCount=config?.special==='interleaved'?buildInterleavedQueue(data,{limit:config.limit,random:()=>0}).length:0;
 const revengeCount=config?.special==='revenge'?clinicalRevenge(data,{limit:config.limit,bank:config.bank}).length:0;
 const focusIdSet=new Set(config?.special==='weak-review'?config.focus?.missedIds||[]:[]);
 const weakReviewQueue=focusIdSet.size?data.questions.filter(q=>isEnam(q)&&focusIdSet.has(q.id)).map(q=>q.id):[];
 const due=errorBank.due.length;
 const errorCount=errorBank.due.length+errorBank.todayErrors.length;
 const fromCrimed=session?.scopeBank==='crimed'||isCrimed(data.questions.find(q=>q.id===session?.queue?.[session.index]));
 const leaveStudyRoute=()=>{
  if(session?.returnToMyLibrary)return {page:'my-library'};
  if(session?.markedReview)return {page:'marked'};
  if(session?.gardenStudy)return {page:'stats'};
  if(session?.atelier)return {page:'atelier'};
  if(session?.confusionDrill)return {page:fromCrimed?'crimed-errors':'errors',tab:'confusions'};
  if(session?.backToResult)return {page:'rapid-results',id:session.backToResult};
  return {page:session?.clinicalRevenge?'home':session?.errorReview?(fromCrimed?'crimed-errors':'errors'):(fromCrimed?'crimed':'home')};
 };
 const finishStudy=async(attemptIds,method={})=>{
  if(session.errorBankPractice&&method.errorBankPracticeComplete){
   const answers=Object.values(method.errorBankPracticeAnswers||{}),recovered=answers.filter(item=>item.correct).length;
   setStudyCompletion(current=>current?.errorReview?{...current,errorReview:{...current.errorReview,repeatResults:{recovered,pending:answers.length-recovered,total:answers.length}}}:current);
   setSession(null);go('study-complete','',true);return;
  }
  const target=leaveStudyRoute(),mode=session.mode,bank=session.scopeBank;
  const base=method.data||data;
  const ids=[...new Set([...(attemptIds||[]),...Object.values(method.learning?.initial||{}).map(a=>a.attemptId)])].filter(Boolean),starId=studyStarSessionId(ids);
  const learningSummary=method.learning?libraryLearningSummary(method.learning,session.queue):null;
  function settlement(state){
   if(method.gardenEdit)state=method.gardenEdit(state);
   const earned=session.gardenStudy?markGardenReinforcement(state,ids):state;
   let next=starId?addStudyStars(earned,{id:starId,at:Date.now(),ids}):earned;
   if(learningSummary){
    const current=next.settings?.libraryStudySession;
    const closingOwn=!session.gardenStudy||!current||current.id===method.learning.sessionId;
    if(closingOwn){
     const revision=(current?.id===method.learning.sessionId?current.revision:0)+1;
     next={...next,settings:{...next.settings,libraryStudySession:librarySessionSnapshot(session,revision,new Date().toISOString(),true)}};
    }
   }
   return next;
  }
  let latest;
  if(session.gardenStudy){
   closingStudy.current=true;
   try{latest=await commitGardenChange(settlement,null,{clearDraft:true});}
   catch(e){closingStudy.current=false;throw e;}
  }else {
   latest=settlement(base);
   if(latest!==base)commit(latest).catch(e=>notify('No se pudieron guardar el cierre de la sesión o sus recompensas: '+e.message));
  }
  const report=sessionGardenRewards(latest,{attemptIds:ids,surgeryCatalog:surgeryCatalogRef.current});
  const star=starId?gardenStarRewardEntries(latest.settings?.garden?.studyStars,latest.attempts).find(e=>e.id===starId):null;
  const idSet=new Set(ids),scene=usesStudyScene(session)?gardenWallet(latest).scene:null;
  const growth=scene?(latest.attempts||[]).filter(a=>a.correct&&idSet.has(a.id)).length:0;
  let gardenReview=session.gardenStudy?session.gardenReview:null;
  if(session.gardenStudy&&!gardenReview){
   // Sessions paused before this update can resume and still continue the same ENAM chapter.
   const pool=latest.questions.filter(q=>session.queue.includes(q.id));
   if(pool.length&&pool.every(q=>isEnam(q)&&gardenPlotKey(q)===gardenPlotKey(pool[0]))){
    gardenReview={key:gardenPlotKey(pool[0]),bank:'enam',title:pool[0].chapterTitle,size:gardenEnamLimit(session.queue.length)};
   }
  }
  const hasGardenNext=gardenReview&&gardenEnamRoundInfo(gardenEnamReviews(latest,[gardenReview]).get(gardenReview.key),gardenReview.size).count>0;
  const isErrorBankReview=Boolean(session.errorBankReview||(session.errorReview&&!session.atelier&&!session.gardenStudy&&!session.duel&&!session.simulation&&session.errorReview!=='simulation'));
  const errorAttempts=isErrorBankReview?latest.attempts.filter(attempt=>idSet.has(attempt.id)):[];
  const errorRows=isErrorBankReview?session.queue.map(questionId=>errorAttempts.find(attempt=>attempt.questionId===questionId)).filter(Boolean):[];
  const errorBankSummary=isErrorBankReview?{
   correct:errorRows.filter(attempt=>attempt.correct===true).length,
   wrong:errorRows.filter(attempt=>attempt.correct===false).length,
   highConfidenceErrors:errorRows.filter(attempt=>attempt.correct===false&&(attempt.retrospectiveConfidence==='verySure'||attempt.confidence>=80)).length,
   wrongIds:session.queue.filter(questionId=>errorRows.some(attempt=>attempt.questionId===questionId&&attempt.correct===false)),
  }:null;
  setStudyCompletion({gardenStudy:session.gardenStudy,gardenReview:hasGardenNext?gardenReview:null,report:report&&{...report,...(star?{stars:star.stars,starCoins:star.coins,starTotal:star.total}:{})},target,mode,bank,...(learningSummary?{libraryLearning:learningSummary}:{}),...(errorBankSummary?{errorReview:errorBankSummary}:{}),...(scene?{scene,growth}:{})});
  setSession(null);go('study-complete','',true);
 };
 const acceptStudyCompletion=()=>{
  const target=studyCompletion?.target;
  if(target?.tab)setErrorTab(target.tab);
  go(target?.page||'home',target?.id||'',true);
 };
 const repeatErrorBankMisses=()=>{
  const ids=studyCompletion?.errorReview?.wrongIds||[];
  if(!ids.length)return;
  setSession({queue:ids,index:0,mode:'exam',errorReview:'repeat',errorBankReview:true,errorBankPractice:true,errorBankRevealed:{},errorBankPracticeAnswers:{},stage:'options',selected:null,attemptId:crypto.randomUUID(),seconds:0,scopeBank:studyCompletion?.bank});
  go('study','',true);
 };
 const continueStudyCompletion=()=>{
  const c=studyCompletion;
  if(c?.gardenStudy){if(c.gardenReview)return startGardenReview(c.gardenReview,c.gardenReview.size);return;}
  go(c?.bank==='crimed'?'crimed':'home','',true);
  configure(c?.mode==='written'?'written':'exam',c?.bank==='crimed'?CRIMED_ALL:'all');
 };
 const openRewardGarden=()=>go('stats');
 const exitStudy=()=>void requestSyncExit(()=>{
  if(session?.returnToMyLibrary){go('my-library');return;}
  if(session?.markedReview){go('marked');return;}
  if(session?.gardenStudy){go('stats');return;}
  if(session?.atelier){go('atelier');return;}
  if(session?.confusionDrill){setErrorTab('confusions');go(fromCrimed?'crimed-errors':'errors');return;}
  return session?.backToResult?showRapidResult(session.backToResult):session?.clinicalRevenge?go('home'):go(session?.errorReview?(fromCrimed?'crimed-errors':'errors'):(fromCrimed?'crimed':'home'));
 });
 const atelierStudy=page==='study'&&session?.atelier?atelierSources(data):null;
 const commitAtelierAnswer=(next,activeSession)=>commit({...next,questions:data.questions},activeSession);
 const errorId=session?.queue?.[session.index];
 const errorRecord=errorBank.records.find(r=>r.id===errorId)||(session?.atelier?crimedErrors.records.find(r=>r.id===errorId):null);
 const profileName=profile.name?.trim()||accountAlias.trim()||'Mi perfil';
 const navigationProfile={...profile,name:profile.name?.trim()||accountAlias.trim()};
 const activeNav=key=>page===key||(key==='home'&&page==='quick-review')||(key==='friends'&&page==='duels')||(key==='library'&&['crimed','crimed-errors','import'].includes(page))||(key==='stats'&&['rapid-results','rapid-complete'].includes(page))||(key==='my-library'&&page==='marked');
 const focusedStudy=page==='study'&&Boolean(session);
 const navButton=([key,label,Icon])=><button type="button" key={key} title={label} aria-label={label} aria-current={activeNav(key)?'page':undefined} className={activeNav(key)?'active':''} onClick={()=>go(key)}><Icon size={19} aria-hidden="true"/><span>{label}</span>{key==='library'&&<small aria-hidden="true">{legacyData.questions.length}</small>}{key==='errors'&&errorCount>0&&<small aria-hidden="true">{errorCount}</small>}{key==='marked'&&marked.length>0&&<small aria-hidden="true">{marked.length}</small>}{key==='friends'&&duelInvites.length>0&&<small aria-hidden="true">{duelInvites.length}</small>}</button>;
 return <div className="app pm-redesign pm-b-glass" data-pm-page={page} data-pm-simulation-session={page==='study'&&session?.mode==='rapid'&&session.scope===ENAM_SIMULATION||undefined} data-pm-nav-hidden={page==='hemostasis-game'||sidebarHidden||undefined} data-pm-sidebar-open={!sidebarHidden||mobile||undefined} data-pm-drawer={mobile||undefined}> <a className="skip" href="#main" onClick={e=>{e.preventDefault();main.current?.focus();}}>Saltar al contenido</a>
 <span className="pm-achievement-live" role="status">{newAwardCount>0?newAwardCount+(newAwardCount===1?' logro nuevo':' logros nuevos'): ''}</span>
 <aside id="pm-navigation" ref={navigationPanel} className={`sidebar ${mobile?'open':''} ${!sidebarHidden&&!mobile?'desktop-open':''}`}>
 <a className="brand" href="#" aria-label="PathoMaster, inicio" onClick={e=>{e.preventDefault();go('home');}}><img src="/icon.svg" alt=""/><span>PathoMaster<small>COMPRENDE Y RECUERDA</small></span></a>
 {sidebarHidden&&<button type="button" className="pm-sr-only" aria-label="Ocultar menú lateral" aria-hidden="true" tabIndex={-1} onClick={()=>{toggleSidebar(true);queueMicrotask(()=>sidebarOpen.current?.focus({preventScroll:true}));}}><PanelLeftClose size={19} aria-hidden="true"/></button>}{!sidebarHidden&&<button ref={sidebarClose} type="button" className="plain pm-sidebar-toggle" aria-label="Ocultar menú lateral" title="Ocultar menú lateral" aria-expanded="true" aria-controls="pm-navigation" onClick={()=>toggleSidebar(true)}><PanelLeftClose size={19} aria-hidden="true"/></button>}
 {mobile&&<button type="button" className="plain pm-sidebar-dismiss" aria-label="Cerrar barra lateral" title="Cerrar barra lateral" aria-expanded="true" aria-controls="pm-navigation" onClick={closeSidebarDrawer}><PanelLeftClose size={19} aria-hidden="true"/></button>}
 <nav id="pm-primary-nav" aria-label="Navegación principal">{navGroups.map(([title,keys])=><div className="pm-nav-group" key={keys[0]}>{title&&<span className={`sidebar-label${keys[0]==='home'?' pm-sr-only':''}`}>{title}</span>}{keys.filter(key=>key!=='crimed'||canCrimed).map(key=>nav.find(n=>n[0]===key)).map(navButton)}</div>)}</nav>
 <div className="sidebar-bottom">
 <nav className="pm-sidebar-settings" aria-label="Ajustes">{nav.filter(n=>n[0]==='settings').map(navButton)}</nav>
 <div className="pm-sidebar-identity"><button type="button" className="profile pm-profile-entry" title={profileName} aria-label={'Mi perfil'+(navigationProfile.name?': '+profileName:'')+noticesLabel} aria-current={Object.hasOwn(profileViews,page)?'page':undefined} onClick={()=>go('profile')}><span className="pm-profile-notice-anchor"><ProfileBadge value={navigationProfile}/><NoticeCount count={newAwardCount} floating/></span><span><strong><ProfileName name={profileName} badge={profile.nameplateBadge}/></strong></span></button></div>
 </div></aside>
 {mobile&&<button className="scrim" tabIndex={-1} aria-label="Cerrar menú" onClick={closeSidebarDrawer}/>}
 <div inert={mobile} className={shellScene?'main-shell has-study-scene':'main-shell'} data-study-scene={shellScene||undefined}>{shellScene&&<Suspense fallback={null}><StudyScene scene={shellScene} growth={studyScene?sceneGrowth:studyCompletion?.growth||0}/></Suspense>}<header className={focusedStudy?'topbar pm-floating-tools pm-study-toolbar':'topbar pm-floating-tools'}><button ref={sidebarHidden?sidebarOpen:null} type="button" className="plain pm-glass-menu" aria-label={mobile?'Cerrar menú':sidebarHidden?'Mostrar menú lateral':'Ocultar menú lateral'} aria-expanded={mobile||!sidebarHidden} aria-controls="pm-navigation" onClick={event=>{if(window.matchMedia?.('(max-width: 720px)').matches)toggleSidebarDrawer(event);else toggleSidebar(!sidebarHidden);}}>{sidebarHidden?<PanelLeftOpen size={19} aria-hidden="true"/>:<PanelLeftClose size={19} aria-hidden="true"/>}</button><div className="pm-top-location">{!focusedStudy&&(page!=='home'||route.depth>0)&&<button type="button" className="plain pm-history-back" onClick={back} aria-label="Atrás en PathoMaster" title="Volver"><ArrowLeft size={17} aria-hidden="true"/></button>}</div><div className="pm-account-tools"><button type="button" className="pm-theme-toggle" aria-label="Modo nocturno" aria-pressed={darkMode} title={darkMode?'Cambiar a modo claro':'Cambiar a modo nocturno'} onClick={()=>changeAppearance(darkMode?'light':'dark')}>{darkMode?<Sun size={18} aria-hidden="true"/>:<Moon size={18} aria-hidden="true"/>}</button><div className="connection" title={online?syncStatus:'Sin conexión · guardado local'} aria-label={online?syncStatus:'Sin conexión · guardado local'}>{online?<Wifi size={15}/>:<WifiOff size={15}/>}<span>{online?syncStatus:'Sin conexión · guardado local'}</span></div>{(!focusedStudy||newAwardCount>0)&&<button type="button" className="pm-profile-mobile" data-profile-notice={newAwardCount>0||undefined} aria-label={'Mi perfil'+noticesLabel} onClick={()=>go('profile')}><span className="pm-profile-notice-anchor"><ProfileBadge value={profile}/><NoticeCount count={newAwardCount} floating/></span></button>}</div></header><main id="main" ref={main} tabIndex={-1}>
 {page==='home'&&<StudyHome data={legacyData} metrics={profileMetrics} gardenRows={gardenRows} gardenWallet={nurseryWallet} duelInvites={duelInvites} crimedVisible={canCrimed} due={due} errorCount={errorCount} session={session} resume={resume} go={go} configure={configure} recommendation={recommendation} onRecommend={openRecommendation} onInterleaved={openInterleaved} onSimulation={()=>go('simulation-hub')}/>}{page==='quick-review'&&<Suspense fallback={<p className="qt-loading" role="status">Abriendo repaso rápido…</p>}><QuickReview data={legacyData}/></Suspense>}{page==='simulation-hub'&&<Suspense fallback={<p className="qt-loading" role="status">Abriendo simulacros…</p>}><SimulationHub data={data} onStart={openSimulation} onOpenResult={showRapidResult}/></Suspense>}{page==='games'&&<Suspense fallback={<p className="qt-loading" role="status">Cargando videojuegos…</p>}><VideoGames onPlay={()=>go('hemostasis-game')}/></Suspense>}{page==='hemostasis-game'&&<Suspense fallback={<p className="qt-loading" role="status">Abriendo Hemostasia…</p>}><HemostasisFrame onBack={()=>go('games')} notify={notify}/></Suspense>}{page==='ward-round'&&<WardRound data={data} onGarden={openRewardGarden} onExit={()=>go('home')}/>}{page==='library'&&<Library enamDownload={enamDownload} retryEnam={()=>void syncNow(true)} crimedCount={canCrimed?data.questions.filter(isCrimed).length:null} fullData={data} theme={profile.rewards?.library} commitAppearance={saveLibraryAppearance} commit={next=>commit({...next,questions:next.settings.crimedBankDisabled?next.questions:[...next.questions,...data.questions.filter(q=>isCrimed(q)&&!next.questions.some(item=>item.id===q.id))]})} notify={notify} data={legacyData} configure={(c,mode,repeatAnswered)=>configure(mode||'written',c,repeatAnswered,'library')} go={go} share={isOwner.current?()=>go('sharing'):null}/>}{page==='crimed'&&canCrimed&&<Crimed data={data} configure={configure} go={go} errorCount={crimedErrors.due.length+crimedErrors.todayErrors.length} failed={crimedFailed} retry={syncNow}/>}
 {page==='crimed-errors'&&canCrimed&&<><button type="button" className="plain" onClick={()=>go('crimed')}>Volver a CRIMED</button><ErrorBank bank={crimedErrors} tab={errorTab} onTab={setErrorTab} confusions={confusions} onConfusion={startConfusion} resumeConfusion={session?.confusionDrill&&session.scopeBank==='crimed'?resume:null} title="Errores de CRIMED" limit={data.settings.sessionSize} start={plan=>startErrorReview({...plan,bank:'crimed'})} resume={session?.errorReview&&session.scopeBank==='crimed'?resume:null}/></>}
 {page==='my-library'&&<Suspense fallback={<p className="qt-loading" role="status">Cargando…</p>}><MyLibrary key={profileId.current} data={data} notify={notify} onStudyFlag={saveStudyFlag} onReviewMarked={()=>go('marked')} onPractice={qid=>{if(session&&!window.confirm('¿Reemplazar la sesión pausada? Tus respuestas guardadas se conservan.'))return;setSession(examSession([qid],{returnToMyLibrary:true}));go('study');}}/></Suspense>}
 {page==='marked'&&<MarkedQuestions questions={marked} attempts={data.attempts} flags={data.settings.studyFlags} onChange={saveStudyFlag} onStart={startMarked} limit={data.settings.sessionSize} resume={session?.markedReview?resume:null} onReturn={()=>go('home')}/>}
 {page==='import'&&<Importer data={data} commit={commit} notify={notify}/>}{page==='atelier'&&data&&nurseryWallet&&<Suspense fallback={<p className="atelier-loading">Abriendo el Atelier…</p>}><Atelier data={data} reviewClock={reviewClock} wallet={nurseryWallet} commit={commit} notify={notify} onStudy={startAtelierSession} onPracticeMiss={saveAtelierPracticeMiss}/></Suspense>}{page==='stats'&&<>{enamDownload?.state==='error'&&<p className="small muted" role="status">El ENAM aún no está completo. <button type="button" className="text-button" onClick={()=>void syncNow(true)}>Reintentar</button></p>}<ProgressGarden rows={gardenRows} reviews={gardenReviews} selected={gardenSelection} onSelect={setGardenSelection} wallet={nurseryWallet} onGardenAction={updateGarden} onStudyNeeds={startGardenReview} onLibrary={()=>go('library')} onRapidHistory={()=>showRapidResult(null)} calibration={<CalibrationMap data={legacyData} embedded/>}><Insights compact data={legacyData}/></ProgressGarden></>}{page==='rapid-results'&&<RapidResults onGarden={openRewardGarden} data={data} resultId={rapidResultId} openResult={showRapidResult} start={configureAnotherRapid} retry={startRetry} reviewWeakest={reviewWeakest} onSaveExit={leaveRapid} onErrorReason={saveErrorReason} onStudyFlag={saveStudyFlag}/>}{page==='rapid-complete'&&<RapidCompletion onGarden={openRewardGarden} key={routeId} data={data} run={data.rapidRuns?.find(r=>r.id===routeId)} onAccept={finishRapidExit} onContinue={continueRapid}/>}{page==='errors'&&<ErrorBank bank={errorBank} duelMistakes={data.settings.duelMistakes||{}} onDuelReview={(id,row)=>saveDuelMistakes({[id]:{...row,reviewed:true}})} tab={errorTab} onTab={setErrorTab} confusions={confusions} onConfusion={startConfusion} onRevenge={openRevenge} resumeConfusion={session?.confusionDrill&&session.scopeBank!=='crimed'?resume:null} limit={data.settings.sessionSize} start={startErrorReview} resume={session?.errorReview&&session.scopeBank!=='crimed'?resume:null}/>}{page==='evidence'&&<Evidence/>}{page==='duels'&&session&&studyPausedForDuel&&<div className="duel-study-return"><button type="button" className="text-button" onClick={resume}><ArrowLeft size={17} aria-hidden="true"/>Retomar estudio</button></div>}{['friends','duels'].includes(page)&&<Suspense fallback={<p className="pm-lazy-loading" role="status">Abriendo tu círculo…</p>}><FriendsHub onDuelMistakes={collectDuelMistakes} onAlias={setAccountAlias} groupRooms={groupRooms} accountId={profileId.current} ownProfile={profile} ownAchievements={profileAchievements} data={legacyData} studyFlags={data.settings.studyFlags} onStudyFlag={saveStudyFlag} showDuels={page==='duels'} go={go} invites={duelInvites} requestedDuel={requestedDuel} openInvite={openInvite} onDuelRoom={changeDuelRoom}/></Suspense>}{page==='sharing'&&(isOwner.current?<ShareLibrary data={data}/>:<section className="panel"><h1>Compartir biblioteca</h1><p>Solo el propietario puede crear invitaciones.</p></section>)} {['crimed','crimed-errors'].includes(page)&&!canCrimed&&<section className="panel"><h1>CRIMED</h1><p>Abre una invitación de biblioteca para añadir este banco a tu cuenta.</p></section>}
 {Object.hasOwn(profileViews,page)&&<><Suspense fallback={<p className="pm-lazy-loading" role="status">Abriendo tu perfil…</p>}><MyProfile screen={profileViews[page]} navigate={go} value={profile} achievements={profileAchievements} newAchievements={newAwards} onReadAchievement={readAchievement} metrics={profileMetrics} attempts={data.attempts} rewardDates={rewardDates} gardenRows={page==='profile'?gardenRows:null} gardenWallet={page==='profile'?nurseryWallet:null} gardenProfileKey={profileId.current} nameplateWallet={page==='profile-shop'?nurseryWallet:null} onNameplate={updateNameplate} onOpenGarden={key=>{if(key)setGardenSelection(key);go('stats');}} sharingStatus={profileSharing} onSave={savePrivateProfile} onPrepareSignout={prepareSignout} signoutHref={signoutHref} onSignout={finishSignout}/></Suspense>{page==='profile-privacy'&&socialAudience?.legacy&&<section className="panel"><h2>Resumen compartido anterior</h2><p>Puedes retirarlo sin borrar tu progreso ni tus amistades.</p><button type="button" onClick={revokeLegacySummary}>Retirar resumen anterior</button></section>}</>}
 {page==='settings'&&<Preferences appearance={appearance} onAppearance={changeAppearance} data={data} commit={commit} notify={notify} syncStatus={syncStatus} onSync={()=>syncNow(true)} clearSession={()=>setSession(null)}/>}{page==='study-complete'&&<StudyCompletion report={studyCompletion?.report} libraryLearning={studyCompletion?.libraryLearning} errorReview={studyCompletion?.errorReview} onRepeatErrors={repeatErrorBankMisses} scene={studyCompletion?.scene} onAccept={acceptStudyCompletion} onContinue={studyCompletion?.gardenStudy&&!studyCompletion.gardenReview?null:continueStudyCompletion} continueTopic={studyCompletion?.gardenReview?.title} onGarden={openRewardGarden}/>}{page==='study'&&session?.repeatAnswered&&<p className="small muted" role="status">Repetición de preguntas respondidas</p>}{page==='study'&&session&&(session.mode==='rapid'?<RapidStudy data={data} session={session} setSession={setSession} commit={commit} onFinish={saveRapidResult} exit={exitStudy} notify={notify} onStudyFlag={saveStudyFlag}/>:<Study data={atelierStudy?.data||data} session={session} setSession={setSession} commit={atelierStudy?.external.size?commitAtelierAnswer:commit} exit={exitStudy} onFinish={finishStudy} notify={notify} errorRecord={errorRecord} errorToday={errorBank.today} onErrorReason={saveErrorReason} onStudyFlag={saveStudyFlag} persistLibrarySession={persistLibrarySession} commitGardenChange={commitGardenChange} topAction={libraryStudy&&studyScene?<Suspense fallback={null}><SessionMusic scene={studyScene}/></Suspense>:null}/>)}{page==='study'&&!session&&<section className="panel"><h1>No hay una sesión para retomar</h1><button type="button" className="primary" onClick={()=>go('home')}>Ir a mi espacio</button></section>}</main>{!focusedStudy&&<footer className="pm-app-signature">PathoMaster</footer>}</div>
 {!['study','rapid-complete','study-complete'].includes(page)&&!config&&<nav inert={mobile} className="pm-mobile-tabs" aria-label="Accesos rápidos">{mobileTabs.map(([key,label,Icon])=><button type="button" key={key} aria-label={key==='duels'&&duelInvites.length?label+' · '+duelInvites.length+' retos':label} aria-current={page===key||(key==='home'&&page==='quick-review')?'page':undefined} onClick={()=>go(key)}><span className="pm-tab-icon"><Icon size={20} aria-hidden="true"/>{key==='duels'&&duelInvites.length>0&&<small aria-label={duelInvites.length+' retos'}>{duelInvites.length}</small>}</span>{label}{key==='stats'&&<span className="pm-sr-only">Progreso</span>}</button>)}<button type="button" className="pm-sr-only" aria-label="Más" tabIndex={-1} aria-hidden="true" onClick={event=>{drawerOpener.current=event.currentTarget;setMobile(true);}}>Más</button></nav>}
 {syncExit&&<SyncExitDialog pending={progressPending} online={online} waiting={syncExitWaiting} onWait={waitForProgress} onDismiss={dismissSyncExit} onLeave={()=>{dismissSyncExit();syncExit();}}/>}
 {!config&&<DuelInvitePopup invite={nextInvite} studying={page==='study'&&!!session} onOpen={openInvite} onDismiss={dismissInvite}/>}
 {toast&&<div role="status" className="toast"><span>{toast}</span><button aria-label="Cerrar aviso" onClick={()=>setToast('')}><X size={17}/></button></div>}{config&&<div className="modal-backdrop" onClick={()=>setConfig(null)}><section className={'modal pm-session-setup'+(config.gardenReview?' pm-garden-switch':'')} ref={sessionDialog} role="dialog" aria-modal="true" aria-labelledby="session-title" aria-describedby={config.gardenReview?'garden-switch-note':undefined} onClick={e=>e.stopPropagation()}><div className="row pm-session-close-row"><button className="plain" aria-label="Cerrar" onClick={()=>setConfig(null)}><X/></button></div><h2 id="session-title" tabIndex={-1}>{pausedChapterTitle|| (config.special==='simulation'?'Simulacro ENAM':config.special==='mini-simulation'?'Miniensayo ENAM':config.special==='revenge'?'Revancha clínica':config.special==='interleaved'?'Sesión intercalada':config.special==='weak-review'?'Refuerza '+config.focus.title:config.confusion?config.confusion.label:config.retry?'¿Empezar la repetición?':config.gardenReview?'Cambiar de planta':config.markedReview?'Repasar preguntas marcadas':config.errorReview?'¿Empezar el repaso de errores?':config.repeatAnswered?'Repetir preguntas respondidas':'Elige cómo estudiar')}</h2>{pausedChapterTitle?<><p>Este repaso reemplazará la sesión pausada. Las respuestas guardadas se conservan.</p><div className="pm-paused-actions"><button type="button" className="primary" disabled={!pausedChapterCount} onClick={start}>Repasar {pausedChapterCount} {pausedChapterCount===1?'pregunta':'preguntas'}</button><button type="button" onClick={resume}>Regresar a la sesión pausada</button></div></>:config.gardenReview?<><div className="pm-garden-switch-actions">
  <button type="button" className="pm-garden-switch-resume" onClick={resume}><Play size={20} aria-hidden="true"/><span><strong>Retomar sesión pausada</strong>{pausedGardenLabel&&<small>{pausedGardenLabel}</small>}</span></button>
  <button type="button" className="pm-garden-switch-start" onClick={()=>startGardenReview(config.gardenReview,config.gardenReviewSize,true)} aria-describedby="garden-switch-note"><BookOpen size={20} aria-hidden="true"/><span><strong>Iniciar refuerzo ({config.count})</strong><small>{config.gardenReview.title}</small></span></button>
 </div><p id="garden-switch-note">Iniciar otro refuerzo cierra la sesión pausada. Tus respuestas guardadas se conservan.</p>
 <button type="button" className="pm-garden-switch-cancel" onClick={()=>setConfig(null)}>Cancelar</button></>:config.special?<>{config.special==='interleaved'?<>
  <p>Mezcla preguntas de los capítulos que ya empezaste y casos de los conceptos que sueles confundir. Alternar temas cuesta un poco más, y por eso se recuerda mejor.</p>
  <p role="status">{interleavedCount?`Esta sesión tendrá ${interleavedCount} ${interleavedCount===1?'pregunta':'preguntas'}.`:'Empieza al menos dos capítulos para mezclar sus preguntas.'}</p>
  <button type="button" className="primary full" disabled={!interleavedCount} onClick={start}>Comenzar sesión intercalada</button>
 </>:config.special==='revenge'?<>
  <p>Resuelve un caso nuevo sobre el mismo concepto que fallaste. No repetiremos el enunciado anterior.</p>
  {canCrimed&&<label>Banco<select value={config.bank} onChange={e=>setConfig({...config,bank:e.target.value})}><option value="enam">ENAM</option><option value="crimed">CRIMED</option></select></label>}
  <p role="status">{revengeCount===0?'Por ahora no hay casos nuevos vinculados a tus desaciertos en este banco.':revengeCount===1?'Hay 1 caso nuevo para practicar.':`Hay ${revengeCount} casos nuevos para practicar.`}</p>
  <button type="button" className="primary full" disabled={!revengeCount} onClick={start}>Comenzar revancha</button>
  {!revengeCount&&<button type="button" className="text-button" onClick={()=>go(config.bank==='crimed'?'crimed-errors':'errors')}>Abrir mi banco de errores</button>}
 </>:config.special==='weak-review'?<>
  <p>Vuelve a practicar los desaciertos de esta especialidad en el simulacro.</p>
  <button type="button" className="primary full" disabled={!weakReviewQueue.length} onClick={start}>Repasar {weakReviewQueue.length} {weakReviewQueue.length===1?'desacierto':'desaciertos'}</button>
 </>:<>
  <p>{config.special==='simulation'?'Preguntas nuevas de distintas especialidades del ENAM.':'Preguntas nuevas de la especialidad recomendada.'} Se mide tu tiempo activo y las claves aparecen al finalizar.</p>
  {config.special==='simulation'&&<label>Tamaño del simulacro<select value={config.limit} onChange={e=>setConfig({...config,limit:Number(e.target.value)})}>{[10,20,50].map(n=><option value={n} key={n}>{n} preguntas</option>)}</select></label>}
  <p role="status">{specialTotal?`Esta sesión tendrá ${Math.min(config.limit,specialTotal)} de ${specialTotal} preguntas nuevas disponibles.`:'No quedan preguntas nuevas del ENAM en esta selección.'}</p>
  <button type="button" className="primary full" disabled={!specialTotal} onClick={start}>Comenzar {config.special==='simulation'?'simulacro':'miniensayo'}</button>
 </>}{session&&<p className="small muted">Al comenzar reemplazarás la sesión pausada. Las respuestas guardadas se conservan.</p>}</>:config.confusion?<><p className="small muted">Este reto reemplazará la sesión pausada, sin borrar tus respuestas guardadas.</p><button type="button" className="primary full" onClick={start}>Iniciar reto ({config.confusion.count})</button></>:config.retry?<><p>La ronda solo incluye los desaciertos disponibles de este resultado. Reemplazará tu sesión pausada, pero no modificará tus resultados guardados.</p><button className="primary full" onClick={start}>Repetir solo desaciertos ({config.count})</button></>:config.markedReview?<><p>Esta ronda reemplazará la sesión pausada. Tus respuestas guardadas se conservan.</p><button type="button" className="primary full" onClick={start}>Repasar {config.markedReview.count} {config.markedReview.count===1?'pregunta':'preguntas'}</button></>:config.errorReview?<><p>Esta ronda reemplazará tu sesión pausada. Tus respuestas ya guardadas no se perderán.</p><button className="primary full" onClick={start}>Repasar {config.count} {config.count===1?'pregunta':'preguntas'}</button></>:<><fieldset className="pm-session-segment"><legend>Modo</legend><div role="group" aria-label="Modo de estudio">{[['written','Guiado'],['exam','Solo claves'],['rapid','Rápido']].map(([value,label])=><button type="button" key={value} aria-pressed={config.mode===value} onClick={()=>setConfig({...config,mode:value})}>{label}</button>)}</div><label className="pm-glass-sr-select" hidden>Modo de estudio<select value={config.mode} onChange={e=>setConfig({...config,mode:e.target.value})}><option value="written">Práctica mixta</option><option value="exam">Solo marcar claves</option><option value="rapid">Repaso rápido</option></select></label></fieldset><label>Banco o especialidad<SessionBankSelect value={config.chapter} onChange={e=>setConfig({...config,chapter:e.target.value,limit:e.target.value===CRIMED_CASES?6:config.chapter===CRIMED_CASES?data.settings.sessionSize:config.limit})}>{!config.lockedCrimed&&<option value="all">ENAM y otros libros · práctica intercalada</option>}{!config.lockedCrimed&&enamCategories.length>0&&<optgroup label="ENAM · por categoría"><option value="enam:all">ENAM · todas las categorías</option>{enamCategories.map(c=><option value={c.key} key={c.key}>{c.title} ({c.count})</option>)}</optgroup>}{!config.lockedCrimed&&enamCategories.length>0&&<optgroup label="ENAM · por especialidad">{groups(data).filter(g=>isEnam(g.questions[0])).map(g=><option value={g.key} key={g.key}>{g.title}</option>)}</optgroup>}{!config.lockedCrimed&&<optgroup label="Otros libros y capítulos">{groups(legacyData).filter(g=>!isEnam(g.questions[0])).map(g=><option value={g.key} key={g.key}>{g.chapter}. {g.title} · {g.book.split('·')[0]}</option>)}</optgroup>}{crimedCategories.length>0&&<optgroup label="CRIMED · banco independiente"><option value={CRIMED_ALL}>CRIMED · preguntas individuales</option><option value={CRIMED_PRIORITY}>CRIMED · ruta prioritaria</option><option value={CRIMED_CASES}>CRIMED · casos encadenados</option><option value={CRIMED_VISUAL}>CRIMED · casos con imágenes</option>{crimedCategories.map(c=><option value={c.key} key={c.key}>CRIMED · {c.title} ({c.count})</option>)}</optgroup>}</SessionBankSelect></label><fieldset className="pm-session-segment"><legend>Preguntas</legend><div role="group" aria-label="Número de preguntas">{(config.chapter===CRIMED_CASES?[6]:[5,10,20,50]).map(n=><button type="button" key={n} aria-pressed={config.limit===n} onClick={()=>setConfig({...config,limit:n})}>{n}</button>)}</div><label className="pm-glass-sr-select" hidden>Tamaño de sesión<select value={config.limit} onChange={e=>setConfig({...config,limit:Number(e.target.value)})}>{(config.chapter===CRIMED_CASES?[6]:[5,10,20,50]).map(n=><option key={n} value={n}>{n} preguntas</option>)}</select></label></fieldset><p className="small muted">{config.repeatAnswered?'Esta ronda incluye solo preguntas ya respondidas. El historial y los resultados anteriores se conservan.':'Esta sesión practica preguntas. Para memorizar asociaciones frecuentes en formato de autoevaluación, abre Repaso rápido desde Mi espacio.'}{config.mode==='rapid'?' El cronómetro no tiene límite y las claves se muestran al terminar.':''}</p>{config.repeatAnswered?<><p role="status">{availableRepeat>0?`La ronda tendrá ${Math.min(config.limit,availableRepeat)} de ${availableRepeat} preguntas respondidas.`:'Todavía no hay preguntas respondidas en esta selección.'}</p>{session&&availableRepeat>0&&<p className="notice">La repetición reemplaza la sesión pausada. Las respuestas guardadas se conservan.</p>}<button className="primary full" disabled={availableRepeat===0} onClick={start}>Comenzar repetición</button><button type="button" className="text-button" onClick={()=>setConfig({...config,repeatAnswered:false})}>Volver a preguntas nuevas</button></>:<>{availableNew===0?<p className="notice" role="status">No quedan preguntas nuevas en esta selección. Elige otra especialidad o abre tu banco de errores.</p>:availableNew<config.limit?<p className="notice" role="status">{availableNew===1?'Queda 1 pregunta nueva. La sesión tendrá solo esa pregunta.':`Quedan ${availableNew} preguntas nuevas. La sesión tendrá solo esas preguntas.`}</p>:<p className="small muted" role="status">{availableNew} preguntas nuevas disponibles.</p>}{session&&availableNew>0&&<p className="notice">Una nueva sesión reemplaza la pausada. Las respuestas guardadas se conservan.</p>}<button className="primary full" disabled={availableNew===0} onClick={start}>Comenzar sesión</button>{availableNew===0&&availableRepeat>0&&<button type="button" onClick={()=>setConfig({...config,repeatAnswered:true})}>Repetir preguntas respondidas ({availableRepeat})</button>}{availableNew===0&&<button type="button" className="text-button" onClick={()=>{setConfig(null);go(isCrimedScope(config.chapter)?'crimed-errors':'errors');}}>Abrir mi banco de errores</button>}</>}</>}</section></div>}</div>;
}
