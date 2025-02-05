import { API_PREFIX } from '@/helpers/constants.js'
import api from './api.js'

export async function getDirectories(groupId) {
  const queryParams = new URLSearchParams()
  if (groupId) {
    queryParams.append('groupId', groupId)
  }
  return (await api.get(`${API_PREFIX}/directories?${queryParams.toString()}`)).data
}

export async function createDirectory(path, groupId) {
  return (await api.post(`${API_PREFIX}/directories`, { path, groupId })).data
}

export async function updateDirectory(type, updateData) {
  const queryParams = new URLSearchParams({ type })
  return (await api.put(`${API_PREFIX}/directories?${queryParams.toString()}`, updateData)).data
}

export async function removeDirectory(path, groupId) {
  return (
    await api.delete(`${API_PREFIX}/directories`, {
      data: { path, groupId },
      headers: { 'Content-Type': 'application/json' }
    })
  ).data
}

export async function downloadDirectory(path, groupId) {
  const queryParams = new URLSearchParams({ path })
  if (groupId) {
    queryParams.append('groupId', groupId)
  }

  const response = await api.get(`${API_PREFIX}/directories/download?${queryParams.toString()}`, {
    responseType: 'blob'
  })

  const contentDisposition = response.headers['content-disposition']
  let filename = 'archive.tar.gz'

  if (contentDisposition) {
    const utf8FilenameMatch = contentDisposition.match(/filename\*=UTF-8''(.+)/)
    const asciiFilenameMatch = contentDisposition.match(/filename="(.+?)"/)

    if (utf8FilenameMatch) {
      filename = decodeURIComponent(utf8FilenameMatch[1])
    } else if (asciiFilenameMatch) {
      filename = asciiFilenameMatch[1]
    }
  }

  const blobUrl = window.URL.createObjectURL(response.data)
  const a = document.createElement('a')
  a.href = blobUrl
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)

  window.URL.revokeObjectURL(blobUrl)
}
