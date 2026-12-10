import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Notes } from './present/Notes'
import { Presenter } from './present/Presenter'
import { Phone } from './phone/Phone'
import './styles.css'

function Router() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => {
    const on = () => setHash(location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  if (hash.startsWith('#/notes')) return <Notes />
  if (hash.startsWith('#/present')) return <Presenter />
  // Plain paths too (/vibe-talk/present, /vibe-talk/notes), served via 404.html on GitHub Pages.
  const path = location.pathname.replace(/\/+$/, '')
  if (path.endsWith('/notes')) return <Notes />
  if (path.endsWith('/present') || path.endsWith('/presenter')) return <Presenter />
  return <Phone />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router />
  </StrictMode>,
)
