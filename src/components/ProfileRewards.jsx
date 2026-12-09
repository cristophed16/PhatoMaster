import React,{useState} from 'react';
import {BookOpen,Check,Download,Eye,Gift,Image,Lock,Sparkles,Trophy} from 'lucide-react';
import {ACHIEVEMENT_REWARDS,SPECIALTY_TRACKS,rewardFor} from '../../server/social-profile-shape.js';
import './profile-rewards.css';
import './profile-covers.css';
import './profile-premium-avatars.css';
import FischerKing from './FischerKing.jsx';
import FischerFrame from './FischerFrame.jsx';

const kindName={avatar:'Avatar premium',title:'Título de perfil',frame:'Marco de avatar',cover:'Portada de perfil',library:'Estilo de biblioteca',milestone:'Tarjeta de hito'};
const avatarArt={
 'mente-de-arena-avatar':'mente-de-arena.svg',
 'gran-maestro-avatar':'gran-maestro.svg',
 'pulso-preciso-avatar':'pulso-preciso.svg',
 'vigia-nocturno-avatar':'vigia-nocturno.svg',
};
export function PremiumAvatarArt({id,animate=false}){
 const file=avatarArt[id];
 return file?<span className="pm-premium-avatar-art" data-premium-avatar={id} aria-hidden="true">
  <img src={'/profile-avatars/'+file} alt="" width="128" height="128" draggable="false"/>
  {animate&&id==='pulso-preciso-avatar'&&<svg className="pm-premium-avatar-pulse" viewBox="0 0 128 128" focusable="false"><path pathLength="100" d="M19 108h16c3 0 4-4 7-4s4 4 7 4h14l3 2 4-11 5 14 5-5h9c4 0 6-5 10-5s6 5 10 5"/></svg>}
 </span>:null;
}
const dayLabel=new Intl.DateTimeFormat('es-PE',{dateStyle:'long',timeZone:'America/Lima'});
const prettyDate=at=>at&&Number.isFinite(Date.parse(at))?dayLabel.format(new Date(at)):'';
const countLabel=new Intl.NumberFormat('es-PE');
const escapeXml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));

const sutureThread='M-4-5Q-3-1 0 0Q3 1 4 5M0 0l3-2';
const suturePositions=[
 [24,0,0],[41,0,0],[59,0,0],[76,0,0],[93,7,45],
 [100,24,90],[100,41,90],[100,59,90],[100,76,90],[93,93,135],
 [76,100,180],[59,100,180],[41,100,180],[24,100,180],[7,93,225],
 [0,76,270],[0,59,270],[0,41,270],[0,24,270],[7,7,315],
];

export function RewardFrameDetail({id}){
 if(id==='tablero')return <FischerFrame/>;
 if(id==='guardia-sostenida-frame')return <svg className="pm-frame-seal" data-frame-seal="fanal" viewBox="0 0 20 17" fill="none" aria-hidden="true">
  <path d="M6 5c0-2.4 1.8-4 4-4s4 1.6 4 4" stroke="#e8b765" strokeWidth="1.4"/>
  <path d="M6 5h8l2 3-1.5 6H5.5L4 8zM3 14h14v2H3z" fill="#774017" stroke="#f0c075" strokeLinejoin="round"/>
  <path d="M10 7c1.8 2.4 2.4 4.5 0 5.5C7.6 11.5 8.2 9.4 10 7Z" fill="#ffe4ac"/>
 </svg>;
 if(id==='sutura-plata')return <svg className="pm-frame-seal" data-frame-seal="sutura" viewBox="0 0 100 100" fill="none" aria-hidden="true" focusable="false">
  {suturePositions.map(([x,y,angle],index)=><g key={index} className="pm-sutura-stitch"
   transform={`translate(${x} ${y}) rotate(${angle})`}
   style={{'--sutura-start':`${index*2.6}%`}}
   strokeLinecap="round" strokeLinejoin="round">
   <path className="pm-sutura-thread pm-sutura-thread-shadow" d={sutureThread} pathLength="1" strokeWidth="4"/>
   <path className="pm-sutura-thread pm-sutura-thread-silver" d={sutureThread} pathLength="1" strokeWidth="2"/>
  </g>)}
 </svg>;
 return null;
}

