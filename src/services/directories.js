import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function createDirectory(path, groupId = null) {
  return (await api.post(`${API_PREFIX}/directories`, { path, groupId })).data
}

export async function updateDirectory(type, updateDirectoryData) {
  return (await api.put(`${API_PREFIX}/directories?type=${type}`, updateDirectoryData)).data
}

export async function removeDirectory(directoryPath, groupId = null) {
  return (
    await api.delete(`${API_PREFIX}/directories`, {
      data: { path: directoryPath, groupId },
      headers: { 'Content-Type': 'application/json' }
    })
  ).data
}
