import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { loadContent } from './content/store.js';
import './styles.css';

/* Content first, then the app, so nothing flashes or jumps. */
loadContent().then(() => import('./App.jsx')).then(({ default: App }) => {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <App />
    </StrictMode>
  );
});
