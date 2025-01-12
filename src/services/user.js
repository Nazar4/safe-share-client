import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function registerUser(userData) {
  return (await api.post(`${API_PREFIX}/users`, userData)).data
}
