import React from 'react';
import {BookOpen} from 'lucide-react';
import {displayedComment} from '../core/enamComment.js';
import {isEnam} from '../core/enam.js';
import {isCrimed} from '../core/crimed.js';

const iaLabel='Contenido generado por IA';
const missing=/^El comentario de esta pregunta requiere cotejo con el tomo\.\s*No se añadió una explicación de otro caso\.?$/iu;
const previousHeading=/^explicación complementaria\s*(?:[·:–-]\s*)?ia de versión previa[\t ]*:?\s*(?:\r?\n|$)/iu;
function content(text){const trimmed=typeof text==='string'?text.trim():'';return missing.test(trimmed)?'':trimmed;}

export default function QuestionComment({question:q,compact=false}){
 if(isCrimed(q))return null;
 const original=content(displayedComment(q));
 const extra=content(content(q.addedExplanation).replace(previousHeading,''));
 if(!original&&!extra)return null;

 const enam=isEnam(q),provenance=q.provenance||{},aiOnly=provenance.kind==='ai'||!original;
 const title=aiOnly?iaLabel:enam?'Comentario del libro':'Material bibliográfico';
 const pages=provenance.commentPages;
 let source=typeof provenance.label==='string'&&provenance.label!==iaLabel?provenance.label:'';
 if(!aiOnly&&enam&&provenance.textRevision>=2){
  const reference=pages?.length?'Tomo '+provenance.volume+', '+(pages.length===1?'p. ':'pp. ')+pages.join('–'):source?.replace(/^ENAM(?: \d+)? · /,'');
  source=['Banco ENAM comentado 2025',reference,provenance.textRevision>=4?'Redacción revisada':''].filter(Boolean).join(' · ');
 }
 const Heading=compact?'h3':'h2';
 return <section className={compact?'rapid-comment':'panel'}>
  <Heading>{!compact&&<BookOpen size={20} aria-hidden="true"/>}{title}</Heading>
  {source&&<p className={compact?'small muted':'notice'}>{source.startsWith('Banco ENAM comentado 2025')?source:'Fuente: '+source}</p>}
  {original&&<p className="preserve">{original}</p>}
  {extra&&(aiOnly?<p className="preserve">{extra}</p>:<div className="added"><span className="eyebrow">{iaLabel}</span><p className="preserve">{extra}</p></div>)}
 </section>;
}
