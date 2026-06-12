// ============================================================================
// Main entry point
// ----------------------------------------------------------------------------
// This is the first JavaScript file that runs. It imports our App component
// and mounts it into the <div id="root"></div> from index.html.
// ============================================================================

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css'; // Tailwind directives - must be imported once at the top level

// React 18's createRoot API is the modern way to render a React app
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
