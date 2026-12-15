export const LIBRARY_LEARNING_VERSION=1;

function highConfidence(initial={}){
 const retrospective=initial.retrospectiveConfidence;
 if(['hesitant','sure','verySure'].includes(retrospective))return retrospective==='verySure';
 const level=initial.confidence;
 if(['hesitant','sure','verySure'].includes(level))return level==='verySure';
 return Number.isFinite(level)&&level>=80;
}

export const isLibraryLearningSession=session=>Boolean(
 (session?.fromLibrary===true||session?.gardenStudy===true)&&session.learning?.version===LIBRARY_LEARNING_VERSION&&session.mode!=='rapid'&&!session.duel&&
 !session.gardenWater&&!session.markedReview&&
 !session.errorReview&&!session.confusionDrill&&!session.clinicalRevenge&&
 !session.returnToMyLibrary&&!session.simulation
);

export function createLibraryLearningState(sessionId){
 return {version:LIBRARY_LEARNING_VERSION,sessionId,phase:'initial',initial:{},errors:[],reevaluation:{},reevaluationIndex:0,orders:{},revealed:{}};
}

export function recordInitialChoice(state,questionId,attemptId,selectedIndex,correct,answerKey=null){
 if(state?.initial?.[questionId])return state;
 const initial={...state.initial,[questionId]:{attemptId,selectedIndex,correct,confidence:null,...(Number.isInteger(answerKey)?{answerKey}:{})}};
 const errors=correct||state.errors.includes(questionId)?state.errors:[...state.errors,questionId];
 return {...state,initial,errors};
}

export function recordRetrospectiveConfidence(state,questionId,confidence){
 if(!['hesitant','sure','verySure'].includes(confidence))return state;
 if(state.phase==='reevaluation'){
  const answer=state.reevaluation[questionId];
  if(!answer||answer.confidence)return state;
  return {...state,reevaluation:{...state.reevaluation,[questionId]:{...answer,confidence}}};
 }
 const answer=state.initial[questionId];
 if(!answer||answer.confidence)return state;
 return {...state,initial:{...state.initial,[questionId]:{...answer,confidence}}};
}

const sequenceDependent=q=>{
 const text=[q?.prompt,...(q?.options||[])].join(' ');
 // Do not move an alternative whose meaning depends on its original label or position.
 return /\b(?:ordene|indique el orden|orden cronol[oó]gico|secuencia (?:correcta|cronol[oó]gica))\b/iu.test(q?.prompt||'')||/\b(?:(?:opci[oó]n|alternativa|afirmaci[oó]n|enunciado|asociaci[oó]n)\s+(?:n[úu]mero\s*)?[A-J1-9](?![\p{L}\p{N}])|(?:[Aa]mbas|[Tt]odas|[Nn]inguna) (?:de )?las anteriores|(?:las|los) (?:opciones|respuestas|enunciados) anteriores|[A-J]\s*(?:,|y|o|e|\+)\s*[A-J](?![\p{L}\p{N}]))/u.test(text)||
  /\b(?:selecci[oó]n|opci[oó]n|alternativa|respuesta|enunciado)\s+(?:anterior|siguiente)\b/iu.test(text);
};

export function requiresVisibleAlternativesForRecall(question){
 const prompt=String(question?.prompt||'');
 return /(?:cu[aá]l(?:es)?|qu[eé])\s+(?:de\s+)?(?:las?\s+)?(?:siguientes?|opciones?|alternativas?|afirmaciones?|asociaciones?|enunciados?)/i.test(prompt)||
  /\b(?:siguientes?|presentadas?)\s+(?:afirmaciones|asociaciones|alternativas|opciones|enunciados)\b/i.test(prompt)||
  /(?:cu[aá]l|qu[eé])\s+(?:es|corresponde|representa)?\s*(?:la\s+)?(?:afirmaci[oó]n|asociaci[oó]n|alternativa|opci[oó]n|enunciado)\b.{0,60}\b(?:falsa|incorrecta|verdadera|correcta|no corresponde|excepto)\b/i.test(prompt)||
  /\b(?:excepto|con la excepci[oó]n|todas las anteriores|ninguna de las anteriores)\b/i.test(prompt);
}

