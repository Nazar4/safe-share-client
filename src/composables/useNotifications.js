import { TOAST_LIFETIME } from '@/helpers/constants.js'
import { useToast } from 'primevue'

export function useNotification() {
  // Mappings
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
    'invitation-send-success': (email) => `Successfully sent invitation to: ${email}`,
    'invitation-already-sent': (email) => `The user with this email: ${email} was already invited`,
    'invitation-cancel-success': (email) => `Canceled invitation to: ${email}`,
    'invitation-resend-success': (email) => `Successfully resent invitation to: ${email}`,
    'reset-password-sucess': 'Successfully reset password. You can now login with your new password.',
    'reset-password-email-success': 'You have been sent an email with a link to change password.',
    'signup-sucess': 'Successfully created new account',
    'signup-confirm':
      'To confirm registration verify your email by following the link we sent you in registration email.',
    'create-folder-sucess': (name) => `Successfully created folder with name "${name}"`,
    'rename-resource-success': (oldPath, newPath) => `Successfully moved from "${oldPath}" to "${newPath}"`,
    'move-resource-success': (oldName, newName) => `Successfully renamed "${oldName}" to "${newName}"`,
    'toggle-resource-encrypt-success': (name, encrypted = true) =>
      `Successfully ${encrypted ? 'encrypted' : 'decrypted'} resource with name: ${name}`,
    'copylink-resource-success': 'Successfully added resource link to clipboard',
    'copykey-resource-success': 'Successfully added resource key to clipboard',
    'copy-resource-success': (name) => `Successfully uploaded resource ${name} to your personal storage`,
    'remove-resource-sucess': (type, name) => `Successfully removed ${type}: "${name}"`,
    'upload-resource-sucess': (name) => `Successfully uploaded file "${name}"`,
    'update-profile-sucess': 'Successfully updated profile',
    'create-group-sucess': (groupName) => `Successfully created group: ${groupName}`,
    'remove-member-sucess': (email) => `Successfully removed member with email: ${email} from workspace`,
    'make-admin-member-sucess': (email) => `Successfully changed admin rights to member with email: ${email}`,
    'share-resource-success': (recepientEmail) => `Successfully sent email with files to: ${recepientEmail}`
  }
  const errorMessages = {
    INVALID_CREDENTIALS: 'Invalid credentials',
    ENTITY_EXISTS_ERROR: 'User with given email already exists',
    FILE_UPLOAD_ERROR: 'There was an error during file upload... Please try again later.',
    DOWNLOAD_ERROR: 'There was an error during download... Please try again later.',
    REPEAT_PASSWORD_ERROR: 'Please, use a different password from the one you used before.',
    COPY_ERROR: 'Could not copy resource to your storage. Please try again later.',
    'reset-password-email-error': 'Could not send email to reset password. Please try again later.',
    'reset-password-error': 'Could not send email to reset password. Please try again later.',
    'remove-member-error': (email) => `Could not remove member with email: ${email}. Please try again later.`,
    'make-admin-member-error': (email) =>
      `Could not change admin rights to member with email: ${email}. Please try again later.`,
    default: 'Server error. Please try again.'
  }

  const toast = useToast()

  // Helpers
  const getMessage = (type, code, args) => {
    let message = undefined
    if (typeof successMessages[code] === 'function') {
      message = successMessages[code](...args)
    } else {
      message = successMessages[code]
    }
    if (type === 'error') {
      message = typeof errorMessages[code] === 'function' ? errorMessages[code](...args) : errorMessages[code]
      message ||= errorMessages.default
    }
    return message
  }

  // Methods
  const requestInfo = ({ type = 'info', code, title }, ...args) => {
    const message = getMessage(type, code, args)
    toast.add({
      severity: type,
      summary: title || severityToSummary[type],
      detail: message,
      group: 'tr',
      closable: false,
      life: TOAST_LIFETIME
    })
  }

  const requestNotify = ({ type = 'info', code, title }, ...args) => {
    const message = getMessage(type, code, args)
    toast.add({
      severity: type,
      summary: title || severityToSummary[type],
      detail: message,
      group: 'tc',
      closable: true
    })
  }

  const requestConfirm = ({ type = 'info', code, title }, ...args) => {
    const message = getMessage(type, code, args)
    toast.add({
      severity: type,
      summary: title || severityToSummary[type],
      detail: message,
      group: 'tc',
      closable: false
    })
  }

  return {
    requestInfo,
    requestNotify,
    requestConfirm
  }
}
