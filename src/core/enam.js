import {ENAM_CATEGORIES} from '../../server/enam-categories.js';
export {ENAM_CATEGORIES};
export const ENAM_BANK='ENAM 2025';
export const isEnam=q=>q.book===ENAM_BANK||q.provenance?.bank===ENAM_BANK;
const categoryByChapter=new Map(ENAM_CATEGORIES.flatMap(([category,,chapters])=>chapters.map(chapter=>[chapter,category])));
const officialCategories=new Set(ENAM_CATEGORIES.map(([key])=>key));
export function categoryOf(q){
 if(!isEnam(q))return null;
 // Published chapters are authoritative. Imported free-form questions without
 // a known chapter can still use a valid category from their provenance.
 return categoryByChapter.get(Number(q.chapter))||(officialCategories.has(q.provenance?.category)?q.provenance.category:'other');
}
export const matchesEnamFilter=(q,key)=>key==='enam:all'?isEnam(q):key.startsWith('enam:')&&categoryOf(q)===key.slice(5);
export function categoriesIn(data){
 const counts=new Map();
 for(const q of data.questions){const key=categoryOf(q);if(key)counts.set(key,(counts.get(key)||0)+1);}
 return [...ENAM_CATEGORIES,['other','Sin clasificar',[]]].filter(([key])=>counts.has(key)).map(([key,title])=>({key:'enam:'+key,title,count:counts.get(key)}));
}