function hash(text){let h=2166136261;for(const c of text){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function random(seed){let n=seed>>>0;return()=>{n=(n+0x6D2B79F5)>>>0;let x=n;x=Math.imul(x^(x>>>15),x|1);x^=x+Math.imul(x^(x>>>7),x|61);return((x^(x>>>14))>>>0)/4294967296;};}

export function optionOrderForReevaluation(question,sessionId,correctIndex=question?.answer,previousOrder){
 const count=question?.options?.length||0;
 const original=Array.from({length:count},(_,i)=>i);
 if(count<2||sequenceDependent(question))return original;
 const correct=Number.isInteger(correctIndex)&&original.includes(correctIndex)?correctIndex:-1;
 const previous=Array.isArray(previousOrder)&&previousOrder.length===count&&new Set(previousOrder).size===count&&previousOrder.every(i=>original.includes(i))?previousOrder:original;
 for(let round=0;round<16;round++){
  const order=[...original],next=random(hash(`${sessionId}:${question.id}:${round}`));
  for(let i=order.length-1;i>0;i--){const j=Math.floor(next()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  if(order.some((index,i)=>index!==previous[i])&&(correct<0||order.indexOf(correct)!==previous.indexOf(correct)))return order;
 }
 return [...previous.slice(1),previous[0]];
}

export function beginLibraryReevaluation(state,questions,initialOrders){
 const byId=new Map(questions.map(question=>[question.id,question]));
 const orders={...state.orders};
 for(const id of state.errors){const question=byId.get(id);if(question&&!orders[id])orders[id]=optionOrderForReevaluation(question,state.sessionId,state.initial[id]?.answerKey??question.answer,initialOrders?.[id]);}
 // Errors made while very sure go first: they are misconceptions, not gaps. Stable otherwise.
 const sure=id=>highConfidence(state.initial[id]);
 const errors=[...state.errors].sort((a,b)=>sure(b)-sure(a));
 return {...state,errors,phase:errors.length?'reevaluation':'complete',reevaluationIndex:0,orders,revealed:{}};
}

export function recordReevaluationChoice(state,questionId,selectedIndex,correct){
 if(state.phase!=='reevaluation'||!state.errors.includes(questionId)||state.reevaluation[questionId])return state;
 return {...state,reevaluation:{...state.reevaluation,[questionId]:{selectedIndex,correct,recovered:correct,confidence:null}}};
}

export function revealReevaluationOptions(state,questionId){
 if(state.phase!=='reevaluation'||state.revealed[questionId])return state;
 return {...state,revealed:{...state.revealed,[questionId]:true}};
}

export function libraryLearningSummary(state,originalQuestionIds){
 const ids=originalQuestionIds.filter(id=>state?.initial?.[id]);
 const initialCorrect=ids.filter(id=>state.initial[id].correct).length;
 const initialErrors=state?.errors||[];
 const recovered=initialErrors.filter(id=>state.reevaluation?.[id]?.correct).length;
 const initialConfidence={hesitant:0,sure:0,verySure:0};
 for(const id of ids){const level=state.initial[id].confidence;if(level)initialConfidence[level]++;}
 const errorsWithHighConfidence=initialErrors.filter(id=>highConfidence(state.initial[id])).length;
 return {initialCorrect,initialCount:ids.length,initialAccuracy:ids.length?Math.round(initialCorrect/ids.length*100):0,
  recovered,errorCount:initialErrors.length,pending:initialErrors.length-recovered,initialConfidence,errorsWithHighConfidence,
  reevalConfidence:Object.fromEntries(['hesitant','sure','verySure'].map(level=>[level,initialErrors.filter(id=>state.reevaluation[id]?.confidence===level).length]))};
}

export function librarySessionSnapshot(session,revision=0,updatedAt=new Date().toISOString(),closed=false){
 if(!isLibraryLearningSession(session)||!session.learning?.sessionId)return null;
 return {version:LIBRARY_LEARNING_VERSION,id:session.learning.sessionId,revision,updatedAt,closed,
  ...(!closed?{session:{...session,_persistedAt:undefined,_syncRevision:revision}}:{})};
}

export function mergeLibrarySessionSnapshots(local,remote){
 const valid=value=>value?.version===LIBRARY_LEARNING_VERSION&&typeof value.id==='string'&&typeof value.updatedAt==='string';
 if(!valid(local))return valid(remote)?remote:null;
 if(!valid(remote))return local;
 if(local.id===remote.id){
  if((remote.revision||0)!==(local.revision||0))return(remote.revision||0)>(local.revision||0)?remote:local;
  if(local.closed!==remote.closed)return remote.closed?remote:local;
 }
 return Date.parse(remote.updatedAt)>Date.parse(local.updatedAt)?remote:local;
}

export function restoreLibrarySession(localDraft,remoteSnapshot){
 const draft=isLibraryLearningSession(localDraft)&&localDraft.learning?.version===LIBRARY_LEARNING_VERSION?localDraft:null;
 if(remoteSnapshot?.version===LIBRARY_LEARNING_VERSION&&remoteSnapshot.closed){
  if(draft&&draft.learning.sessionId===remoteSnapshot.id&&(remoteSnapshot.revision||0)>=(draft._syncRevision||0))return null;
  if(draft&&draft.learning.sessionId!==remoteSnapshot.id&&Date.parse(remoteSnapshot.updatedAt||'')>Date.parse(draft._persistedAt||''))return null;
 }
 const remote=remoteSnapshot?.version===LIBRARY_LEARNING_VERSION&&!remoteSnapshot.closed&&isLibraryLearningSession(remoteSnapshot.session)?remoteSnapshot.session:null;
 if(!draft)return remote;
 if(!remote)return draft;
 if(draft.learning.sessionId===remote.learning.sessionId){
  const localRevision=draft._syncRevision||0,remoteRevision=remote._syncRevision||remoteSnapshot.revision||0;
  return remoteRevision>localRevision?remote:draft;
 }
 return Date.parse(remoteSnapshot.updatedAt||'')>Date.parse(draft._persistedAt||'')?remote:draft;
}

// Garden-only extra practice. Keep the original errors and attempts intact for
// the session summary and rewards; a missed retry goes to the end just once.
export function advanceGardenReevaluation(state,question,displayOrder,correctIndex){
 const id=question.id,answer=state.reevaluation[id];
 const queue=state.gardenRetryQueue||state.errors;
 if(!answer||answer.correct||state.gardenPreviousMistake?.[id]!=null)return state;
 const reevaluation={...state.reevaluation};delete reevaluation[id];
 const revealed={...state.revealed};delete revealed[id];
 return {...state,reevaluation,revealed,gardenRetryQueue:[...queue,id],
  gardenPreviousMistake:{...state.gardenPreviousMistake,[id]:answer.selectedIndex},
  orders:{...state.orders,[id]:optionOrderForReevaluation(question,state.sessionId+':garden-retry',correctIndex,displayOrder)}};
}