export function RewardTitle({value}){
 const title=rewardFor('title',value?.rewards?.title);
 return title?<span className="pm-reward-title" data-reward-title={title.id}>{title.id==='gran-maestro'?<FischerKing/>:<Sparkles size={13} aria-hidden="true"/>}<b>{title.label}</b></span>:null;
}
export function RewardMilestone({value,dates}){
 const pin=rewardFor('milestone',value?.rewards?.milestone);
 if(!pin)return null;
 const date=prettyDate(dates?.[pin.id]);
 return <aside className="pm-reward-milestone"><span>HITO DESTACADO</span><strong>{pin.label}</strong>{date&&<time dateTime={dates[pin.id]}>{date}</time>}</aside>;
}

export function RewardHint({id}){
 const grants=ACHIEVEMENT_REWARDS.filter(r=>r.badge===id);
 const plant=SPECIALTY_TRACKS.find(t=>'esp-'+t.id===id);
 if(plant)return <small className="pm-reward-hint"><Gift size={13} aria-hidden="true"/> Recompensa: {plant.plantName} para tu jardín</small>;
 return grants.length?<small className="pm-reward-hint"><Gift size={13} aria-hidden="true"/> Recompensa: {grants.map(r=>r.label).join(' + ')}</small>:null;
}

export function milestoneSvg(reward,at){
 const date=prettyDate(at);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="840" height="450" viewBox="0 0 840 450" role="img" aria-label="${escapeXml(reward.label)}">
 <rect width="840" height="450" rx="30" fill="#132640"/><rect x="25" y="25" width="790" height="400" rx="20" fill="none" stroke="#778baa" stroke-width="1"/>
 <circle cx="723" cy="125" r="45" fill="#ebd4a3"/><path d="m723 99 7 18 19 1-15 12 5 19-16-11-16 11 5-19-15-12 19-1z" fill="#132640"/>
 <g font-family="system-ui,sans-serif"><text x="64" y="98" fill="#e2c895" letter-spacing="4" font-size="19" font-weight="700">PATHOMASTER · HITO DE ESTUDIO</text>
 <text x="64" y="233" fill="#fff" font-size="44" font-weight="700">${escapeXml(reward.label)}</text>
 <text x="64" y="293" fill="#d5e1f1" font-size="25">${escapeXml(date)}</text>
 <path d="M64 358h712" stroke="#778baa"/><text x="64" y="395" fill="#d5e1f1" font-size="17">UN PASO A LA VEZ, CON FUNDAMENTO</text></g></svg>`;
}
function saveCard(reward,at){
 const file=new Blob([milestoneSvg(reward,at)],{type:'image/svg+xml;charset=utf-8'});
 const url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download='pathomaster-hito-'+reward.id+'.svg';
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function ProfileRewards({achievements,draft,dates,onChange,onPreviewFischer,onPreviewReward,rewardStatus}){
 const [filter,setFilter]=useState('all');
 const badges=new Map(achievements.map(a=>[a.id,a])),owned=ACHIEVEMENT_REWARDS.filter(r=>badges.get(r.badge)?.unlocked).length;
 const ordered=ACHIEVEMENT_REWARDS.slice().sort((a,b)=>Number(!!badges.get(b.badge)?.unlocked)-Number(!!badges.get(a.badge)?.unlocked));
 const shown=ordered.filter(r=>filter==='all'||filter==='library'&&r.kind==='library'||filter==='covers'&&r.kind==='cover'||filter==='avatars'&&r.kind==='avatar'||filter==='profile'&&r.kind!=='library'||filter==='owned'&&badges.get(r.badge)?.unlocked);
 return <section className="pm-profile-card pm-rewards" aria-labelledby="pm-rewards-title">
  <div className="pm-rewards-header"><div className="pm-profile-section-head"><Gift size={20} aria-hidden="true"/><h2 id="pm-rewards-title">Recompensas <small>{owned}/{ordered.length}</small></h2></div>
   {onPreviewFischer&&<button type="button" className="pm-fischer-preview-trigger pm-award-preview-trigger" aria-haspopup="dialog" onClick={onPreviewFischer}><FischerKing/> Previsualizar colección Fischer</button>}
  </div>
  <div className="pm-reward-shop-filters" aria-label="Mostrar recompensas">
   {[['all','Todas'],['owned','Desbloqueadas'],['covers','Portadas'],['avatars','Avatares'],['profile','Perfil'],['library','Biblioteca']].map(([id,label])=><button type="button" key={id} aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}
  </div>
  {rewardStatus&&<p className="pm-profile-help" role={rewardStatus.error?'alert':'status'}>{rewardStatus.text}</p>}
  {shown.length>0?<ul className="pm-reward-grid" data-reward-view={filter}>{shown.map(r=>{
   const badge=badges.get(r.badge),allowed=badge?.unlocked===true,equipped=draft.rewards?.[r.kind]===r.id,at=dates?.[r.id],date=prettyDate(at);
   const isCover=r.kind==='cover';
   const Emblem={library:BookOpen,cover:Image,title:Sparkles,milestone:Trophy}[r.kind];
   const status=allowed?<span className="pm-reward-kind"><Check size={15} aria-hidden="true"/>{equipped?'En uso':'Disponible'}</span>:<span className="pm-reward-kind"><Lock size={15} aria-hidden="true"/>Bloqueada</span>;
   return <li key={r.id} className="pm-reward-card" data-owned={allowed} data-kind={r.kind} data-rarity={badge?.tier}>
    {isCover?<>
     <div className="pm-reward-cover-thumb" data-reward-cover={r.id} aria-hidden="true"/>
     <div className="pm-reward-cover-meta"><h3>{r.label}</h3>{status}</div>
    </>:<>
     <div className="pm-reward-card-top"><span className="pm-reward-emblem">{r.kind==='avatar'?<span className="pm-profile-avatar" data-premium-owner={r.id}><PremiumAvatarArt id={r.id}/></span>:r.kind==='frame'?<span className="pm-profile-avatar" data-reward-frame={r.id} aria-hidden="true"><RewardFrameDetail id={r.id}/></span>:r.id==='gran-maestro'?<FischerKing/>:<Emblem size={23} aria-hidden="true"/>}</span>{status}</div>
     <h3>{r.label}</h3><small>{kindName[r.kind]}{allowed&&date?' · '+date:''}</small>
    </>}
    {badge&&<div className="pm-reward-earned-by">
     <strong><Trophy size={15} aria-hidden="true"/> {badge.label}</strong>
     <p>{badge.description}{badge.daysRequired>0&&(' Además, estudia al menos '+countLabel.format(badge.daysRequired)+' días distintos.')}</p>
    </div>}
    <div className="pm-reward-actions">
     {(badge||r.badge==='fischer-64')&&<button type="button" className="pm-award-preview-trigger" aria-haspopup="dialog" aria-label={'Previsualizar: '+r.label} onClick={e=>onPreviewReward(e,r.badge,r)}><Eye size={15} aria-hidden="true"/><span>Previsualizar</span></button>}
     {allowed&&<>
      <button type="button" aria-pressed={equipped} aria-label={(equipped?'Quitar ':'Usar ')+r.label} onClick={()=>onChange(r.kind,equipped?'':r.id)}>{equipped?'Quitar':r.kind==='milestone'?'Fijar':'Usar'}</button>
      {r.kind==='milestone'&&<button type="button" className="text-button" onClick={()=>saveCard(r,at)}><Download size={15} aria-hidden="true"/> Descargar tarjeta</button>}
     </>}
    </div>
   </li>;
  })}</ul>:<p className="pm-profile-help">Todavía no tienes recompensas desbloqueadas.</p>}
 </section>;
}
