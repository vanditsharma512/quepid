import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import './index.css'

try {
  if (JSON.parse(localStorage.getItem('quepid.prefs'))?.largeText) document.documentElement.style.fontSize = '17.5px'
} catch {
  /* ignore */
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
