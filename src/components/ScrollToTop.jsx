import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

// New route → start at the top, unless the URL targets an anchor (#past-events)
export default function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])
  return null
}
