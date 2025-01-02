<template>
  <AuthLayout>
    <Form
      v-slot="$form"
      :resolver="zodResolver(loginSchema)"
      :validateOnValueUpdate="true"
      :validateOnSubmit="true"
      class="login-form"
      @submit="onFormSubmit"
    >
      <div class="login-form-field">
        <label for="email">Email</label>
        <InputText name="email" type="text" placeholder="Enter your email" fluid />
        <Message v-if="$form.email?.invalid" severity="error" size="small" variant="simple">
          {{ $form.email.error?.message }}
        </Message>
      </div>
      <div class="login-form-field">
        <label for="password">Password</label>
        <Password
          name="password"
          type="text"
          placeholder="Enter your password"
          :feedback="false"
          toggleMask
          fluid
          required
        />
        <Message v-if="$form.password?.invalid" severity="error" size="small" variant="simple">
          {{ $form.password.error?.message }}
        </Message>
      </div>
      <RouterLink class="password-recovery fs-200" to="/password-recover">Forgot Password?</RouterLink>
      <Button type="submit" severity="secondary" label="Log in" :loading="loading" />
    </Form>
  </AuthLayout>
</template>

<script setup>
import { Form } from '@primevue/forms'
import { Button, InputText, Message, Password } from 'primevue'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { loginSchema } from '@/helpers/schemas.js'
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { useRoute, useRouter } from 'vue-router'
import { useNotificationStore } from '@/stores/notifications.js'
import AuthLayout from '@/components/AuthLayout.vue'

const loading = ref(false)
const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const router = useRouter()
const route = useRoute()

// prevent logged in user navigation by explicitly writing URL
if (authStore.isAuthenticated) {
  router.back()
}

async function onFormSubmit(event) {
  loading.value = true
  if (event.valid) {
    try {
      const { email, password } = event.values
      await authStore.requestLogin(email, password)
      handleLogin(event.reset)
    } catch (err) {
      handleError(err.message)
    }
  }
}

function handleLogin(resetForm) {
  resetForm()
  loading.value = false
  notificationStore.requestInfo('success', 'login-sucess')
  const { redirect } = route.params
  if (redirect) {
    return router.push(redirect)
  }
  return router.push('/')
}

function handleError(message) {
  notificationStore.requestNotify('error', message)
  loading.value = false
}
</script>

<style scoped lang="css">
.login-form {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-400);
  width: 320px;

  .signup-form-field {
    display: flex;
    flex-direction: column;
    gap: var(--ss-size-200);

    > label {
      color: var(--ss-primary-600);
    }
  }

  .password-recovery {
    text-decoration: underline;
    color: var(--ss-primary-500);
    margin-bottom: var(--ss-size-600);
  }
}
</style>
