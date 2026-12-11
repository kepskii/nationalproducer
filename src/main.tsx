import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { UpdatePrompt } from './components/UpdatePrompt';
import { LanguageProvider } from './i18n';

createRoot(document.getElementById('root')!).render(
  <LanguageProvider>
    <App />
    <UpdatePrompt />
  </LanguageProvider>
);
