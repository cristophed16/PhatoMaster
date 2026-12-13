import React,{useId} from 'react';
import {BookOpen,CalendarDays,Flame,Footprints,HeartPulse,Map as MapIcon,Medal,ShieldCheck,Star,Target,Timer,Trophy} from 'lucide-react';
import {ACHIEVEMENT_REWARDS} from '../../server/social-profile-shape.js';
import AchievementIcon,{hasAchievementArt} from './AchievementIcon.jsx';
import FischerKing from './FischerKing.jsx';
import './profile-showcase.css';

const icons={
 practice:Footprints,explore:MapIcon,correct:Target,master:BookOpen,streak:Flame,days:CalendarDays,
 recover:HeartPulse,rapid:Timer,accurate:ShieldCheck,perfect:Star,duels:Trophy,
};
const ranks={Inicial:0,Bronce:1,Plata:2,Oro:3,'Élite':4,Especial:5};
const highestFirst=(a,b)=>(ranks[b.tier]??0)-(ranks[a.tier]??0)||(b.level??0)-(a.level??0);

export function showcaseMedals(achievements=[],featured=[],limit=3){
 const earned=achievements.filter(a=>a.unlocked===true), byId=new Map(earned.map(a=>[a.id,a]));
 const selection=[], used=new Set();
 const add=item=>{if(item&&!used.has(item.id)){used.add(item.id);selection.push(item);}};
 for(const id of featured||[])add(byId.get(id));
 if(selection.length)return selection.slice(0,limit);
 const remaining=earned.filter(item=>!used.has(item.id)).sort(highestFirst);
 const series=new Set(selection.map(item=>item.series));
 for(const item of remaining){
  if(series.has(item.series))continue;
  add(item);series.add(item.series);
 }
 for(const item of remaining)add(item);
 return selection.slice(0,limit);
}

export default function ProfileShowcase({achievements=[],featured=[],onShowAll,action,onPreview,limit=3,title="Vitrina de logros",collectionLabel="Ver todo",collectionNotice=null,collectionAria}){
 const labelId=useId();
 const shown=showcaseMedals(achievements,featured,limit);
 return <section className="pm-showcase" aria-labelledby={labelId}>
  <div className="pm-showcase-head">
   <h2 id={labelId}>{title}</h2>
   <div className="pm-showcase-actions">{action}{onShowAll&&<button type="button" className="pm-showcase-all" onClick={onShowAll} aria-label={collectionAria}>{collectionLabel}{collectionNotice}</button>}</div>
  </div>
  {shown.length?<ul className="pm-showcase-list">
   {shown.map(a=>{
    const Icon=a.id==='fischer-64'?FischerKing:(icons[a.series]||Medal);
    const tier=ranks[a.tier]??0,customIcon=hasAchievementArt(a.id);
    const hasPreview=onPreview&&ACHIEVEMENT_REWARDS.some(reward=>reward.badge===a.id);
    return <li className="pm-showcase-tile" key={a.id} data-award={a.id} data-series={a.series} data-tier={tier} data-custom-art={customIcon||undefined}>
     <div className="pm-showcase-display" aria-hidden="true">
      <span className="pm-showcase-icon">{customIcon?<AchievementIcon id={a.id}/>:<Icon size={27} strokeWidth={1.55} aria-hidden="true"/>}</span>
     </div>
     <div className="pm-showcase-medal-caption">
      <strong>{a.label}</strong>{a.tier&&<span>{a.tier}</span>}
      {hasPreview&&<button type="button" className="pm-showcase-preview-button" aria-haspopup="dialog" aria-label={'Previsualizar recompensa: '+a.label} onClick={event=>onPreview(event,a)}>Ver recompensa</button>}
     </div>
    </li>;
   })}
  </ul>:<p className="pm-showcase-empty"><Medal size={17} aria-hidden="true"/> Aún no hay logros desbloqueados.</p>}
 </section>;
}
