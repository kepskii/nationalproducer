import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { UpdatePrompt } from './components/UpdatePrompt';

createRoot(document.getElementById('root')!).render(
  <>
    <App />
    <UpdatePrompt />
  </>
);
