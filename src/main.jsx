import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router-dom'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
)

// ✅ Register service worker (needed for PWA install prompt)
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js') // sw.js will be in your public/ folder
      .then(reg => console.log('✅ Service Worker registered:', reg))
      .catch(err => console.log('❌ SW registration failed:', err))
  })
}