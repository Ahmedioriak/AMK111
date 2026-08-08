import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { attachGlobalClickSounds } from './utils/audioEffects';

// Initialize zero-latency instant touch & click sound effects globally
attachGlobalClickSounds();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

