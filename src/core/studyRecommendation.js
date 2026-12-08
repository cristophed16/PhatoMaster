import {isEnam} from './enam.js';
import {answeredQuestionIds} from './scheduler.js';
import {enamSimulationCount} from './studyModes.js';

export function studyRecommendation(data,due=0,crimedDue=0){
 const bank=crimedDue>due?'crimed':'enam';
 if(bank==='crimed')due=crimedDue;
 if(due>0)return {bank,kind:'due',title:bank==='crimed'?'Repasa lo que toca hoy en CRIMED':'Repasa lo que toca hoy',detail:due===1?'Tienes 1 desacierto programado para repasar.':`Tienes ${due} desaciertos programados para repasar.`,action:'Hacer el repaso programado'};
 const questions=data?.questions||[];
 const byId=new Map(questions.filter(isEnam).map(q=>[q.id,q]));
 const seen=answeredQuestionIds(data||{}),fresh=new Map();
 for(const q of byId.values())if(!seen.has(q.id)){
  const chapter=q.book+'::'+q.chapter;
  fresh.set(chapter,(fresh.get(chapter)||0)+1);
 }
 const samples=new Map(),evaluated=new Set();
 const attempts=[...(data?.attempts||[])].filter(a=>typeof a.correct==='boolean')
  .sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')));
 for(const a of attempts){
  if(evaluated.size>=100)break;
  const q=byId.get(a.questionId);
  if(!q||evaluated.has(q.id))continue;
  evaluated.add(q.id);
  const chapter=q.book+'::'+q.chapter;
  const s=samples.get(chapter)||{chapter,title:q.chapterTitle,errors:0,total:0};
  s.total++;if(!a.correct)s.errors++;samples.set(chapter,s);
 }
 const lowest=[...samples.values()].filter(x=>x.total>=3&&x.errors>0&&fresh.get(x.chapter)>=3)

  .sort((a,b)=>b.errors/b.total-a.errors/a.total||b.errors-a.errors||a.chapter.localeCompare(b.chapter))
  .map(row=>({...row,eligible:enamSimulationCount({...data,questions:questions.filter(q=>isEnam(q)&&(q.book+'::'+q.chapter)===row.chapter)})}))
  .find(x=>x.eligible>=3);
 if(lowest)return {kind:'weak',chapter:lowest.chapter,limit:Math.min(5,lowest.eligible),title:`Refuerza ${lowest.title}`,detail:`Fallaste ${lowest.errors} de tus últimas ${lowest.total} preguntas distintas de esta especialidad. Practica con otras, aún sin responder.`,action:'Hacer un miniensayo'};
 const hasFresh=questions.some(q=>!seen.has(q.id));
 return hasFresh
  ?{kind:'fresh',title:'Empieza con preguntas nuevas',detail:'Practica con preguntas que todavía no has respondido.',action:'Comenzar a estudiar'}
  :{kind:'explore',title:'Pon a prueba tu razonamiento',detail:'Prueba un caso encadenado sin repetir preguntas de tus bancos.',action:'Abrir Pase de visita'};
}
