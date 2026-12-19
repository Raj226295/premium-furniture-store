export const ADMIN_SESSION_KEY = 'sajawat-admin-session'

// Demo-only client-side credentials. Real admin authentication must be checked on a server.
const ADMIN_EMAIL = 'rvardhan@rku.ac.in'
const ADMIN_PASSWORD = 'rvardhan692'

export function isAdminCredential(identifier, password) {
  return identifier.trim().toLowerCase() === ADMIN_EMAIL && password.trim() === ADMIN_PASSWORD
}

export function startAdminSession() {
  sessionStorage.setItem(ADMIN_SESSION_KEY, 'active')
}
