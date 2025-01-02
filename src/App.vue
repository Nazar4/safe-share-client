<script setup>
import TheFooter from '@/components/TheFooter.vue'
import TheHeader from '@/components/TheHeader.vue'
import Toast from 'primevue/toast'
import { useAuthStore } from './stores/auth.js'
import { onErrorCaptured, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const error = ref(null)
onErrorCaptured((err) => {
  let errorHandled = false
  if (err.message && err.message === 'Server is not responding.') {
    error.value = 'Server is down😢. Please try again later...'
    errorHandled = true
    router.push('/home')
  }
  return !errorHandled
})

const authStore = useAuthStore()
if (!authStore.user) {
  authStore.requestCurrentUser().catch(() => router.push('/login'))
}
</script>

<template>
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

<style scoped lang="css"></style>
