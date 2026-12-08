// A descriptive cutoff for this round, not a recommended exam pace.
export function slowRapidCorrect(run,attempts=[]){
 const ids=new Set(run.answers.map(a=>a.questionId)),times=new Map();
 for(const a of attempts){
  if(a.rapidRunId===run.id&&ids.has(a.questionId)&&Number.isFinite(a.seconds)&&a.seconds>0)times.set(a.questionId,a.seconds);
 }
 const sorted=[...times.values()].sort((a,b)=>a-b);
 const n=sorted.length,mid=Math.floor(n/2);
 const enough=n>=3&&n>=Math.ceil(ids.size/2);
 const median=enough?(n%2?sorted[mid]:(sorted[mid-1]+sorted[mid])/2):null;
 const cutoff=median==null?60:Math.max(45,Math.ceil(median*1.25));
 const matches=new Map();
 for(const a of run.answers){
  const seconds=times.get(a.questionId);
  if(a.correct&&seconds>=cutoff)matches.set(a.questionId,seconds);
 }
 return {cutoff,matches};
}
