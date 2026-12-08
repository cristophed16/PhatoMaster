import {ENAM_CATEGORIES} from '../../server/enam-categories.js';
export {ENAM_CATEGORIES};
export const ENAM_BANK='ENAM 2025';
export const isEnam=q=>q.book===ENAM_BANK||q.provenance?.bank===ENAM_BANK;
export function categoryOf(q){return isEnam(q)?q.provenance?.category||ENAM_CATEGORIES.find(([, , chapters])=>chapters.includes(Number(q.chapter)))?.[0]||'other':null;}
export const matchesEnamFilter=(q,key)=>key==='enam:all'?isEnam(q):key.startsWith('enam:')&&categoryOf(q)===key.slice(5);
export function categoriesIn(data){
 const counts=new Map();
 for(const q of data.questions){const key=categoryOf(q);if(key)counts.set(key,(counts.get(key)||0)+1);}
 return [...ENAM_CATEGORIES,['other','Sin clasificar',[]]].filter(([key])=>counts.has(key)).map(([key,title])=>({key:'enam:'+key,title,count:counts.get(key)}));
}
