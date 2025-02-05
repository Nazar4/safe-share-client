<template>
  <AuthLayout>
    <Form
      v-slot="$form"
      :resolver="zodResolver(registerSchema)"
      :validateOnValueUpdate="true"
      :validateOnSubmit="true"
      :validateOnBlur="true"
      class="signup-form"
      @submit="onFormSubmit"
    >
      <div class="signup-form-field">
        <label for="email">Email</label>
        <InputText name="email" type="email" placeholder="Enter your email" fluid />
        <Message v-if="$form.email?.invalid" severity="error" size="small" variant="simple">
          {{ $form.email.error?.message }}
        </Message>
      </div>
      <div class="signup-form-field">
        <label for="firstName">First Name</label>
        <InputText name="firstName" type="text" placeholder="Enter your First name" fluid />
        <Message v-if="$form.firstName?.invalid" severity="error" size="small" variant="simple">
          {{ $form.firstName.error?.message }}
        </Message>
      </div>
      <div class="signup-form-field">
        <label for="lastName">Last Name</label>
        <InputText name="lastName" type="text" placeholder="Enter your Last name" fluid />
        <Message v-if="$form.lastName?.invalid" severity="error" size="small" variant="simple">
          {{ $form.lastName.error?.message }}
        </Message>
      </div>
      <div class="signup-form-field">
        <label for="password">Password</label>
        <Password name="password" type="password" placeholder="Enter your password" :feedback="false" toggleMask fluid>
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
import { Button, InputText, Message, Password, Divider } from 'primevue'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { registerSchema } from '@/helpers/schemas.js'
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth.js'
import { RouterLink, useRouter } from 'vue-router'
import AuthLayout from '@/components/AuthLayout.vue'
import { registerUser } from '@/services/user.js'
import { ROUTE_NAME_LOGIN } from '@/router'
import { useNotification } from '@/composables/useNotifications.js'

const loading = ref(false)
const authStore = useAuthStore()
const notifications = useNotification()
const router = useRouter()

// prevent logged in user navigation by explicitly writing URL
if (authStore.isAuthenticated) {
  router.back()
}

async function onFormSubmit(event) {
  if (event.valid) {
    loading.value = true
    try {
      const { email, password, firstName, lastName } = event.values
      await registerUser({ email, password, firstName, lastName })
      event.reset() // reset form inputs
      handleSignup()
    } catch (err) {
      handleError(err.response.data.code)
    }
  }
}

function handleSignup() {
  loading.value = false
  notifications.requestInfo({ type: 'success', code: 'signup-sucess' })
  notifications.requestNotify({ type: 'info', code: 'confirm-signup' })
  // redirect to login page
  return router.push({ name: ROUTE_NAME_LOGIN })
}

function handleError(code) {
  notifications.requestNotify({ type: 'error', code })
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
