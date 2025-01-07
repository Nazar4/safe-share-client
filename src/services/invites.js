import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function getInvitesForUser() {
  return await api.get(`${API_PREFIX}/invites`)
}
