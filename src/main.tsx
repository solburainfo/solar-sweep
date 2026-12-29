import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@solana/wallet-adapter-react-ui/styles.css';
import './index.css';
import App from './App.tsx';

const mount = () => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
};

if (typeof window !== 'undefined' && 'requestAnimationFrame' in window) {
  window.requestAnimationFrame(mount);
} else {
  mount();
}
