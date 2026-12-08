import React,{useId} from 'react';
import './fischer-frame.css';

// The upright finial grows out of the top rail, outside the avatar opening.
export default function FischerFrame(){
 const gold=useId();
 return <svg className="pm-fischer-frame" viewBox="33 -26 34 30" fill="none" aria-hidden="true" focusable="false" data-fischer-king="">
  <defs><linearGradient id={gold} x1="0" x2="1" y1="0" y2="1">
   <stop stopColor="#fff0bc"/><stop offset=".26" stopColor="#f0ca68"/><stop offset=".58" stopColor="#b97921"/><stop offset=".82" stopColor="#e5b343"/><stop offset="1" stopColor="#885116"/>
  </linearGradient></defs>
  <g data-fischer-crown="top" transform="translate(0 -93)">
   <path className="pm-fischer-frame-relief" d="M34 92h2.2c1.8 0 2.8-.7 3.6-1.8l1.45-2.1h3l2.35-4.1-3.4-4.75c-.75-1.03.13-2.36 1.37-2.1L48 78.2v-3.85h-3v-2.9h3v-3.6h4v3.6h3v2.9h-3v3.85l3.43-1.05c1.24-.26 2.12 1.07 1.37 2.1L53.4 84l2.35 4.1h3l1.45 2.1c.8 1.1 1.8 1.8 3.6 1.8H66v4.45H34Z" fill={`url(#${gold})`} stroke="#714412" strokeWidth="1.35" strokeLinejoin="round"/>
   <path className="pm-fischer-frame-edge" d="M34 92h2.2c1.8 0 2.8-.7 3.6-1.8l1.45-2.1h3l2.35-4.1-3.4-4.75c-.75-1.03.13-2.36 1.37-2.1L48 78.2v-3.85h-3v-2.9h3v-3.6h4v3.6h3v2.9h-3v3.85l3.43-1.05c1.24-.26 2.12 1.07 1.37 2.1L53.4 84l2.35 4.1h3l1.45 2.1c.8 1.1 1.8 1.8 3.6 1.8H66" stroke="#ffedb3" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/>
  </g>
 </svg>;
}
