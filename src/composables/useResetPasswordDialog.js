import { ref } from 'vue'
import { emailSchema } from '@/helpers/schemas.js'
import { requestResetPassword } from '@/services/user.js'

export function useResetPasswordDialog() {
  const email = ref('')
  const emailError = ref('')
  const dialogVisible = ref(false)
  const sending = ref(false)

  function openDialog() {
    dialogVisible.value = true
  }

  function closeDialog() {
    dialogVisible.value = false
    email.value = ''
    emailError.value = ''
    sending.value = false
  }

  function validateEmail() {
    try {
      emailSchema.parse(email.value)
      emailError.value = ''
    } catch (err) {
      emailError.value = err.errors?.[0]?.message || 'Invalid email.'
      if (!email.value) {
        emailError.value = ''
      }
    }
  }

  async function submitResetPassword() {
    if (!emailError.value) {
      sending.value = true
      return await requestResetPassword(email.value)
    }
  }

  return {
    dialogVisible,
    email,
    emailError,
    sending,
    openDialog,
    closeDialog,
    validateEmail,
    submitResetPassword
  }
}
