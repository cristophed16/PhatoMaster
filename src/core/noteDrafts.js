import {collabOwner} from './collabApi.js';
// Unsent note text survives a closed tab, a crash or a lost connection.
// Scoped by account so two people on one browser never see each other's drafts.
const key=qid=>`pm-note-draft:${collabOwner()||'anon'}:${qid}`;
export function readDraft(qid){
 try{const v=JSON.parse(localStorage.getItem(key(qid))||'null');return v&&typeof v.body==='string'&&Number.isSafeInteger(v.base)?v:null;}catch{return null;}
}
export function writeDraft(qid,body,base){
 try{localStorage.setItem(key(qid),JSON.stringify({body,base,at:Date.now()}));return true;}catch{return false;}
}
export function clearDraft(qid){try{localStorage.removeItem(key(qid));}catch{}}
