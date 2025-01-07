<script setup>
import TheFooter from '@/components/TheFooter.vue'
import TheHeader from '@/components/TheHeader.vue'
import Toast from 'primevue/toast'
import { onErrorCaptured, ref } from 'vue'
import { useRouter } from 'vue-router'
import { isAxiosError } from 'axios'
import { useAuthStore } from './stores/auth.js'
import { useNotificationStore } from './stores/notifications.js'

const router = useRouter()

const error = ref(null)
const loading = ref(true)

onErrorCaptured((err) => {
  let errorHandled = false
  console.error(err)
  if (err.message && isAxiosError(err)) {
    error.value = 'Server is down😢. Please try again later...'
    errorHandled = true
    router.push('/home')
  } else {
    useNotificationStore().requestNotify('error')
  }
  return !errorHandled
})

const authStore = useAuthStore()
if (!authStore.user) {
  authStore
    .requestCurrentUser()
    .catch((err) => {
      if (err.status === 500 && !err.response?.data) {
        error.value = 'Server is down😢. Please try again later...'
      }
    })
    .finally(() => (loading.value = false))
}
</script>

<template>
  <template v-if="!loading">
    <TheHeader />
    <main>
      <RouterView v-slot="{ Component }">
        <template v-if="Component">
          <h2 v-if="error" class="center-items padding-block-700 clr-primary-600">{{ error }}</h2>
          <Suspense v-else>
            <template #default>
              <component :is="Component"></component>
            </template>

            <template #fallback> Loading... </template>
          </Suspense>
        </template>
      </RouterView>
      <Toast position="top-right" group="tr" />
      <Toast position="top-center" group="tc" />
    </main>
    <TheFooter />
  </template>
</template>

<style scoped lang="css"></style>
