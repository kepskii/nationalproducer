import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { UpdatePrompt } from './components/UpdatePrompt';
import { LanguageProvider } from './i18n';
import { ErrorBoundary } from './components/ErrorBoundary';

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <LanguageProvider>
      <App />
      <UpdatePrompt />
    </LanguageProvider>
  </ErrorBoundary>
);
