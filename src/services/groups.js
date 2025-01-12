import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function getUserGroup(userId) {
  return (await api.get(`${API_PREFIX}/groups/${userId}`)).data
}
