// Lightweight identity pieces shared by the shell, Duelos and Amigos, kept out of the
// lazily loaded profile screens.
import React from 'react';
import {BookOpen,Brain,HeartPulse,Shield,Stethoscope,Target,Zap} from 'lucide-react';
import {privateProfile} from '../core/private-profile.js';
import {PremiumAvatarArt,RewardFrameDetail} from './ProfileRewards.jsx';
import './my-profile.css';
import './profile-identity.css';

export const AVATARS=[
 ['initials','Iniciales'],['book','Libro',BookOpen],['scope','Estetoscopio',Stethoscope],['bolt','Rayo',Zap],
 ['brain','Cerebro',Brain],['heart','Corazón',HeartPulse],['shield','Escudo',Shield],['target','Diana',Target],
];

export function NoticeCount({count=0,floating=false}){
 return count>0?<span className={'pm-achievement-notice-count'+(floating?' is-floating':'')} aria-hidden="true">{count>99?'99+':count}</span>:null;
}

export function ProfileBadge({value,className,animateAvatar=false}){
 const {name,avatar,color,rewards}=privateProfile(value);
 const Icon=AVATARS.find(([key])=>key===avatar)?.[2];
 const initials=name.trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase()||'PM';
 return <span className={['pm-profile-avatar',className].filter(Boolean).join(' ')} data-profile-color={color} data-reward-frame={rewards?.frame} data-premium-owner={rewards?.avatar} aria-hidden="true">{rewards?.avatar?<PremiumAvatarArt id={rewards.avatar} animate={animateAvatar}/>:Icon?<Icon size={24} strokeWidth={1.75}/>:initials}<RewardFrameDetail id={rewards?.frame}/></span>;
}
