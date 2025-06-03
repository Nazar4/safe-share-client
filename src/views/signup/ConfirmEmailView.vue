<template>
  <div v-if="!loading" class="confirm-email-page margin-block-600">
    <div v-if="success" class="confirmation-message">
      <i class="pi pi-check-circle status-icon"></i>
      <h1 class="clr-primary-700">Email Confirmed</h1>
      <Message severity="success">
        Your email has been successfully confirmed. You can now log in to your account.
      </Message>
    </div>

    <div v-else class="error-message">
      <i class="pi pi-exclamation-triangle status-icon"></i>
      <h1 class="clr-primary-700">Email Confirmation Failed</h1>
      <Message severity="error">We couldn't confirm your email. Please try again later or contact support.</Message>
      <Button label="Back to Home" as="router-link" severity="secondary" :to="{ name: ROUTE_NAME_HOME }" />
    </div>
  </div>
</template>

<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ref } from 'vue'
import { Button, Message } from 'primevue'
import { ROUTE_NAME_HOME } from '@/router/index.js'
import { useAuthStore } from '@/stores/auth.js'
import { confirmSignup } from '@/services/user.js'

const loading = ref(false)
const success = ref(false)

const router = useRouter()
if (useAuthStore().isAuthenticated) {
  router.back()
}

const route = useRoute()
const token = route.query.token
try {
  loading.value = true
  if (!token) {
    handleError()
  }
  await confirmSignup(token)
  success.value = true
} catch (err) {
  console.error(err)
  handleError()
} finally {
  loading.value = false
}

function handleError() {
  success.value = false
  loading.value = false
}
</script>

<style scoped lang="css">
.confirm-email-page {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}

.confirmation-message,
.error-message {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: var(--ss-size-300);
}

.status-icon {
  color: var(--ss-primary-700);
  font-size: 3.5rem;
}
</style>
