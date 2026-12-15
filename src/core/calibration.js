import {isMissedAttempt as missed} from './errorReasons.js';
import {ATELIER_SUBJECTS,atelierSubject} from './atelierSubjects.js';

// Read-only view: compares the confidence a student declared with whether the chosen
// alternative was right. It never changes attempts, FSRS cards or ratings.
export const CONFIDENCE_LEVELS=Object.freeze([['hesitant','Dudé'],['sure','Seguro'],['verySure','Muy seguro']]);
export const CALIBRATION_MIN=3;

export function confidenceLevel(a){
 const level=a?.retrospectiveConfidence;
 if(level==='hesitant'||level==='sure'||level==='verySure')return level;
 const value=a?.confidence;
 return Number.isFinite(value)?value>=80?'verySure':value<=40?'hesitant':'sure':null;
}

const empty=()=>Object.fromEntries(CONFIDENCE_LEVELS.map(([id])=>[id,{n:0,correct:0}]));
const rate=c=>c.n?c.correct/c.n:null;

function verdict(levels){
 const sure=levels.verySure,unsure=levels.hesitant;
 if(sure.n>=CALIBRATION_MIN&&rate(sure)<.8)return 'over';
 if(unsure.n>=CALIBRATION_MIN&&rate(unsure)>=.7)return 'under';
 // Do not call confidence calibrated until every reported level has the minimum sample.
 return CONFIDENCE_LEVELS.every(([id])=>levels[id].n>=CALIBRATION_MIN)?'calibrated':'few';
}

export function calibrationMap(data){
 const questions=new Map((data?.questions||[]).map(q=>[q.id,q]));
 const seen=new Set(),overall=empty(),bySubject=new Map();
 for(const a of data?.attempts||[]){
  if(!a||seen.has(a.id))continue;
  const q=questions.get(a.questionId),level=confidenceLevel(a);
  if(!q||!level||(typeof a.correct!=='boolean'&&!missed(a)))continue;
  seen.add(a.id);
  const ok=a.correct===true&&!missed(a),subject=atelierSubject(q);
  // Without a recognised specialty (e.g. a pathology textbook chapter), group by chapter.
  const id=subject==='otros-temas'&&q.chapterTitle?'capitulo:'+q.chapterTitle:subject;
  const levels=bySubject.get(id)||empty();
  for(const target of [levels[level],overall[level]]){target.n++;if(ok)target.correct++;}
  bySubject.set(id,levels);
 }
 const names=new Map(ATELIER_SUBJECTS.map(s=>[s.id,s.name]));
 const order={over:0,under:1,calibrated:2,few:3};
 const rows=[...bySubject].map(([id,levels])=>({id,name:names.get(id)||(id.startsWith('capitulo:')?id.slice(9):'Otros temas'),levels,
  total:Object.values(levels).reduce((s,c)=>s+c.n,0),verdict:verdict(levels)}))
  .sort((a,b)=>order[a.verdict]-order[b.verdict]||b.total-a.total||a.name.localeCompare(b.name,'es'));
 return {overall,rows,total:rows.reduce((s,r)=>s+r.total,0)};
}
