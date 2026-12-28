import { useSyncExternalStore } from 'react'

// The open screen lives in the URL (after #), so a reload, a bookmark or the Back button lands on the same place.
export type Route = { name: 'map'; act: string | null } | { name: 'lesson'; id: string } | { name: 'incident'; id: string } | { name: 'journal' } | { name: 'standup' }

export function parseRoute(hash: string): Route {
  const [name, id] = hash.replace(/^#\/?/, '').split('/')
  if ((name === 'lesson' || name === 'incident') && id) return { name, id }
  if (name === 'journal' || name === 'standup') return { name }
  return { name: 'map', act: (name === 'map' && id) || null }
}

export function goTo(r: Route) {
  window.location.hash = r.name === 'map' ? (r.act ? `/map/${r.act}` : '/') : 'id' in r ? `/${r.name}/${r.id}` : `/${r.name}`
}

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}
export function useHash(): string {
  return useSyncExternalStore(subscribe, () => window.location.hash)
}
