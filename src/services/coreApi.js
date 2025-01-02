const BASE_URL = import.meta.env.VITE_API_URL

export async function apiRequest(endpoint, options = {}) {
  return await fetch(`${BASE_URL}${endpoint}`, options)
}

export async function protectedApiRequest(endpoint, options = {}) {
  const headers = options.headers || new Headers()
  if (!headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${localStorage.getItem('accessToken')}`)
  }

  return await apiRequest(endpoint, { ...options, headers })
}
