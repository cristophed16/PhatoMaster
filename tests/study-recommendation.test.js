import test from 'node:test';
import assert from 'node:assert/strict';
import {studyRecommendation} from '../src/core/studyRecommendation.js';

const q=(id,chapter,book='ENAM 2025')=>({id,chapter,book,prompt:'Caso de práctica '+id,options:['A','B'],answer:0,provenance:{bank:book},chapterTitle:chapter==='3'?'Pediatría':'Obstetricia'});
const a=(id,correct,day=1)=>({questionId:id,correct,at:`2026-12-${String(day).padStart(2,'0')}`});

test('the one next step prioritizes scheduled errors, then a supported weak specialty with new cases',()=>{
 const questions=[...['p1','p2','p3','p4','p5','p6'].map(id=>q(id,'3')),...['o1','o2','o3','o4','o5','o6'].map(id=>q(id,'2')),q('x','3','CRIMED 2026')];
 const attempts=[a('p1',false),a('p2',false),a('p3',true),a('p1',false,2),a('o1',true),a('o2',false),a('o3',true),a('x',false)];
 const data={questions,attempts};
 assert.equal(studyRecommendation(data,2).kind,'due');
 assert.equal(studyRecommendation(data,2,3).bank,'crimed');
 const focus=studyRecommendation(data);
 assert.equal(focus.kind,'weak');
 assert.equal(focus.chapter,'ENAM 2025::3');
 assert.equal(focus.limit,3);
 assert.match(focus.detail,/2 de tus últimas 3/);
 assert.equal(studyRecommendation({...data,attempts:[a('p1',false),a('p2',false),a('x',false)]}).kind,'fresh');
});

test('an empty or exhausted library recommends a standalone case instead of repeating solved cards',()=>{
 assert.equal(studyRecommendation({questions:[]}).kind,'explore');
 assert.equal(studyRecommendation({questions:[q('p','3')],cards:{p:{lastReviewAt:'2026-12-01'}}}).kind,'explore');
});
