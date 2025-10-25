import React from 'react';
import ReactDOM from 'react-dom/client';

import './index.css';

import AppSFA from './AppSFA';

const rootEl = document.getElementById('root');
if (rootEl) {
  const root = ReactDOM.createRoot(rootEl);
  root.render(
    <React.StrictMode>
      <AppSFA />
    </React.StrictMode>,
  );
}
