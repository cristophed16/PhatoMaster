const banks={original:'Banco original',enam:'Banco ENAM',crimed:'Banco CRIMED'};

export function duelStudyQuestion(question,bank='original',group=false){
 if(!question?.questionId)return null;
 const label=(banks[bank]||'Banco de Duelos');
 return {
  id:question.questionId,
  prompt:question.prompt,
  options:Array.isArray(question.options)?question.options:[],
  chapterTitle:`${group?'Duelo grupal':'Duelo'} · ${label}`,
  sourceLabel:`${group?'Duelo grupal':'Duelo'} · ${label}`,
  ...(Number.isInteger(question.answer)?{answer:question.answer}:{}),
 ...(typeof question.explanation==='string'?{explanation:question.explanation}:{}),
 ...(typeof question.source==='string'?{source:question.source}:{}),
 };
}
