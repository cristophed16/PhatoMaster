// Keep competitive answers separate from study attempts, FSRS, and rewards.
const maxTime=8_640_000_000_000_000;
const validId=value=>typeof value==='string'&&/^[\w:.-]{1,256}$/.test(value)&&value!=='__proto__'&&value!=='constructor'&&value!=='prototype';
const validOption=(options,i)=>Number.isInteger(i)&&i>=0&&i<options.length&&typeof options[i]==='string';
const time=value=>Number.isSafeInteger(value)&&value>0&&value<=maxTime;
const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
function fallbackId(question,bank){
 // Deck choices are shuffled. The same legacy question must keep its key.
 const canonical=JSON.stringify([bank,question.prompt,[...question.options].sort(),question.options[question.answer]]);
 let x=2166136261,y=2246822507;
 for(let i=0;i<canonical.length;i++){x=Math.imul(x^canonical.charCodeAt(i),16777619);y=Math.imul(y^canonical.charCodeAt(i),1597334677);}
 return 'duel:'+(x>>>0).toString(36)+':'+(y>>>0).toString(36);
}
export function duelMistakes(result,accountId,group=false){
 if(result?.state!=='finished'||!validId(result.id)||!Array.isArray(result.review)||!time(result.starts))return {};
 const player=group?result.players?.findIndex(p=>p.uid===accountId):-1;
 if(group&&!(player>=0))return {};
 const bank=['enam','crimed'].includes(result.bank)?result.bank:'original';
 const rows=[];
 for(const [i,q] of result.review.slice(0,200).entries()){
  if(!q||!Array.isArray(q.options)||q.options.length<2||q.options.length>12||q.options.some(o=>typeof o!=='string'||o.length>1500))continue;
  const selected=group?q.picks?.[player]:q.selected;
  if(!validOption(q.options,selected)||!validOption(q.options,q.answer)||selected===q.answer)continue;
  const prompt=text(q.prompt,5000);if(!prompt)continue;
  const id=validId(q.questionId)?q.questionId:fallbackId(q,bank);
  const source=typeof q.source==='string'&&q.source.length<=500&&/^https?:\/\//i.test(q.source)?q.source:'';
  rows.push([id,{duel:(group?'group:':'solo:')+result.id+':'+i,at:result.starts,bank,prompt,options:q.options,
   answer:q.answer,selected,explanation:text(q.explanation,2500),source,reviewed:false,...(text(q.specialty||result.topicLabel||(group?result.topic:''),100)?{specialty:text(q.specialty||result.topicLabel||(group?result.topic:''),100)}:{})}]);
 }
 return Object.fromEntries(rows);
}
function valid(item){
 return item&&time(item.at)&&validId(item.duel)&&typeof item.prompt==='string'&&item.prompt.length>0&&item.prompt.length<=5000&&
 Array.isArray(item.options)&&item.options.length>=2&&item.options.length<=12&&item.options.every(o=>typeof o==='string'&&o.length<=1500)&&
 validOption(item.options,item.selected)&&validOption(item.options,item.answer)&&item.selected!==item.answer&&
 ['enam','crimed','original'].includes(item.bank)&&typeof item.explanation==='string'&&item.explanation.length<=2500&&
 typeof item.source==='string'&&item.source.length<=500&&(!item.source||/^https?:\/\//i.test(item.source));
}
export function mergeDuelMistakes(...records){
 const all=new Map();
 for(const record of records)for(const [key,item] of Object.entries(record||{})){
  if(!validId(key)||!valid(item))continue;
  const prev=all.get(key);
  if(!prev||item.at>prev.at||(item.at===prev.at&&item.duel>prev.duel))all.set(key,item);
  else if(item.duel===prev.duel){
   const specialty=[text(item.specialty,100),text(prev.specialty,100)].sort().at(-1);
   if(specialty||item.reviewed===true)all.set(key,{...prev,...(specialty?{specialty}:{}),reviewed:prev.reviewed===true||item.reviewed===true});
  }
 }
 return Object.fromEntries([...all].sort(([a],[b])=>a.localeCompare(b)));
}
export function updateDuelMistakes(data,rows){
 const old=data?.settings?.duelMistakes||{};
 const next=mergeDuelMistakes(old,rows);
 if(data?.settings?.crimedBankDisabled)for(const [id,item] of Object.entries(next))if(item.bank==='crimed')delete next[id];
 return !data||JSON.stringify(old)===JSON.stringify(next)?data:{...data,settings:{...data.settings,duelMistakes:next}};
}
