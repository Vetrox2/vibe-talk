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
  if (hash.startsWith('#/present')) return <Presenter />
  if (hash.startsWith('#/notes')) return <Notes />
  return <Phone />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router />
  </StrictMode>,
)
