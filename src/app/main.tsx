import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import '../styles/global.css';
import '../styles/exploration.css';
import '../styles/advanced.css';
createRoot(document.getElementById('root')!).render(<StrictMode><App/></StrictMode>);
