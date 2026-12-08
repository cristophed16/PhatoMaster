import {isEnam} from './enam.js';
import {isCrimed} from './crimed.js';
import {parseInput,validateQuestion} from './importer.js';
import {ENAM_BANK_REVISION,reviseOwnerEnam} from './installEnam.js';
import {installCrimedBank} from './installCrimed.js';

export async function sharingRequest(body,fetcher=fetch){
 const r=await fetcher('/api/library-sharing',body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{cache:'no-store'});
 const result=await r.json().catch(()=>null);
 if(!r.ok||!result)throw Error(result?.error||'No se pudo abrir la biblioteca compartida. Intenta nuevamente.');
 return result;
}

export async function readSharedLibrary(token,request=sharingRequest){
 const [snapshot,enam,crimed]=await Promise.all([
  request({action:'claim',token}),request({action:'bank',token,bank:'enam'}),request({action:'bank',token,bank:'crimed'}),
 ]);
 const shared=snapshot.questions;
 if(!Array.isArray(shared)||new Set(shared.map(q=>q?.id)).size!==shared.length||
   shared.some(q=>!/^shared-[0-9a-f]{32}$/.test(q?.id||'')||isEnam(q)||isCrimed(q)||validateQuestion(q).length))
  throw Error('No se pudieron verificar los materiales compartidos.');
 if(enam.format!=='pathomaster-enam'||enam.version!==ENAM_BANK_REVISION)throw Error('No se pudo verificar el banco ENAM.');
 const enamQuestions=parseInput(JSON.stringify(enam),'json');
 if(!enamQuestions.length||new Set(enamQuestions.map(q=>q.id)).size!==enamQuestions.length||enamQuestions.some(q=>!/^enam-[a-f0-9]{32}$/.test(q.id)||!isEnam(q)||validateQuestion(q).length))throw Error('El banco ENAM está incompleto.');
 return {shared,enamQuestions,crimed};
}

export function installSharedLibrary(base,payload){
 const updated=reviseOwnerEnam(base,payload.enamQuestions);
 const officialIds=new Set(updated.questions.map(q=>q.id));
 // A matching text in a reader's existing personal book must not hide the canonical ENAM item.
 const enam={...updated,questions:[...updated.questions,...payload.enamQuestions.filter(q=>!officialIds.has(q.id))]};
 const withCrimed=installCrimedBank(enam,payload.crimed);
 const ids=new Set(withCrimed.questions.map(q=>q.id));
 return {...withCrimed,questions:[...withCrimed.questions,...payload.shared.filter(q=>!ids.has(q.id))]};
}
