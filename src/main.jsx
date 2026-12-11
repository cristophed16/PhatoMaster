import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.jsx';
import './styles.css';
import './ui-system.css';
import './navigation.css';
import './product-v2.css';
import './study-navigation.css';
import './glass.css'; // Vidrio: al final, sobre los estilos base.
createRoot(document.getElementById('root')).render(<App/>);
if(import.meta.env.PROD&&'serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
