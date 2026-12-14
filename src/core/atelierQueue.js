import {atelierSubject} from './atelierSubjects.js';

export const atelierReviewAvailable=(r,today)=>Boolean(r.dueDay&&(r.dueDay<=today||r.lastMissDay===today&&!r.todayRetried));

/** Only actionable errors: scheduled reviews first, then recent uncorrected misses. */
export function atelierQueue(bank,specialty,{limit=10,reinforcementIds=[]}={}){
 const mine=r=>atelierSubject(r.question)===specialty;
 const due=bank.due.filter(mine),dueIds=new Set(due.map(r=>r.id));
 const fresh=bank.todayErrors.filter(r=>mine(r)&&!dueIds.has(r.id));
 const known=new Set(bank.records.filter(r=>mine(r)&&r.dueDay!==null).map(r=>r.id));
 const extra=reinforcementIds.filter(id=>!known.has(id));
 return [...new Set([...due,...fresh].map(r=>r.id).concat(extra))].slice(0,Math.max(0,limit));
}
