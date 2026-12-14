import React,{useState} from 'react';
import {ArrowUpRight,Swords,Trophy,Users} from 'lucide-react';
import Friends from './Friends.jsx';
import Duels from './Duels.jsx';
import GroupDuels,{groupRoute,useGroupRooms} from './GroupDuels.jsx';
import {DuelInviteList} from './DuelInvites.jsx';

export default function FriendsHub({data,studyFlags={},onStudyFlag,onDuelMistakes,showDuels,go,invites=[],requestedDuel='',openInvite,onDuelRoom,ownProfile,ownAchievements,accountId,groupRooms,onAlias}){
 const [challenged,setChallenged]=useState('');
 const grouped=showDuels&&(requestedDuel==='grupo'||requestedDuel.startsWith('grupo-'));
 const groupId=grouped?requestedDuel.slice(6):'';
 const fallbackGroups=useGroupRooms(accountId,Boolean(accountId&&!groupRooms),grouped&&!groupId);
 const groups=groupRooms||fallbackGroups;
 const groupInvites=groups.rooms?.filter(r=>r.state==='lobby'&&r.role==='guest'&&r.status==='invited')||[];
 const openGroup=id=>go('duels',groupRoute(id));
 const switchView=view=>{if(view==='friends'||!showDuels)setChallenged('');go(view);};
 const challenge=uid=>{setChallenged(uid);go('duels');};
 return <div className="friends-hub">
  {showDuels?<div className="page-heading"><span className="eyebrow">APRENDAN JUNTOS</span><h1>Amigos</h1><p>Conecta con tus amigos de estudio o rétalos a un duelo.</p></div>:<header className="fc-hero"><div><span className="fc-kicker"><Users size={15} aria-hidden="true"/> COMUNIDAD PATHOMASTER</span><h1>Amigos</h1><p>Comparte tus avances, celebra los logros de tus amigos y rétalos a un duelo.</p></div><button type="button" onClick={()=>go('profile')}>Mi perfil <ArrowUpRight size={16} aria-hidden="true"/></button></header>}
  <nav className="friends-views" aria-label="Vistas de Amigos">
   <button type="button" aria-pressed={!showDuels} onClick={()=>switchView('friends')}><Users size={18} aria-hidden="true"/> Mis amigos</button>
   <button type="button" aria-pressed={showDuels&&!grouped} onClick={()=>switchView('duels')}><Trophy size={18} aria-hidden="true"/> Duelos</button>
   <button type="button" aria-pressed={grouped} onClick={()=>openGroup('')}><Swords size={18} aria-hidden="true"/> Duelos grupales {groupInvites.length>0&&<small className="pg-invite-count" aria-label={groupInvites.length+' retos grupales recibidos'}>{groupInvites.length}</small>}</button>
  </nav>
  {grouped?<GroupDuels roomId={groupId} accountId={accountId} ownProfile={ownProfile} studyFlags={studyFlags} onStudyFlag={onStudyFlag} onDuelMistakes={onDuelMistakes} {...groups} open={openGroup} openFriends={()=>switchView('friends')}/>:showDuels?<Duels accountId={accountId} studyFlags={studyFlags} onStudyFlag={onStudyFlag} onDuelMistakes={onDuelMistakes} ownProfile={ownProfile} key={requestedDuel||'lobby'} initialRoom={requestedDuel} onOpenRoom={onDuelRoom} initialFriend={challenged} openFriends={()=>switchView('friends')}/>:<>{groupInvites.length>0&&<section className="panel pg-panel"><h2>Retos grupales recibidos</h2><ul className="pg-list">{groupInvites.map(r=><li key={r.id}><button type="button" onClick={()=>openGroup(r.id)}><span><strong>{r.host}</strong><small>{r.topic}</small></span><b>Ver sala</b></button></li>)}</ul></section>}<DuelInviteList invites={invites} onOpen={openInvite}/><Friends onAlias={onAlias} data={data} challenge={challenge} openProfile={()=>go('profile')} ownProfile={ownProfile} ownAchievements={ownAchievements}/></>}
 </div>;
}
