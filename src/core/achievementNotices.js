// Private acknowledgement state, independent of profile visibility and rewards.
const tracks=['study','surgery','duelWins','fischer'];
const safeId=id=>typeof id==='string'&&/^[a-z0-9-]{1,64}$/.test(id);
const unique=ids=>[...new Set(ids.filter(safeId))].sort();
export function mergeAchievementNotices(...records){
 const present=records.filter(record=>record&&typeof record==='object');
 if(!present.length)return null;
 return {
  ready:tracks.filter(track=>present.some(record=>Array.isArray(record.ready)&&record.ready.includes(track))),
  read:unique(present.flatMap(record=>Array.isArray(record.read)?record.read:[])),
 };
}
export function achievementNoticeTrack(id,duelWinsId,fischerId){
 return id===duelWinsId?'duelWins':id===fischerId?'fischer':id==='surgery-80'?'surgery':'study';
}
export function baselineAchievementNotices(previous,items,ready,trackFor){
 const base=mergeAchievementNotices(previous)||{ready:[],read:[]};
 const missing=tracks.filter(track=>ready.includes(track)&&!base.ready.includes(track));
 if(!missing.length)return null;
 return mergeAchievementNotices(base,{ready:missing,read:items.filter(a=>a.unlocked&&missing.includes(trackFor(a.id))).map(a=>a.id)});
}
export function unreadAchievements(previous,items,trackFor){
 const base=mergeAchievementNotices(previous);
 if(!base)return [];
 const seen=new Set(base.read);
 return items.filter(a=>a.unlocked&&base.ready.includes(trackFor(a.id))&&!seen.has(a.id));
}
