import {specialtyOfQuestion} from './specialtyMastery.js';

/** Sesión dirigida: pendientes de la especialidad, primero los vencidos (D8). */
export function atelierQueue(bank,specialty,{limit=10}={}){
 const mine=r=>r.dueDay!==null&&specialtyOfQuestion(r.question)===specialty;
 const due=bank.due.filter(mine),dueIds=new Set(due.map(r=>r.id));
 const rest=bank.records.filter(r=>mine(r)&&!dueIds.has(r.id)).sort((a,b)=>a.dueDay.localeCompare(b.dueDay)||a.id.localeCompare(b.id));
 return [...due,...rest].slice(0,Math.max(0,limit)).map(r=>r.id);
}

