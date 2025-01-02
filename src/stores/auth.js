import { apiRequest, protectedApiRequest } from '@/services/coreApi.js'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  // state
  const user = ref(null)

  // getters
  const isAuthenticated = computed(() => !!user.value)

  // actions
  function setCurrentUser(authUser) {
    user.value = authUser
  }

  function clearAuth() {
    user.value = null
    localStorage.removeItem('accessToken')
  }

  function getAccessToken() {
    return localStorage.getItem('accessToken')
  }

  function setAccessToken(accessToken) {
    return localStorage.setItem('accessToken', accessToken)
  }

  async function requestLogin(email, password) {
    return handleLogin(email, password)
  }

  async function requestLogout() {
    try {
      await protectedApiRequest('/auth/logout')
    } catch (err) {
      console.error(err)
    }
    clearAuth()
  }

  async function requestCurrentUser() {
    const accessToken = getAccessToken()
    try {
      if (!accessToken) {
        await requestReauthenticate()
      }
      const options = {
        method: 'GET',
        headers: new Headers({
          Authorization: `Bearer ${accessToken}`
        })
      }
      let response = await protectedApiRequest('/auth/me', options)
      if (response.status === 401) {
        const refreshed = await requestReauthenticate()
        if (refreshed) {
          options.headers.set('Authorization', `Bearer ${getAccessToken()}`)
          response = await protectedApiRequest('/auth/me', options)
        }
      }

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message)
      }

      setCurrentUser(data)
    } catch (err) {
      clearAuth()
      throw err
    }
  }

  async function requestReauthenticate() {
    let refreshed = false
    try {
      const response = await apiRequest('/auth/refresh', {
        method: 'POST',
        credentials: 'include'
      })
      if (response.ok) {
        const data = await response.json()
        setAccessToken(data.accessToken)
        refreshed = true
      }
    } catch (err) {
      console.error('Could not refresh token', err)
    }
    return refreshed
  }

  async function handleLogin(email, password) {
    try {
      const response = await apiRequest('/auth/login', {
        method: 'POST',
        headers: new Headers({
          'Content-Type': 'application/json'
        }),
        body: JSON.stringify({
          email,
          password
        })
      })
      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message)
      }

      setAccessToken(data.accessToken)
      await requestCurrentUser()
    } catch (err) {
      clearAuth()
      throw err
    }
  }

  return {
    user,
    isAuthenticated,
    requestLogin,
    requestCurrentUser,
    requestLogout
  }
})
