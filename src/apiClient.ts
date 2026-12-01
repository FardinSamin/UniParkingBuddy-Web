import { getStaticDemoJson } from './publicDemoApi.ts'

// Local development keeps the existing same-origin /api Vite proxy.
// A deployed static website can instead point to the separately hosted
// UniParkingBuddy FastAPI service, without changing any React pages.
export async function getApiJson(path: string): Promise<unknown> {
  if (!path.startsWith('/api/')) {
    throw new Error('Invalid API route')
  }
  const configuredBase = import.meta.env?.VITE_API_BASE_URL?.trim().replace(/\/+$/, '') ?? ''
  // GitHub Pages cannot run FastAPI. Offer only explicitly labeled offline
  // forecast examples and known lot configurations when the API is unhosted.
  if (!configuredBase && import.meta.env?.VITE_STATIC_DEMO === '1') {
    return getStaticDemoJson(path)
  }
  const endpoint = `${configuredBase}${path}`
  const response = await fetch(endpoint, { headers: { Accept: 'application/json' } })
  if (!response.ok) {
    throw new Error('Backend information is unavailable')
  }
  return response.json() as Promise<unknown>
}
