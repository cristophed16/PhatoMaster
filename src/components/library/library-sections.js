import {Bell,Bookmark as SavedIcon,MessageCircle,MessagesSquare} from 'lucide-react';
import {featureEnabled} from '../../core/features.js';
import {FollowedDiscussions,MyComments,Replies,SavedComments} from '../comments/CommentSections.jsx';
// Extra Mi biblioteca sections contributed by the comments module, behind its flag.
export function librarySections(){
 if(!featureEnabled('comments'))return [];
 return [
  {id:'my-comments',label:'Mis comentarios',Icon:MessageCircle,Component:MyComments},
  {id:'saved-comments',label:'Aportes guardados',Icon:SavedIcon,Component:SavedComments},
  {id:'following',label:'Discusiones seguidas',Icon:MessagesSquare,Component:FollowedDiscussions},
  {id:'replies',label:'Respuestas',Icon:Bell,Component:Replies},
 ];
}
