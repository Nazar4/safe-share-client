<template>
  <AuthLayout>
    <Form
      v-slot="$form"
      :resolver="zodResolver(loginSchema)"
      :validateOnSubmit="true"
      :validateOnValueUpdate="false"
      :validateOnBlur="true"
      class="login-form"
      @submit="onFormSubmit"
    >
      <div class="login-form-field">
        <label for="email">Email</label>
        <InputText name="email" type="email" placeholder="Enter your email" fluid />
        <Message v-if="$form.email?.invalid" severity="error" size="small" variant="simple">
          {{ $form.email.error?.message }}
        </Message>
      </div>
      <div class="login-form-field">
        <label for="password">Password</label>
        <Password
          name="password"
          type="password"
          placeholder="Enter your password"
          :feedback="false"
          toggleMask
          fluid
        />
        <Message v-if="$form.password?.invalid" severity="error" size="small" variant="simple">
          {{ $form.password.error?.message }}
        </Message>
      </div>
      <Button class="password-recovery" label="Forgot Password?" variant="link" @click="openDialog" />
      <Button type="submit" severity="secondary" label="Log in" :loading="loading" />
    </Form>
    <Dialog
      v-model:visible="dialogVisible"
      modal
      :draggable="false"
      header="Reset your password"
      :style="{ width: '25rem' }"
      @hide="closeDialog"
    >
      <div>
        <p class="margin-bottom-400">We'll send you instructions to reset your password and get you back on track.</p>
        <InputText
          v-model="email"
          type="email"
          placeholder="Email"
          autocomplete="off"
          :class="{ 'input-invalid': emailError }"
          fluid
          @input="validateEmail"
        />
        <Message v-if="emailError" severity="error" size="small" variant="simple">
          {{ emailError }}
        </Message>
      </div>
      <template #footer>
        <Button label="Cancel" severity="secondary" autofocus :disabled="sending" @click="closeDialog" />
        <Button
          label="Email me"
          severity="primary"
          :disabled="!!emailError || !email || sending"
          @click="handleResetPassword"
        />
      </template>
    </Dialog>
  </AuthLayout>
</template>

<script setup>
import { Form } from '@primevue/forms'
import { Button, Dialog, InputText, Message, Password } from 'primevue'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { loginSchema } from '@/helpers/schemas.js'
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { useRoute, useRouter } from 'vue-router'
import AuthLayout from '@/views/signup/AuthLayout.vue'
import { ROUTE_NAME_HOME } from '@/router'
import { useNotification } from '@/composables/useNotifications.js'
import { useResetPasswordDialog } from '@/composables/useResetPasswordDialog.js'

const loading = ref(false)
const authStore = useAuthStore()
const notifications = useNotification()
const router = useRouter()
const route = useRoute()

// prevent logged in user navigation by explicitly writing URL
if (authStore.isAuthenticated) {
  router.back()
}

async function onFormSubmit(event) {
  if (event.valid) {
    loading.value = true
    try {
      const { email, password } = event.values
      await authStore.requestLogin(email, password)
      handleLogin()
      event.reset() // reset form inputs
    } catch (err) {
      handleError(err.response?.data?.errorCode)
    }
  }
}

function handleLogin() {
  loading.value = false
  notifications.requestInfo({ type: 'success', code: 'login-sucess' })
  const { redirect } = route.query
  if (redirect) {
    return router.push(redirect)
  }
  return router.push({ name: ROUTE_NAME_HOME })
}

function handleError(code) {
  notifications.requestNotify({ type: 'error', code })
  loading.value = false
}

const { dialogVisible, email, emailError, sending, openDialog, closeDialog, validateEmail, submitResetPassword } =
  useResetPasswordDialog()

async function handleResetPassword() {
  try {
    await submitResetPassword()
    closeDialog()
    notifications.requestInfo({ type: 'success', code: 'reset-password-email-success' })
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: 'reset-password-email-error' })
    }
  }
}
</script>

<style scoped lang="css">
.login-form {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-400);
  width: 320px;

  .login-form-field {
    display: flex;
    flex-direction: column;
    gap: var(--ss-size-200);

    > label {
      color: var(--ss-primary-600);
    }
  }

  .password-recovery {
    font-size: var(--ss-fs-200);
    font-weight: var(--ss-fw-regular);
    color: var(--ss-primary-500);
    margin-bottom: var(--ss-size-300);
    padding-left: 0;
    justify-content: flex-start;

    &:hover,
    &:focus,
    &:focus-visible {
      color: var(--ss-primary-700);
    }
  }
}
</style>
