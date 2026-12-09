// A deliberately small text format shared by private notes and public comments:
// **negrita**, *cursiva*, listas con «- » o «1. », enlaces [texto](https://…) o https://… sueltos,
// e imágenes de notas ![](img:<id>). It is parsed into plain tokens and rendered with
// React elements only (never innerHTML), so no markup from a note can run.
const SAFE_HOST=/^[a-z0-9.-]+\.[a-z]{2,}$/i;
export function safeLink(href){
 try{const url=new URL(href);return url.protocol==='https:'&&SAFE_HOST.test(url.hostname)&&!url.username&&!url.password?url.href:null;}catch{return null;}
}
const INLINE=/\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|\[([^\]\n]{1,200})\]\((https:\/\/[^\s)]{1,2000})\)|(https:\/\/[^\s<>()]{3,2000})/g;
export function inlineTokens(text){
 const out=[];let last=0;
 for(const m of text.matchAll(INLINE)){
  if(m.index>last)out.push({type:'text',text:text.slice(last,m.index)});
  if(m[1]!==undefined)out.push({type:'strong',text:m[1]});
  else if(m[2]!==undefined)out.push({type:'em',text:m[2]});
  else{
   const href=safeLink(m[4]??m[5]),label=m[3]??m[5];
   out.push(href?{type:'link',text:label,href}:{type:'text',text:m[0]});
  }
  last=m.index+m[0].length;
 }
 if(last<text.length)out.push({type:'text',text:text.slice(last)});
 return out;
}
export function parseNote(body,{images=true}={}){
 const blocks=[],lines=String(body??'').replace(/\r\n?/g,'\n').split('\n');
 let paragraph=[],list=null;
 const flushParagraph=()=>{if(paragraph.length){blocks.push({type:'p',inline:inlineTokens(paragraph.join('\n'))});paragraph=[];}};
 const flushList=()=>{if(list){blocks.push(list);list=null;}};
 for(const line of lines){
  const image=images&&line.trim().match(/^!\[([^\]\n]{0,120})\]\(img:([a-f0-9-]{36})\)$/);
  const bullet=line.match(/^\s*[-•]\s+(.*)$/),numbered=line.match(/^\s*\d{1,3}[.)]\s+(.*)$/);
  if(image){flushParagraph();flushList();blocks.push({type:'image',id:image[2],alt:image[1]});continue;}
  if(bullet||numbered){
   flushParagraph();const kind=bullet?'ul':'ol';
   if(list?.type!==kind){flushList();list={type:kind,items:[]};}
   list.items.push(inlineTokens((bullet||numbered)[1]));continue;
  }
  flushList();
  if(!line.trim()){flushParagraph();continue;}
  paragraph.push(line);
 }
 flushParagraph();flushList();
 return blocks;
}
export const plainExcerpt=(body,max=160)=>{
 const text=String(body??'').replace(/!\[[^\]]*\]\(img:[^)]*\)/g,'[imagen]').replace(/\[([^\]]*)\]\([^)]*\)/g,'$1').replace(/[*_]{1,2}/g,'').replace(/\s+/g,' ').trim();
 return text.length>max?text.slice(0,max-1)+'…':text;
};
