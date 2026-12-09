import {groups} from './scheduler.js';

const newTally=()=>({attempts:0,correct:0});
const increment=(tally,attempt)=>{
 tally.attempts+=1;
 if(attempt.correct)tally.correct+=1;
};

// Read-only display tallies. One pass over the history, independent of the number of concepts.
export function insightSummary(questions,attempts){
 const byQuestion=new Map(),concepts=new Map();
 const chapters=groups({questions}).map(({questions,...group})=>({
  ...group,total:questions.length,...newTally(),explored:new Set()
 }));
 for(const q of questions)if(!concepts.has(q.concept))concepts.set(q.concept,{concept:q.concept,...newTally()});
 const byChapter=new Map(chapters.map(group=>[group.key,group]));
 for(const q of questions){
  const chapter=byChapter.get(q.book+'::'+q.chapter);
  let entry=byQuestion.get(q.id);
  if(!entry)byQuestion.set(q.id,entry={concept:q.concept,chapters:new Set(),concepts:new Set()});
  entry.chapters.add(chapter);
  entry.concepts.add(concepts.get(q.concept));
 }
 for(const attempt of attempts){
  const entry=byQuestion.get(attempt.questionId);
  if(!entry)continue;
  for(const chapter of entry.chapters){
   increment(chapter,attempt);
   chapter.explored.add(attempt.questionId);
  }
  for(const concept of entry.concepts)increment(concept,attempt);
 }
 return {
  chapters:chapters.map(({explored,...chapter})=>({...chapter,explored:explored.size})),
  concepts:[...concepts.values()].filter(row=>row.attempts>0).sort((a,b)=>(b.attempts-b.correct)-(a.attempts-a.correct)).slice(0,20),
  questionConcept:id=>byQuestion.get(id)?.concept
 };
}
