// Racha de estudio: aciertos seguidos al final de la sesión actual.
// Se deriva de los intentos ya guardados, así que no añade datos nuevos.
export function studyStreak(attemptIds,attempts,currentId=null){
 const ids=[...(attemptIds||[])];
 if(currentId&&!ids.includes(currentId))ids.push(currentId);
 if(!ids.length)return 0;
 const byId=new Map();
 const wanted=new Set(ids);
 for(const a of attempts||[])if(wanted.has(a.id))byId.set(a.id,a);
 let n=0;
 for(let i=ids.length-1;i>=0;i--){
  const a=byId.get(ids[i]);
  if(!a)continue; // pregunta aún sin responder: no rompe ni suma
  if(a.correct)n++;else break;
 }
 return n;
}
// Igual que en los duelos: la racha se muestra desde 3 aciertos seguidos.
export const STUDY_STREAK_MIN=3;
