import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// After a deploy, a page that was already open asks for script files that no longer exist.
// Reload once to get the new version; the timestamp stops a reload loop if that does not help.
window.addEventListener('vite:preloadError', event => {
  const last = Number(sessionStorage.getItem('reloaded-at') ?? 0)
  if (Date.now() - last < 30_000) return // let the error boundary explain
  sessionStorage.setItem('reloaded-at', String(Date.now()))
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
