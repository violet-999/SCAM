import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// ==========================================
// DISABLE BROWSER POPUPS GLOBALLY
// ==========================================
// This overrides the native browser alert and confirm.
// Instead of showing an ugly popup, it logs to the console.
window.alert = (msg) => console.log("🔕 Alert Intercepted:", msg);

window.confirm = (msg) => {
  console.log("🔕 Confirm Intercepted:", msg);
  return true; // Automatically clicks "OK"
};

// ==========================================
// RENDER APP
// ==========================================
ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)