import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function getUserGroup(userId) {
  return (await api.get(`${API_PREFIX}/groups/${userId}`)).data
}

export async function createGroup(groupData) {
  return (await api.post(`${API_PREFIX}/groups`, groupData)).data
}

export async function updateUserGroup(groupId, groupData) {
  return (await api.put(`${API_PREFIX}/groups/${groupId}`, groupData)).data
}
