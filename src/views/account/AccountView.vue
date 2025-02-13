<template>
  <div class="container margin-block-700">
    <div class="account-header">
      <h4 class="account-name">{{ profileName }}</h4>
      <h1 class="fs-700">Profile and Security</h1>
      <Divider />
    </div>
    <div class="account-info">
      <h3 class="fs-500 fw-semi-bold clr-primary-700">Profile</h3>
      <Form
        v-slot="$form"
        :initialValues="user"
        :resolver="zodResolver(profileSchema)"
        :validateOnValueUpdate="true"
        :validateOnSubmit="true"
        class="profile-form"
        @submit="onFormSubmit"
      >
        <Avatar :label="avatarLabel" pt:root:class="profile-avatar" size="xlarge" shape="circle" />
        <FloatLabel variant="in">
          <label for="firstName">First Name</label>
          <InputText name="firstName" type="text" fluid />
          <Message
            v-if="$form.firstName?.invalid"
            severity="error"
            size="small"
            variant="simple"
            pt:content:class="margin-top-200"
          >
            {{ $form.firstName.error?.message }}
          </Message>
        </FloatLabel>
        <FloatLabel variant="in">
          <label for="lastName">Last Name</label>
          <InputText name="lastName" type="text" fluid />
          <Message
            v-if="$form.lastName?.invalid"
            severity="error"
            size="small"
            variant="simple"
            pt:content:class="margin-top-200"
          >
            {{ $form.lastName.error?.message }}
          </Message>
        </FloatLabel>
        <FloatLabel variant="in">
          <label for="email">Email</label>
          <InputText name="email" type="email" variant="filled" fluid disabled />
        </FloatLabel>
        <Button
          type="submit"
          severity="secondary"
          label="Save changes"
          class="profile-form-button"
          size="large"
          raised
          :loading="profileFormLoading"
          :disabled="!isFormModifiedAndValid($form)"
        />
      </Form>
      <Divider />
      <div class="password-reset">
        <h3 class="fs-500 clr-primary-700 fw-semi-bold margin-bottom-400">Change your password</h3>
        <p v-if="resetEmailSent" class="margin-block-400">Email sent! Check your inbox.</p>
        <div v-else>
          <p class="margin-block-500">
            Need a little (password) change? We got you. Just hit the button below and we'll send an email to
            <strong class="clr-primary-500">{{ user.email }}</strong> with a link to change your password.
          </p>
          <Button
            label="Send email"
            severity="info"
            raised
            size="large"
            :disabled="resetEmailLoading"
            @click="handleResetPassword()"
          />
        </div>
      </div>
      <Divider />
      <div class="delete-account">
        <h3 class="fs-500 clr-primary-700 fw-semi-bold margin-bottom-400">Account</h3>
        <div>
          <p class="margin-block-500">
            If you choose to delete your Safe Share account, all your data, settings, and content will be permanently
            lost. This action cannot be undone.
          </p>
          <Button
            label="Delete account"
            severity="danger"
            raised
            size="large"
            :aria-expanded="isConfirmDialogVisible"
            :aria-controls="isConfirmDialogVisible ? 'accountDelete' : null"
            @click="triggerAccountDelete"
          />
        </div>
      </div>
    </div>
    <AppConfirmDialog id="accountDelete" />
  </div>
</template>

<script setup>
import AppConfirmDialog from '@/components/AppConfirmDialog.vue'
import { useConfirmationDialog } from '@/composables/useConfirmationDialog.js'
import { useNotification } from '@/composables/useNotifications.js'
import { profileSchema } from '@/helpers/schemas.js'
import { ROUTE_NAME_LOGIN } from '@/router/index.js'
import { deleteUserAccount, requestResetPassword, updateUserProfile } from '@/services/user.js'
import { useAuthStore } from '@/stores/auth.js'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { Avatar, Button, Divider, FloatLabel, InputText, Message } from 'primevue'
import { computed, ref, toRef } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const notifications = useNotification()
const authStore = useAuthStore()
const user = toRef(authStore, 'user', {})
const profileName = computed(() => {
  if (!user.value) {
    return ''
  }
  return `${user.value.firstName} ${user.value.lastName}`
})
const avatarLabel = computed(() => {
  if (!user.value) {
    return ''
  }
  return `${user.value.firstName.slice(0, 1)}${user.value.lastName.slice(0, 1)}`
})
const profileFormLoading = ref(false)
const resetEmailSent = ref(false)
const resetEmailLoading = ref(false)

function isFormModifiedAndValid(form) {
  const { valid, firstName, lastName } = form
  const isAnyFieldChanged = firstName?.value !== user.value.firstName || lastName?.value !== user.value.lastName
  return valid && isAnyFieldChanged
}

async function onFormSubmit(event) {
  if (event.valid) {
    profileFormLoading.value = true
    try {
      const { firstName, lastName } = event.values
      await updateUserProfile(user.value.id, { firstName, lastName })
      await authStore.requestCurrentUser()
      event.reset()
      handleUpdateProfile()
    } catch (err) {
      handleUpdateProfileError(err.response?.data?.errorCode)
    }
  }
}

function handleUpdateProfile() {
  profileFormLoading.value = false
  notifications.requestInfo({ type: 'success', code: 'update-profile-sucess' })
}

function handleUpdateProfileError(code) {
  profileFormLoading.value = false
  notifications.requestNotify({ type: 'error', code })
}

async function handleResetPassword() {
  try {
    resetEmailLoading.value = true
    await requestResetPassword(user.value.email)
    resetEmailLoading.value = false
    resetEmailSent.value = true
  } catch {
    notifications.requestNotify({ type: 'error', code: 'reset-password-email-error' })
    resetEmailSent.value = false
    resetEmailLoading.value = false
  }
}

const { isConfirmDialogVisible, showConfirmationDialog } = useConfirmationDialog()

function triggerAccountDelete() {
  showConfirmationDialog({
    header: 'Delete account',
    message: 'This action cannot be undone. All your data, settings, and content will be permanently lost.',
    acceptLabel: 'Yes, delete my account',
    accept: async () => {
      try {
        await deleteUserAccount(user.value.id)
        await authStore.requestLogout()
        router.push({ name: ROUTE_NAME_LOGIN })
      } catch (err) {
        console.error(err)
        notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
      }
    }
  })
}
</script>

<style scoped lang="css">
.account-header {
  display: flex;
  flex-flow: column nowrap;
  gap: var(--ss-size-400);
  margin-bottom: var(--ss-size-400);

  .account-name {
    color: var(--ss-primary-600);
    font-size: var(--ss-fs-400);
    padding-bottom: var(--ss-size-300);
    text-transform: uppercase;
  }
}

.account-info {
  display: flex;
  flex-flow: column nowrap;
  gap: var(--ss-size-400);
  align-items: flex-start;
}

.profile-form {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-400);
  width: 700px;

  .profile-avatar {
    text-transform: uppercase;
    margin-bottom: var(--ss-size-200);
  }

  .profile-form-button {
    width: fit-content;
    left: 100%;
    transform: translateX(-100%);
  }
}

.password-reset {
  max-width: 550px;
}

.delete-account {
  max-width: 550px;
}
</style>
