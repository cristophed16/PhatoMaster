export const ERROR_REASONS=Object.freeze([
 ['unknown','No sé'],['misread','Leí mal'],['between-two','Dudé entre dos'],
]);
export const isMissedAttempt=a=>a?.correct===false||a?.written==='no';
const validReason=reason=>ERROR_REASONS.some(([id])=>id===reason);
const validEdit=edit=>!!edit&&Number.isSafeInteger(edit.at)&&edit.at>0&&edit.at<Number.MAX_SAFE_INTEGER&&(edit.reason===null||validReason(edit.reason));
export const reasonFor=attempt=>{
 const edit=attempt?.errorReflection;
 return isMissedAttempt(attempt)&&validEdit(edit)?edit.reason:null;
};
export const reasonLabel=reason=>ERROR_REASONS.find(([id])=>id===reason)?.[1]||'';

export function setErrorReason(state,attemptId,reason,now=Date.now()){
 if(reason!==null&&!validReason(reason))throw Error('Motivo desconocido.');
 const i=state.attempts.findIndex(a=>a.id===attemptId);
 const attempt=state.attempts[i];
 if(!isMissedAttempt(attempt))throw Error('El desacierto ya no está disponible.');
 if(reasonFor(attempt)===reason)return state;
 const attempts=state.attempts.slice();
 const previous=validEdit(attempt.errorReflection)?attempt.errorReflection.at:0;
 attempts[i]={...attempt,errorReflection:{reason,at:Math.max(now,previous+1)}};
 return {...state,attempts};
}

export function mergeErrorReason(base,other){
 if(!isMissedAttempt(base)||!isMissedAttempt(other)||base.questionId!==other.questionId)return base;
 const a=base.errorReflection,b=other.errorReflection;
 if(!validEdit(b))return base;
 // Keep an explicit cleared value and resolve same-millisecond edits independently of device order.
 if(validEdit(a)&&(a.at>b.at||(a.at===b.at&&(a.reason||'~')>=(b.reason||'~'))))return base;
 return {...base,errorReflection:b};
}
