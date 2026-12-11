// Read-only view of selectable questions. Keep the source rows and history
// intact even when a malformed or duplicate row is not available for study.
export const hasStudyChoices=q=>Array.isArray(q?.options)&&q.options.length>=2&&Number.isInteger(q.answer)&&q.answer>=0&&q.answer<q.options.length;
export function studyableQuestions(questions=[]){
 const ids=new Set();
 return questions.filter(q=>{
  if(!q?.id||ids.has(q.id)||!hasStudyChoices(q))return false;
  ids.add(q.id);
  return true;
 });
}
