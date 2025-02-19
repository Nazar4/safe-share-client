import { USER_REQUEST_TIMEOUT } from '@/helpers/constants.js'
import api from '@/services/api.js'
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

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

  function currentUserPresent() {
    return new Promise((resolve) => {
      const unwatch = watch(
        user,
        () => {
          unwatch()
          resolve(!!user.value)
        },
        { once: true, flush: 'sync' }
      )

      setTimeout(() => resolve(!!user.value), USER_REQUEST_TIMEOUT)
    })
  }

  function setAccessToken(accessToken) {
    return localStorage.setItem('accessToken', accessToken)
  }

  async function requestLogin(email, password) {
    return handleLogin(email, password)
  }

  async function requestLogout() {
    try {
      await api.post('/auth/logout', null, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true
      })
    } catch (err) {
      console.error(err)
    } finally {
      clearAuth()
    }
  }

  async function requestCurrentUser() {
    try {
      let { data } = await api.get('/auth/me')

      setCurrentUser(data)
    } catch (err) {
      clearAuth()
      throw err
    }
  }

  async function requestRefreshAccessToken() {
    try {
      const response = await api.get('/auth/refresh', { withCredentials: true })
      if (response) {
        setAccessToken(response.data.accessToken)
      }
    } catch (err) {
      clearAuth()
      throw err
    }
  }

  async function handleLogin(email, password) {
    try {
      const { data } = await api.post('/auth/login', {
        email,
        password
      })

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
    requestRefreshAccessToken,
    requestLogout,
    currentUserPresent
  }
})
