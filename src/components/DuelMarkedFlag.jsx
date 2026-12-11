import React from 'react';
import {Flag} from 'lucide-react';
import './duel-marked-flag.css';

export default function DuelMarkedFlag({marked=false}){
 if(!marked)return null;
 return <span className="duel-marked-flag" role="img" aria-label="Marcada para repasar" title="Marcada para repasar">
  <Flag size={16} fill="currentColor" aria-hidden="true"/>
 </span>;
}
