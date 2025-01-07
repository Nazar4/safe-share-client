import { TOAST_LIFETIME } from '@/helpers/constants.js'
import { defineStore } from 'pinia'
import { useToast } from 'primevue'

export const useNotificationStore = defineStore('notification', () => {
  // state
  const severityToSummary = {
    success: 'Success',
    info: 'Information',
    warn: 'Warning',
    error: 'Error',
    secondary: '',
    contrast: ''
  }
  const successMessages = {
    'login-sucess': 'Successfully logged in',
    'signup-sucess': 'Successfully created new account',
    'signup-confirm': 'To confirm registration verify your email, by following the link we have sent you.'
  }
  const errorMessages = {
    INVALID_CREDENTIALS: 'Invalid credentials',
    USER_EXISTS_ERROR: 'User with given email already exists',
    default: 'Server error, Please try again.'
  }
  // // basic info notifies
  // const info = reactive({ type: 'info', message: '' })
  // // sticky notifies
  // const notify = reactive({ type: 'info', message: '' })
  // // for toasts that user has to confirm
  // const confirm = reactive({ type: 'info', message: '' })
  const toast = useToast()

  // actions
  function requestInfo(type = 'info', code, title) {
    const message = getMessage(type, code)
    toast.add({
      severity: type,
      summary: title || severityToSummary[type],
      detail: message,
      group: 'tr',
      closable: false,
      life: TOAST_LIFETIME
    })
  }

  function requestNotify(type = 'info', code, title) {
    const message = getMessage(type, code)
    toast.add({
      severity: type,
      summary: title || severityToSummary[type],
      detail: message,
      group: 'tc',
      closable: true
    })
  }

  function requestConfirm(type = 'info', code, title) {
    const message = getMessage(type, code)
    toast.add({
      severity: type,
      summary: title || severityToSummary[type],
      detail: message,
      group: 'tc',
      closable: false
    })
  }

  function getMessage(type, code) {
    let message = successMessages[code]
    if (type === 'error') {
      message = errorMessages[code] || errorMessages['default']
      if (typeof message === 'function') {
        return void message()
      }
    }
    return message
  }

  return {
    requestInfo,
    requestNotify,
    requestConfirm
  }
})
