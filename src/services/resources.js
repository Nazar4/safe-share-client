import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function getResources(personal = true) {
  return (await api.get(`${API_PREFIX}/resources?isPersonal=${personal}`)).data
}

export async function getResourceById(resourceId) {
  return (await api.get(`${API_PREFIX}/resources/${resourceId}`)).data
}

export async function getResourceByUuid(resourceId, password) {
  const params = new URLSearchParams()
  if (password) {
    params.append('password', password)
  }
  return (await api.get(`${API_PREFIX}/resources/public/${resourceId}?${params.toString()}`)).data
}

export async function shareResources(resourcesIds, shareData) {
  return (await api.post(`${API_PREFIX}/resources/public/share`, { ...shareData, resourcesIds })).data
}

export async function copyResourceToAccount(resourceId) {
  return (
    await api.post(`${API_PREFIX}/resources/public/${resourceId}/copy`, null, {
      headers: { 'Content-Type': 'application/json' }
    })
  ).data
}

export async function createResource(resourceData) {
  return (await api.post(`${API_PREFIX}/resources`, resourceData)).data
}

export async function downloadFile(resourceId) {
  const response = await api.get(`${API_PREFIX}/resources/${resourceId}/download`, {
    responseType: 'blob'
  })

  const contentDisposition = response.headers['content-disposition']
  let filename = 'downloaded.tmp'

  if (contentDisposition) {
    const utf8FilenameMatch = contentDisposition.match(/filename\*=UTF-8''(.+)/)
    const asciiFilenameMatch = contentDisposition.match(/filename="(.+?)"/)

    if (utf8FilenameMatch) {
      filename = decodeURIComponent(utf8FilenameMatch[1])
    } else if (asciiFilenameMatch) {
      filename = asciiFilenameMatch[1]
    }
  }

  const blobUrl = window.URL.createObjectURL(new Blob([response.data]))
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)

  window.URL.revokeObjectURL(blobUrl)
}

export async function uploadFile(resourceId, formData) {
  return (
    await api.post(`${API_PREFIX}/resources/${resourceId}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  ).data
}

export async function updateResource(resourceId, updateResourceData) {
  return (await api.put(`${API_PREFIX}/resources/${resourceId}`, updateResourceData)).data
}

export async function removeResource(resourceId) {
  return (await api.delete(`${API_PREFIX}/resources/${resourceId}`)).data
}
