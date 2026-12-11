import React from 'react';
import DuelStreakFlame from './DuelStreakFlame.jsx';
import {STUDY_STREAK_MIN} from '../core/studyStreak.js';
import './study-streak.css';

// Misma llama que en los duelos: blanca, amarilla, naranja, roja, celeste, azul y morada cada 3 aciertos.
export default function StudyStreak({streak}){
 if(streak<STUDY_STREAK_MIN)return null;
 return <span key={streak} className="study-streak" role="status" aria-label={'En racha: '+streak+' aciertos seguidos'}><DuelStreakFlame streak={streak}/>En racha · <b>{streak}</b></span>;
}
