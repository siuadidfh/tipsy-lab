import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import BlindApp from './blind/BlindApp';
import './styles.css';
import './blind.css';
import './bar.css';
import './studio/recipe.css';
import './studio/creator.css';
import './menu/menu.css';

const legacyLab = new URLSearchParams(window.location.search).get('app') === 'lab';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>{legacyLab ? <App /> : <BlindApp />}</React.StrictMode>,
);
