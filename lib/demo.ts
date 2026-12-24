// Set by /demo. It only opens the paths below to visitors without a session.
// It never signs anyone in, so it cannot reach account data.
export const DEMO_COOKIE = 'tradingship_demo'

const DEMO_PAGES = ['/', '/overview', '/chart', '/journal', '/calculator', '/analyzer', '/statistics']
const DEMO_APIS = ['/api/price', '/api/chart']

export function isDemoPath(path: string, method: string): boolean {
  if (DEMO_PAGES.includes(path)) return true
  return method === 'GET' && DEMO_APIS.includes(path)
}
