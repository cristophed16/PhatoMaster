import React,{useEffect} from 'react';
import {collabRequest,listOf} from '../../core/collabApi.js';
import {PagedQuestions,usePagedList} from '../library/library-lists.jsx';

// Mi biblioteca sections backed by /api/comments. Each loads its first page only when opened.
const api=options=>collabRequest('/api/comments',{feature:'comments',...options});
const asItems=raw=>{const page=listOf(raw);return {...page,items:page.items.map(c=>({id:c.id,qid:c.qid,excerpt:c.body||c.excerpt||'',created:c.created,updated:c.updated}))};};
export function MyComments(props){
 const list=usePagedList(cursor=>api({query:{list:'mine',cursor}}).then(asItems),'mine');
 return <PagedQuestions {...props} list={list} empty="Tus comentarios públicos aparecerán aquí."/>;
}
export function SavedComments(props){
 const list=usePagedList(cursor=>api({query:{list:'saved',cursor}}).then(asItems),'saved');
 return <PagedQuestions {...props} list={list} empty="Guarda aportes de otros con el icono de marcador."/>;
}
export function FollowedDiscussions(props){
 const list=usePagedList(cursor=>api({query:{list:'following',cursor}}).then(listOf).then(page=>({...page,items:page.items.map(f=>({...f,excerpt:f.comments+(f.comments===1?' comentario':' comentarios')}))})),'following');
 return <PagedQuestions {...props} list={list} empty="Sigue una discusión con la campana de «Comentarios»."/>;
}
export function Replies({onRepliesRead,...props}){
 const list=usePagedList(cursor=>api({query:{list:'notifications',cursor}}).then(listOf).then(page=>({...page,items:page.items.map(n=>({id:n.id,qid:n.qid,excerpt:`${n.author.name}: ${n.excerpt}`,created:n.created,unread:!n.read}))})),'replies');
 useEffect(()=>{if(!list.loading&&list.items.some(i=>i.unread))api({method:'POST',body:{action:'read-notifications'}}).then(()=>onRepliesRead?.()).catch(()=>{});},[list.loading]);
 return <PagedQuestions {...props} list={list} empty="Cuando alguien responda a tus comentarios, lo verás aquí."/>;
}
