import {studyAnswer} from './studyAnswer.js';

// Reviewed against the ENAM commentary: one unambiguous supported choice.
// Other discrepancies (changed guidance, incomplete options, ambiguous cases)
// keep their existing behavior. IDs and original keys remain in storage.
const commentKeys=new Map([
 ['enam-c8d1bc6db459153c4480ff55f3a99aa4',3],
 ['enam-d466b959ca57011a36c3c37c54f1a624',3],
 ['enam-ad0414a9ee37dbb78ea972bb0d670ee9',0],
 ['enam-46b614a354d4f56a58dbd4c449fbf220',2],
 ['enam-c1b2e57d3f231b341b6f0ff352faf41b',1],
 ['enam-4103adee38fe9ab443ed381dc3fdfd45',3],
 ['enam-0c0386a344cbe5e28d315ca67d9ec721',1],
 ['enam-2a4cf8e383224d5f30c2e00481161a8b',0],
 ['enam-df8cd3c511e2c68221b514f691db53c5',2],
 ['enam-7d2bdb0c493fa19704d5b6a5b879721b',1],
 ['enam-b4ea144898a771fbddf1d024bc8440fc',0],
 ['enam-e933809d3d4b707a5b048d9d2f4d1234',3],
 ['enam-eee8129fce85d5bfa4a3a1a70516bc97',1],
]);
export function usesEnamCommentKey(q){
 const key=commentKeys.get(q?.id);
 return key!==undefined&&key!==q.answer&&key===studyAnswer(q);
}

// Remove editorial references to the discarded answer, not the rationale.
// Plain exam provenance and saved attempts are not edited.
export function cleanCommentKeyNote(text,q){
 if(typeof text!=='string'||!usesEnamCommentKey(q))return text;
 const clean=text
  .replace(/^(?:Es la clave (?:impresa|del libro)|Aunque es la clave impresa), pero\s+/iu,'')
  .replace(/^Aunque es la clave impresa,\s+/iu,'')
  .replace(/^(?:Es la (?:clave|respuesta) impresa|La clave impresa dice osmolalidad baja)\.\s*/iu,'')
  .replace(/^no la clasificación clínica correcta si se conoce el desencadenante\.\s*/iu,'')
  .replace(/ y el comentario favorece otra conducta\.$/iu,'.')
  .replace(/\s+(?:La clave (?:impresa [A-D] no coincide|programada [A-D] no coincide)|La letra [A-D] impresa contradice|El comentario contradice la letra|La [A-D] está impresa como clave|Esta es la clave [A-D] impresa)[^.]*\./giu,'');
 return clean.charAt(0).toLocaleUpperCase('es')+clean.slice(1);
}

export function cleanCommentKeyText(text,q){
 if(!text||!usesEnamCommentKey(q))return text;
 return text
  .replace(/\s+(?:Esta explicación difiere de la clave impresa|La clave impresa (?:marca|contradice))[^.]*\./giu,'')
  .replace(/, (?:aunque la clave impresa|aunque la letra impresa)[^.]*\./giu,'.')
  .replace(/, lo cual corresponde a la alternativa [A-D]\./giu,'.');
}
