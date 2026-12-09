import {lazy} from 'react';
import {featureEnabled} from '../core/features.js';
import {isPublicQuestion} from '../../server/public-question.js';
// Registry of the optional tabs shown next to «Explicación».
// Each panel is lazy: its code downloads only when its tab is opened.
// Contexts: 'study' (after answering), 'rapid-review' and 'duel-review' (only after
// the session or match has finished), 'library' (Mi biblioteca).
const CommentsPanel=lazy(()=>import('./comments/CommentsPanel.jsx'));
const NotesPanel=lazy(()=>import('./notes/NotesPanel.jsx'));
const REVIEW_CONTEXTS=new Set(['study','rapid-review','duel-review','library']);
export function questionExtras(question,context){
 if(!question?.id||!REVIEW_CONTEXTS.has(context))return [];
 const tabs=[];
 // Private banks never get a public discussion.
 if(featureEnabled('comments')&&isPublicQuestion(question.id))tabs.push({id:'comments',label:'Comentarios',Panel:CommentsPanel});
 if(featureEnabled('notes'))tabs.push({id:'notes',label:'Mis notas',Panel:NotesPanel});
 return tabs;
}
