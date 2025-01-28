import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function getResources(personal = true) {
  return (await api.get(`${API_PREFIX}/resources?isPersonal=${personal}`)).data
}

export async function getResourceById(resourceId) {
  return (await api.get(`${API_PREFIX}/resources/${resourceId}`)).data
}

export async function createResource(resourceData) {
  return (await api.post(`${API_PREFIX}/resources`, resourceData)).data
}

export async function updateResource(resourceId, updateResourceData) {
  return (await api.put(`${API_PREFIX}/resources/${resourceId}`, updateResourceData)).data
}

export async function removeResource(resourceId) {
  return (await api.delete(`${API_PREFIX}/resources/${resourceId}`)).data
}
