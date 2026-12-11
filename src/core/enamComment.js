import {cleanCommentKeyText} from './enamCommentKeys.js';
import {isEnam} from './enam.js';

// A scanned orange question number can be recognized as "D", "111", etc.
// Strip the next question header and its content while preserving the current answer.
const nextHeader=/(?:^|[.?!]\s+|\n+)(?:[A-E0-9|lIi]{1,6}\s+)?E\s*N\s*A\s*M\s*(?:E[\w .¡!|]{1,11}\s*)?(?:[Il1]{1,3}\s*)?20[12]\s*\d\s*[:;·!.]\s*(?=\S)/iu;
export function isolateEnamComment(value){
 const text=String(value??'').trim();
 const m=nextHeader.exec(text);
 if(!m)return text;
 const head=text.slice(0,m.index)+(m[0][0]==='.'||m[0][0]==='?'||m[0][0]==='!'?m[0][0]:'');
 return head.trim();
}
export function displayedComment(q){
 return isEnam(q)?cleanCommentKeyText(isolateEnamComment(q.originalExplanation),q):q.originalExplanation;
}
