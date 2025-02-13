import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function signupUser(userData, inviteId = '') {
  const params = new URLSearchParams()
  if (inviteId) {
    params.append('inviteId', inviteId)
  }
  return (await api.post(`${API_PREFIX}/users?${params.toString()}`, userData)).data
}

export async function confirmSignup(token = '') {
  const params = new URLSearchParams({ token })
  return (
    await api.post(`${API_PREFIX}/users/confirm-email?${params.toString()}`, null, {
      headers: { 'Content-Type': 'application/json' }
    })
  ).data
}

export async function updateUserProfile(userId, userData) {
  return (await api.put(`${API_PREFIX}/users/${userId}`, userData)).data
}

export async function requestResetPassword(email) {
  return (await api.post(`${API_PREFIX}/users/request-reset-password`, { email })).data
}

export async function confirmResetPassword(resetData) {
  return (await api.post(`${API_PREFIX}/users/confirm-reset-password`, resetData)).data
}

export async function deleteUserAccount(userId) {
  return (await api.delete(`${API_PREFIX}/users/${userId}`)).data
}
