import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
  adapter: 'fetch'
})

async function refreshAccessToken() {
  let accessToken = undefined
  try {
    const response = await api.get('/auth/refresh', { withCredentials: true })
    if (response) {
      localStorage.setItem('accessToken', response.data.accessToken)
      accessToken = response.data.accessToken
    }
    return accessToken
  } catch (err) {
    console.error('Could not refresh token', err)
    throw err
  }
}

api.interceptors.request.use(
  (config) => {
    if (config.data && !config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json'
    } else if (!config.data) {
      delete config.headers['Content-Type']
    }

    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken')
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
  {
    synchronous: true
    // have to configure it to only include Authorization header when needed
    // runWhen: (config) => config.
  }
)

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (error.response.status === 401 && !originalRequest._retry && originalRequest.url !== '/auth/refresh') {
      originalRequest._retry = true

      try {
        const newAccessToken = await refreshAccessToken()
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`
        return api(originalRequest)
      } catch (err) {
        console.error('Failed to refresh token', err)
      }
    }

    return Promise.reject(error)
  }
)

export default api
