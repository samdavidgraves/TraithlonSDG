import { useCallback, useEffect, useState } from 'react'

/**
 * Hash routing: `#/today`, `#/calendar`, `#/history`.
 *
 * Hash rather than history routing because the app is served as static files
 * from a GitHub Pages subpath — there is no server to rewrite deep paths back
 * to index.html, so `/TraithlonSDG/calendar` would 404. A hash never reaches
 * the server, so every route works on a cold load and as a shared link.
 */
export function useHashRoute(routes, fallback = routes[0]) {
  const read = useCallback(() => {
    const raw = window.location.hash.replace(/^#\/?/, '').split(/[/?]/)[0].toLowerCase()
    return routes.includes(raw) ? raw : fallback
  }, [routes, fallback])

  const [route, setRoute] = useState(read)

  useEffect(() => {
    const onChange = () => setRoute(read())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [read])

  useEffect(() => {
    // Keep the URL honest: stamp a canonical hash on first load, and rewrite an
    // unknown route to the view actually being rendered. replaceState doesn't
    // fire hashchange, so this can't loop, and it adds no back-button history.
    const canonical = `#/${route}`
    if (window.location.hash !== canonical) {
      window.history.replaceState(null, '', canonical)
    }
  }, [route])

  /** Navigating writes the hash; the hashchange listener updates state. */
  const navigate = useCallback((next) => {
    if (`#/${next}` === window.location.hash) return
    window.location.hash = `#/${next}`
  }, [])

  return [route, navigate]
}
