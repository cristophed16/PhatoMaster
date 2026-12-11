import {cleanCommentKeyNote} from './enamCommentKeys.js';
import explanations from '../content/inflammation.json' with {type:'json'};
// Items with multiple defensible open answers are better tested within the offered set.
const closedPilot = new Set(['robbins-c3-02','robbins-c3-31','robbins-c3-35','robbins-c3-38','robbins-c3-48','robbins-c3-50','robbins-c3-61']);
export function requiresChoice(q){
 if(!q)return false;
 return closedPilot.has(q.id)||/\b(?:eli[gj][ae]|esco[gj][ae]|seleccion(?:a|e|ar)|mar(?:ca|que|car)|señal[ae]|excepto)\b|entre (?:los|las) |de (?:los|las) siguientes|enumerad[oa]s|alternativas|opciones/i.test(q.prompt);
}
export function getStudyContent(q,writing){
 const item=explanations[q.id], pilot=q.provenance?.kind==='adapted';
 const matches=pilot&&item&&item.key===q.answer&&item.options.every((v,i)=>q.options[i]===v)&&item.options.length===q.options.length;
 const notes=q.options.map((_,i)=>cleanCommentKeyNote(q.distractors?.[i]|| (matches?item.notes[i]:null),q));
 let prompt=q.prompt;
 if(matches && q.id==='robbins-c3-56')prompt=q.prompt.split('¿')[0]+'¿Qué mediador liberado por los mastocitos activa la vía que la loratadina bloquea en la mucosa nasal?';
 if(matches && q.id==='robbins-c3-02')prompt=q.prompt.split('En las células epiteliales')[0]+'¿Qué familia de receptores endosómicos de la inmunidad innata incluye un sensor de ARN bicatenario capaz de inducir interferones antivirales?';
 return {prompt,notes,supplement:!!matches&&!q.distractors?.length};
}
