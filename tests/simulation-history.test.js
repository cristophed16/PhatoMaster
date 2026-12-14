import test from 'node:test';
import assert from 'node:assert/strict';
import {simulationHistory} from '../src/core/simulationHistory.js';
import {ENAM_SIMULATION} from '../src/core/studyModes.js';

test('simulation history includes only ENAM simulacros and orders newest first',()=>{
 const runs=[
  {id:'quick',scope:'all',at:'2026-12-12T10:00:00.000Z'},
  {id:'older-sim',scope:ENAM_SIMULATION,at:'2026-12-10T10:00:00.000Z'},
  {id:'newer-sim',scope:ENAM_SIMULATION,at:'2026-12-12T11:00:00.000Z'},
 ];
 assert.deepEqual(simulationHistory(runs).map(run=>run.id),['newer-sim','older-sim']);
});
