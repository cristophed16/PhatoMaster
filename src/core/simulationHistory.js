import {ENAM_SIMULATION} from './studyModes.js';
import {rapidHistory} from './rapid.js';

export function simulationHistory(runs=[]){
 return rapidHistory(runs).filter(run=>run.scope===ENAM_SIMULATION);
}
