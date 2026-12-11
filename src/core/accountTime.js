// Zona horaria de cuenta para las fronteras de día del banco de errores (decisión D6 de EDITH).
// Solo afecta al cálculo de días; FSRS no la usa.
const validTime=n=>Number.isSafeInteger(n)&&n>=0&&n<=8640000000000000;

export function validTimeZone(zone){
 if(typeof zone!=='string'||!zone||zone.length>64)return false;
 try{new Intl.DateTimeFormat('en',{timeZone:zone});return true;}catch{return false;}
}
export const deviceTimeZone=()=>Intl.DateTimeFormat().resolvedOptions().timeZone;

function normalize(z){
 if(!z||!validTimeZone(z.id)||!validTime(z.at)||(z.source!=='inferred'&&z.source!=='user'))return null;
 return {id:z.id,at:z.at,source:z.source};
}

/** Zona guardada en la cuenta, o null si todavía no existe. */
export const accountZoneOf=data=>normalize(data?.settings?.reviewZone)?.id||null;
/** Zona que deben usar los cálculos diarios: la de la cuenta o, mientras no exista, la del dispositivo. */
export const accountTimeZone=data=>accountZoneOf(data)||deviceTimeZone();

// Una elección explícita del usuario gana a una inferida; entre elecciones gana la más reciente;
// entre inferidas gana la más antigua (el primer dispositivo que sincronizó).
export function mergeReviewZone(a,b){
 const l=normalize(a),r=normalize(b);
 if(!l||!r)return l||r||undefined;
 if(l.source!==r.source)return l.source==='user'?l:r;
 if(l.source==='user')return l.at>r.at||l.at===r.at&&l.id>=r.id?l:r;
 return l.at<r.at||l.at===r.at&&l.id<=r.id?l:r;
}

export function withInferredZone(state,zone=deviceTimeZone(),now=Date.now()){
 if(accountZoneOf(state)||!validTimeZone(zone)||!validTime(now))return state;
 return {...state,settings:{...state.settings,reviewZone:{id:zone,at:now,source:'inferred'}}};
}
export function setAccountTimeZone(state,zone,now=Date.now()){
 if(!validTimeZone(zone))throw Error('Zona horaria no válida.');
 const prev=normalize(state?.settings?.reviewZone);
 if(prev?.id===zone&&prev.source==='user')return state;
 return {...state,settings:{...state.settings,reviewZone:{id:zone,at:Math.max(now,(prev?.at??-1)+1),source:'user'}}};
}
