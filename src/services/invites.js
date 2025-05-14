import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function getInviteById(inviteId) {
  return (await api.get(`${API_PREFIX}/invites/${inviteId}`)).data
}

export async function getInvitesForUser() {
  return (await api.get(`${API_PREFIX}/invites`)).data
}

export async function updateInvite(inviteId, inviteData) {
  return (await api.put(`${API_PREFIX}/invites/${inviteId}`, inviteData)).data
}

export async function resendInvite(inviteId) {
  return (
    await api.post(`${API_PREFIX}/invites/${inviteId}/resend`, null, {
      headers: { 'Content-Type': 'application/json' }
    })
  ).data
}

export async function inviteMember(inviteeEmail, isGeneric = true) {
  return (await api.post(`${API_PREFIX}/invites`, { inviteeEmail, isGeneric })).data
}
