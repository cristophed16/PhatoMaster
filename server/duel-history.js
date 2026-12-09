// Keyset with a stable tie-breaker, independent of live state changes and new rows.
export const historyPageSize=5;
export const historyScanSize=24;
export const encodeHistoryCursor=row=>btoa(JSON.stringify([row.created,row.id])).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
export function decodeHistoryCursor(cursor){
 if(cursor===null)return null;
 if(!/^[\w-]{1,160}$/.test(cursor))return false;
 try{
  const [created,id]=JSON.parse(atob(cursor.replaceAll('-','+').replaceAll('_','/')));
  if(Number.isSafeInteger(created)&&typeof id==='string'&&/^[\w-]{1,64}$/.test(id))return {created,id};
 }catch{}
 return false;
}
export const soloTerminal=new Set(['finished','expired','cancelled']);
export const groupTerminal=new Set(['finished','expired','cancelled']);
export const completedOnly=new Set(['finished']);
// Rows may be skipped because of live state, missing legacy material or revoked access.
// The cursor advances even across a page with no visible results; no row is discarded.
export async function projectHistory(rows,project,terminal){
 const items=[];let last;
 for(const row of rows){
  const item=await project(row);
  if(item&&terminal.has(item.state)){
   if(items.length===historyPageSize)return {items,nextCursor:encodeHistoryCursor(last)};
   items.push(item);
  }
  last=row;
 }
 return {items,nextCursor:rows.length===historyScanSize?encodeHistoryCursor(last):null};
}
export const soloProjection='d.id,d.host,d.guest,d.created,d.starts,d.ends,d.duration,d.cancelled,d.round,d.host_answers,d.guest_answers,d.host_hint,d.guest_hint,d.version,p.alias host_alias,f.alias guest_alias';
const joins=' LEFT JOIN profiles p ON p.uid=d.host LEFT JOIN profiles f ON f.uid=d.guest';
const columns=soloProjection+", fr.a IS NOT NULL AS friendship_active";
const from=' FROM duels d'+joins+' LEFT JOIN friendships fr ON fr.a=min(d.host,d.guest) AND fr.b=max(d.host,d.guest)';
export function soloListQuery(scope,uid,now,maxPending,cursor){
 if(scope==='invites'){
  const statement=`SELECT d.id,d.duration,d.created,p.alias host_alias,fr.a IS NOT NULL AS friendship_active,
 json_extract(d.round,'$.v') v,json_extract(d.round,'$.bank') bank,json_extract(d.round,'$.timing') timing,
 json_extract(d.round,'$.mode') mode,json_extract(d.round,'$.lives') lives
 FROM duels d LEFT JOIN profiles p ON p.uid=d.host LEFT JOIN friendships fr ON fr.a=min(d.host,d.guest) AND fr.b=max(d.host,d.guest)
 WHERE d.guest=? AND d.cancelled=0 AND d.starts IS NULL AND d.created>? ORDER BY d.created DESC,d.id DESC`;
  return [statement,uid,now-maxPending];
 }
 if(scope==='active'){
  // Four index ranges (host/guest × invitation/game). Parse only potentially active rows.
  const candidates=['host','guest'].flatMap(side=>[
   `SELECT id FROM duels WHERE ${side}=? AND cancelled=0 AND starts IS NULL AND created>?`,
   `SELECT id FROM duels WHERE ${side}=? AND cancelled=0 AND starts IS NOT NULL AND ends>?`
  ]);
  return [`WITH candidates AS (${candidates.join(' UNION ALL ')})
 SELECT ${columns}${from} JOIN candidates c ON c.id=d.id ORDER BY d.created DESC,d.id DESC`,uid,now-maxPending,uid,now,uid,now-maxPending,uid,now];
 }
 // LIMIT each membership index before the union so D1 never sorts the full history.
 const seek=cursor?' AND (created,id)<(?,?)':'';
 const branch=side=>`SELECT id,created FROM duels WHERE ${side}=? AND starts IS NOT NULL AND cancelled=0${seek} ORDER BY created DESC,id DESC LIMIT ?`;
 const args=side=>[side,...(cursor?[cursor.created,cursor.id]:[]),historyScanSize];
 return [`WITH h AS (${branch('host')}), g AS (${branch('guest')}), page AS (
 SELECT id,created FROM h UNION ALL SELECT id,created FROM g ORDER BY created DESC,id DESC LIMIT ?
 ) SELECT ${columns}${from} JOIN page ON page.id=d.id ORDER BY d.created DESC,d.id DESC`,...args(uid),...args(uid),historyScanSize];
}
export function groupListQuery(scope,uid,now,wait,cursor){
 const projection=`d.id,d.host,d.created,d.duration,d.lives,d.bank,d.topic_label,d.players,
  json_array_length(d.deck) deck_count,d.starts,d.ends,d.cancelled`;
 const allowed=`(d.host=m.uid OR EXISTS(
  SELECT 1 FROM friendships f WHERE f.a=min(m.uid,d.host) AND f.b=max(m.uid,d.host)
 )) AND (m.starts IS NULL OR m.status='ready')`;
 if(scope==='invites')return [`SELECT d.id,d.host,d.created,d.duration,d.lives,d.bank,d.topic_label,
   (SELECT json_extract(p.value,'$.alias') FROM json_each(d.players) p WHERE json_extract(p.value,'$.uid')=d.host LIMIT 1) host_alias
  FROM group_duel_members m JOIN group_duels d ON d.id=m.duel_id
  WHERE m.uid=? AND m.cancelled=0 AND m.starts IS NULL AND m.created>? AND m.status='invited' AND ${allowed}
  ORDER BY m.created DESC,m.duel_id DESC`,uid,now-wait];
 if(scope==='active')return [`WITH m AS (
  SELECT uid,duel_id,created,starts,status FROM group_duel_members WHERE uid=? AND cancelled=0 AND starts IS NULL AND created>?
  UNION ALL SELECT uid,duel_id,created,starts,status FROM group_duel_members WHERE uid=? AND cancelled=0 AND starts IS NOT NULL AND status='ready' AND ends>?
 ) SELECT ${projection} FROM m JOIN group_duels d ON d.id=m.duel_id
 WHERE ${allowed} ORDER BY m.created DESC,m.duel_id DESC`,uid,now-wait,uid,now];
 return [`WITH m AS (
  SELECT uid,duel_id,created,starts,status FROM group_duel_members WHERE uid=? AND starts IS NOT NULL AND cancelled=0 AND status='ready'
  ${cursor?'AND (created,duel_id)<(?,?)':''} ORDER BY created DESC,duel_id DESC LIMIT ?
 ) SELECT ${projection}, ${allowed} AS visible FROM m JOIN group_duels d ON d.id=m.duel_id
 ORDER BY m.created DESC,m.duel_id DESC`,uid,...(cursor?[cursor.created,cursor.id]:[]),historyScanSize];
}
