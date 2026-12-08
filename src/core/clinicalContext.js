import references from '../content/clinical-context.json' with {type:'json'};

const normalize=s=>String(s||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[\s/–—-]+/g,' ').replace(/^[. :]+|[. :]+$/g,'').trim();
const notes=new Map(references.flatMap(([aliases,text,title,url])=>aliases.map(alias=>[normalize(alias),{text,title,url}])));
const actionPrefix=/^(?:administrar|indicar|iniciar|solicitar|realizar|hacer|usar|tratamiento con)\s+(?:una?\s+)?/;
export function clinicalContext(option){
 const key=normalize(option);
 return notes.get(key)||notes.get(key.replace(actionPrefix,''));
}
