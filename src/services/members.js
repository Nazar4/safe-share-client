import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function getMembersForUser(groupId) {
  return (await api.get(`${API_PREFIX}/groups/${groupId}/members`)).data
}

export async function removeMemberFromGroup(groupId, memberId) {
  return (
    await api.post(`${API_PREFIX}/groups/${groupId}/members/${memberId}/remove`, null, {
      headers: { 'Content-Type': 'application/json' }
    })
  ).data
}

export async function makeMemberGroupAdmin(groupId, memberId) {
  return (
    await api.post(`${API_PREFIX}/groups/${groupId}/members/${memberId}/make-admin`, null, {
      headers: { 'Content-Type': 'application/json' }
    })
  ).data
}
