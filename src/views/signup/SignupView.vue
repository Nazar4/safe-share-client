<template>
  <AuthLayout>
    <Form
      v-slot="$form"
      :resolver="zodResolver(registerSchema)"
      :validateOnMount="false"
      :validateOnBlur="false"
      :validateOnValueUpdate="true"
      :validateOnSubmit="true"
      class="signup-form"
      @submit="onFormSubmit"
    >
      <div class="signup-form-field">
        <label for="email">Email</label>
        <InputText name="email" type="text" placeholder="Enter your email" fluid />
        <Message v-if="$form.email?.invalid" severity="error" size="small" variant="simple">
          {{ $form.email.error?.message }}
        </Message>
      </div>
      <div class="signup-form-field">
        <label for="firstName">First Name</label>
        <InputText name="firstName" type="text" placeholder="Enter your First Name" fluid />
        <Message v-if="$form.firstName?.invalid" severity="error" size="small" variant="simple">
          {{ $form.firstName.error?.message }}
        </Message>
      </div>
      <div class="signup-form-field">
        <label for="lastName">Last Name</label>
        <InputText name="lastName" type="text" placeholder="Enter your Last Name" fluid />
        <Message v-if="$form.lastName?.invalid" severity="error" size="small" variant="simple">
          {{ $form.lastName.error?.message }}
        </Message>
      </div>
      <div class="signup-form-field">
        <label for="password">Password</label>
        <Password
          name="password"
          type="text"
          placeholder="Enter your password"
          :feedback="false"
          toggleMask
          fluid
          required
        >
          <template #header>
            <div class="font-semibold text-xm mb-4">Pick a password</div>
          </template>
          <template #footer>
            <Divider />
            <ul class="pl-2 ml-2 my-0 leading-normal">
              <li>Minimum 8 characters</li>
              <li>At least one lowercase(a-z)</li>
              <li>At least one uppercase(A-Z)</li>
              <li>At least one numeric(0-9)</li>
              <li>At least one special character(like #$%!)</li>
            </ul>
          </template>
        </Password>
        <Message v-if="$form.password?.invalid" severity="error" size="small" variant="simple">
          {{ $form.password.error?.message }}
        </Message>
      </div>
      <div class="signup-form-field">
        <label for="repeatPassword">Repeat Password</label>
        <Password
          name="repeatPassword"
          type="text"
          placeholder="Repeat your password"
          :feedback="false"
          toggleMask
          fluid
          required
        />
        <Message v-if="$form.repeatPassword?.invalid" severity="error" size="small" variant="simple">
          {{ $form.repeatPassword.error?.message }}
        </Message>
      </div>
      <div>
        By creating an account, you agree to our
        <RouterLink class="password-recovery fs-200" to="/password-recover">Terms of Service</RouterLink> and
        <RouterLink class="password-recovery fs-200" to="/password-recover">Privacy & Cookie Statement</RouterLink>.
      </div>
      <Button type="submit" severity="secondary" label="Create account" :loading="loading" />
    </Form>
  </AuthLayout>
</template>

<script setup>
import { Form } from '@primevue/forms'
import { Button, InputText, Message, Password } from 'primevue'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { registerSchema } from '@/helpers/schemas.js'
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { RouterLink, useRoute, useRouter } from 'vue-router'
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
.signup-form {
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
