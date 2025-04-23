<template>
  <div class="reset-password-page margin-block-600">
    <div class="reset-password-description">
      <p>Set a new password that's long, strong, and memorable.</p>
      <p v-if="user" class="margin-top-200">
        <strong>{{ user.email }}</strong>
      </p>
    </div>
    <Form
      v-slot="$form"
      :initialValues="{ password: '', repeatPassword: '' }"
      :resolver="zodResolver(resetPasswordSchema)"
      :validateOnValueUpdate="true"
      :validateOnSubmit="true"
      class="reset-password-form"
      @submit="onFormSubmit"
    >
      <div class="form-field">
        <Password
          name="password"
          type="password"
          placeholder="New password"
          :modelValue="$form.password?.value"
          :feedback="false"
          toggleMask
          fluid
        />
        <Message v-if="$form.password?.invalid" severity="error" size="small" variant="simple">
          {{ $form.password.error?.message }}
        </Message>
      </div>
      <div class="form-field">
        <Password
          name="repeatPassword"
          type="text"
          placeholder="Confirm new password"
          :modelValue="$form.repeatPassword?.value"
          :feedback="false"
          toggleMask
          fluid
        />
        <Message v-if="$form.repeatPassword?.invalid" severity="error" size="small" variant="simple">
          {{ $form.repeatPassword.error?.message }}
        </Message>
      </div>
      <Button type="submit" severity="secondary" label="Save new password" :loading="loading" />
    </Form>
  </div>
</template>

<script setup>
import { Form } from '@primevue/forms'
import { Button, Message, Password } from 'primevue'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { resetPasswordSchema } from '@/helpers/schemas.js'
import { ref, toRef } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { useRoute, useRouter } from 'vue-router'
import { useNotification } from '@/composables/useNotifications.js'
import { confirmResetPassword } from '@/services/user.js'
import { ROUTE_NAME_LOGIN } from '@/router/index.js'

const loading = ref(false)
const authStore = useAuthStore()
const user = toRef(authStore, 'user', {})
const notifications = useNotification()
const router = useRouter()
const route = useRoute()
const resetToken = route.query.token

if (!resetToken) {
  router.back()
}

async function onFormSubmit(event) {
  if (event.valid) {
    loading.value = true
    try {
      const { password, repeatPassword } = event.values
      await confirmResetPassword({ resetToken, password, repeatPassword })
      if (authStore.isAuthenticated) {
        await authStore.requestLogout()
      }
      handleResetPassword()
      event.reset()
    } catch (err) {
      handleError(err.response?.data?.errorCode)
    }
  }
}

function handleResetPassword() {
  loading.value = false
  notifications.requestInfo({ type: 'success', code: 'reset-password-sucess' })
  return router.push({ name: ROUTE_NAME_LOGIN })
}

function handleError(code) {
  notifications.requestNotify({ type: 'error', code: code || 'reset-password-error' })
  loading.value = false
}
</script>

<style scoped lang="css">
.reset-password-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;

  .reset-password-description {
    color: var(--ss-primary-600);
    text-align: center;
    padding-block: var(--ss-size-500);
    width: 320px;
  }

  .reset-password-form {
    display: flex;
    flex-direction: column;
    gap: var(--ss-size-400);
    width: 320px;

    .form-field {
      display: flex;
      flex-direction: column;
      gap: var(--ss-size-200);
    }
  }
}
</style>
