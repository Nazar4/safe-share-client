export const TOAST_LIFETIME = 3000
export const API_PREFIX = '/safe-share/v1'
export const USER_REQUEST_TIMEOUT = 1000

export const INVITE_STATUS_TO_SEVERITY = {
  PENDING: 'warn',
  CANCELED: 'danger',
  ACCEPTED: 'success'
}
export const INVITE_STATUS_TO_PRIORITY = {
  ACCEPTED: 1,
  PENDING: 2,
  CANCELED: 3
}

export const ROLE_TO_SEVERITY = {
  GROUP_ADMIN: 'danger',
  GROUP_MEMBER: 'success',
  USER: 'secondary'
}

export const RENAME_FOLDER = 'RENAME'
export const MOVE_FOLDER = 'MOVE'
export const TYPE_FOLDER = 'Folder'
export const CHUNK_SIZE = 1024 * 1024 * 5 // 5MB
export const ROLE_GROUP_ADMIN = 'GROUP_ADMIN'
export const ROLE_USER = 'USER'
export const STORAGE_TYPES = { SHARED: 'shared', PERSONAL: 'personal' }
