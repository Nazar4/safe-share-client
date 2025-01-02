<template>
  <header>
    <div class="container header-wrapper padding-block-500">
      <!-- Logo and Title -->
      <div class="header-logo-section">
        <img
          id="logo"
          alt="Safe Share logo"
          :src="`/images/safe_share.png`"
          width="50"
          height="50"
          class="header-logo"
        />
        <RouterLink to="/" class="header-logo-text fs-800"> Safe Share </RouterLink>
      </div>

      <!-- Right Section -->
      <div v-if="!authStore.isAuthenticated" class="header-auth">
        <Button as="router-link" :to="{ name: ROUTE_NAME_LOGIN }" label="Log in" size="large" variant="text" />
        <Button as="router-link" :to="{ name: ROUTE_NAME_SIGNUP }" label="Sign up" size="large" />
      </div>

      <div v-else>
        <div class="relative">
          <button
            class="focus:outline-none"
            :class="{
              'ring-2 ring-blue-500': menuVisible,
              'hover:ring-2 hover:ring-gray-300': !menuVisible
            }"
            @click="toggleMenu"
          >
            <i class="pi pi-user text-2xl text-gray-800"></i>
          </button>

          <Menu
            v-if="menuVisible"
            :model="menuItems"
            pt:root:class="absolute right-0 mt-2 w-48 bg-white rounded shadow-md"
          />
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { RouterLink, useRouter } from 'vue-router'
import { Menu, Button } from 'primevue'
import { ROUTE_NAME_LOGIN, ROUTE_NAME_SIGNUP } from '@/router.js'

const authStore = useAuthStore()
const menuVisible = ref(false)

const toggleMenu = () => {
  menuVisible.value = !menuVisible.value
}

const router = useRouter()

const menuItems = [
  {
    label: 'Files',
    icon: 'pi pi-folder',
    command: () => router.push('/files')
  },
  {
    label: 'Invites',
    icon: 'pi pi-envelope',
    command: () => router.push('/invites')
  },
  {
    label: 'Account Settings',
    icon: 'pi pi-cog',
    command: () => router.push('/settings')
  },
  { separator: true },
  {
    label: 'Log out',
    icon: 'pi pi-sign-out',
    command: () => router.push('/logout')
  }
]
</script>

<style scoped>
header {
  background-color: var(--ss-primary-200);
}

.header-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .header-logo-section {
    display: flex;
    align-items: center;

    .header-logo {
      display: block;
    }

    .header-logo-text {
      color: var(--ss-primary-color);

      &:hover {
        color: var(--ss-primary-400);
      }
    }
  }

  .header-auth {
    display: flex;
    gap: 0.75rem;
  }
}
</style>
