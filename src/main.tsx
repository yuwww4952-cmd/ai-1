import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

declare global {
  interface Window {
    __APP_MOUNTED__?: boolean;
  }
}

window.__APP_MOUNTED__ = true;
document.getElementById('static-fallback-style')?.remove();

createRoot(document.getElementById('root')!).render(<App />);
