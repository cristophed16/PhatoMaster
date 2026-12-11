// Each explicit choice has its own clock. A cleared flag remains a small
// tombstone so a device that was offline cannot revive it on the next sync.
const maxClock=8_640_000_000_000_000;
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=256&&!['__proto__','constructor','prototype'].includes(id);
const validEntry=value=>value&&typeof value.active==='boolean'&&Number.isSafeInteger(value.at)&&value.at>0&&value.at<=maxClock;
const entries=value=>Object.entries(value&&typeof value==='object'&&!Array.isArray(value)?value:{}).filter(([id,e])=>validId(id)&&validEntry(e));
function cleanSnapshot(question,id){
 if(!question||question.id!==id||typeof question.prompt!=='string'||!question.prompt.trim()||question.prompt.length>30000)return null;
 if(!Array.isArray(question.options)||question.options.length<2||question.options.length>12||question.options.some(option=>option!==null&&(typeof option!=='string'||option.length>5000)))return null;
 const snapshot={id,prompt:question.prompt,options:[...question.options],external:true};
 for(const key of ['chapterTitle','book','chapter','sourceLabel','source','explanation'])if(typeof question[key]==='string'&&question[key].length<=15000)snapshot[key]=question[key];
 if(Number.isInteger(question.answer)&&question.answer>=0&&question.answer<question.options.length)snapshot.answer=question.answer;
 return snapshot;
}
export function mergeStudyFlagSnapshots(a,b){
 const out={};
 for(const [id,entry] of [...Object.entries(a||{}),...Object.entries(b||{})]){
  const question=validId(id)&&Number.isSafeInteger(entry?.at)&&entry.at>0?cleanSnapshot(entry.question,id):null;
  if(!question)continue;
  const current=out[id];
  if(!current||entry.at>current.at)out[id]={at:entry.at,question};
 }
 return out;
}
export function mergeStudyFlags(a,b){
 const out=new Map();
 for(const [id,e] of [...entries(a),...entries(b)]){
  const current=out.get(id);
  if(!current||e.at>current.at||(e.at===current.at&&!e.active))out.set(id,{active:e.active,at:e.at});
 }
 return Object.fromEntries([...out].sort(([a],[b])=>a.localeCompare(b)));
}
export function hasStudyFlag(flags,id){
 const value=validId(id)&&Object.hasOwn(flags||{},id)?flags[id]:null;
 return !!validEntry(value)&&value.active;
}
export function setStudyFlag(data,id,active,now=Date.now(),sourceQuestion=null){
 const inLibrary=data?.questions?.some(q=>q.id===id),alreadyActive=hasStudyFlag(data?.settings?.studyFlags,id),snapshot=cleanSnapshot(sourceQuestion,id);
 if(!data||!validId(id)||typeof active!=='boolean'||(!inLibrary&&(active?!snapshot:!alreadyActive))||alreadyActive===active)return data;
 const flags=data.settings?.studyFlags||{},before=Object.hasOwn(flags,id)&&validEntry(flags[id])?flags[id].at:0;
 const at=Math.max(1,Math.min(maxClock,now),Math.min(maxClock,before+1));
 if(!Number.isSafeInteger(at))return data;
 const studyFlags=mergeStudyFlags(flags,{[id]:{active,at}}),studyFlagSnapshots={...(data.settings?.studyFlagSnapshots||{})};
 if(active&&!inLibrary&&snapshot)studyFlagSnapshots[id]={at,question:snapshot};else if(!active)delete studyFlagSnapshots[id];
 return {...data,settings:{...data.settings,studyFlags,studyFlagSnapshots}};
}
export function markedQuestions(data){
 const flags=data?.settings?.studyFlags;
 const questions=data?.questions||[],known=new Set(questions.map(q=>q.id)),snapshots=data?.settings?.studyFlagSnapshots||{};
 const marked=[...questions.filter(q=>hasStudyFlag(flags,q.id)),...Object.entries(snapshots).flatMap(([id,entry])=>{
  const question=cleanSnapshot(entry?.question,id),flag=flags?.[id];
  return !known.has(id)&&question&&hasStudyFlag(flags,id)&&flag.at===entry.at?[question]:[];
 })];
 return marked.sort((a,b)=>flags[a.id].at-flags[b.id].at||a.id.localeCompare(b.id));
}
export function markedQueue(data,{id,limit=data?.settings?.sessionSize||10}={}){
 const questions=markedQuestions(data).filter(q=>!q.external);
 if(id)return questions.some(q=>q.id===id)?[id]:[];
 return questions.slice(0,Math.min(50,Math.max(1,Number(limit)||10))).map(q=>q.id);
}
