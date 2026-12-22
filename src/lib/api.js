const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3002/api'
export const getAuthToken = () => localStorage.getItem('sajawat-auth-token') || ''
export async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(getAuthToken() ? { Authorization: `Bearer ${getAuthToken()}` } : {}), ...options.headers },
    body: options.body && typeof options.body !== 'string' ? JSON.stringify(options.body) : options.body,
  })
  const raw = await response.text()
  let data = {}
  try { data = raw ? JSON.parse(raw) : {} } catch { /* Fall back to the HTTP response below. */ }
  if (!response.ok) throw new Error(data.error || `Server request failed (HTTP ${response.status}).${raw && !Object.keys(data).length ? ` ${raw.slice(0, 180)}` : ''}`)
  return data
}
