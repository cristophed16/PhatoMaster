import React from 'react';
import './duel-streak-flame.css';

export default function DuelStreakFlame({streak}){
 const tier=Math.min(7,Math.floor(streak/3));
 return <svg className="duel-streak-flame" data-tier={tier} viewBox="0 0 24 28" aria-hidden="true" focusable="false">
  <path className="duel-flame-tip" d="M12 23C7 21 7 16 10 12c2-3 3-6 2-10 5 3 7 8 5 13-1 4-3 7-5 8Z"/>
  <path className="duel-flame-body" d="M12 27c-5 0-8.5-3.7-8.5-8.4 0-3.2 1.6-5.8 4-8.3-.4 3.3.8 4.6 2.1 5.2 1.4-2 2-5.7 1.7-8.3 3.8 1.8 6.2 5.2 6 9.3 1.1-.9 1.5-2.7 1.5-4.2 2 2.1 2.8 4.2 2.8 6.5 0 4.6-3.9 8.2-9.6 8.2Z"/>
  <path className="duel-flame-core" d="M12.3 26c-2.5 0-4.3-1.6-4.3-4 0-1.8 1-3.3 2.7-4.9 0 1.4.5 2.1 1.4 2.6 1.1-1.6 1.7-3.2 1.6-5.1 2.1 2.4 3.2 4.6 3.2 6.6 0 2.9-1.9 4.8-4.6 4.8Z"/>
 </svg>;
}
