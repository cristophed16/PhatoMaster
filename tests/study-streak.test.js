import test from 'node:test';
import assert from 'node:assert/strict';
import {studyStreak} from '../src/core/studyStreak.js';
const at=(id,correct)=>({id,correct});
test('cuenta los aciertos seguidos desde el final de la sesión',()=>{
 const attempts=[at('a',true),at('b',false),at('c',true),at('d',true),at('e',true)];
 assert.equal(studyStreak(['a','b','c','d','e'],attempts),3);
 assert.equal(studyStreak(['a','b'],attempts),0);
 assert.equal(studyStreak([],attempts),0);
});
test('incluye la pregunta recién respondida y la ignora si aún no se guarda',()=>{
 const attempts=[at('a',true),at('b',true),at('c',true)];
 assert.equal(studyStreak(['a','b'],attempts,'c'),3);
 assert.equal(studyStreak(['a','b'],attempts,'x'),2);
 assert.equal(studyStreak(['a','b','c'],attempts,'c'),3);
});
test('un error corta la racha',()=>{
 assert.equal(studyStreak(['a','b'],[at('a',true),at('b',false)],null),0);
});
