import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LazyMotion, MotionConfig, domMax } from './lib/motion';
import { AppStoreProvider } from './context/AppStore';
import App from './App';
import './index.css';

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/ielts8/sw.js', { scope: '/ielts8/' })
      .catch(() => {
        // Ignore registration errors in restricted/private environments
      });
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LazyMotion features={domMax}>
      <MotionConfig reducedMotion="user">
        <AppStoreProvider>
          <App />
        </AppStoreProvider>
      </MotionConfig>
    </LazyMotion>
  </StrictMode>
);
