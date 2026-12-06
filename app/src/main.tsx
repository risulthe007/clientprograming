import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import './e3.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);