import { ref } from 'vue'
import { inviteSchema } from '@/helpers/schemas.js'
import { inviteMember } from '@/services/invites.js'

export function useInviteMemberDialog() {
  const email = ref('')
  const emailError = ref('')
  const inviteDialogVisible = ref(false)
  const isGeneric = ref(false)
  const sending = ref(false)

  function openDialog() {
    inviteDialogVisible.value = true
  }

  function closeDialog() {
    inviteDialogVisible.value = false
    email.value = ''
    emailError.value = ''
    isGeneric.value = false
    sending.value = false
  }

  function validateEmail() {
    try {
      inviteSchema.parse(email.value)
      emailError.value = ''
    } catch (err) {
      emailError.value = err.errors?.[0]?.message || 'Invalid email.'
      if (!email.value) {
        emailError.value = ''
      }
    }
  }

  async function submitInvite(group) {
    if (!emailError.value) {
      if (!group && !isGeneric.value) {
        isGeneric.value = true
        return
      }
      sending.value = true
      return await inviteMember(email.value, isGeneric.value)
    }
  }

  return {
    inviteDialogVisible,
    email,
    emailError,
    isGeneric,
    sending,
    openDialog,
    closeDialog,
    validateEmail,
    submitInvite
  }
}
