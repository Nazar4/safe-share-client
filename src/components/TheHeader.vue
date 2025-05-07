<template>
  <header>
    <div class="container header-wrapper padding-block-500">
      <!-- Logo and Title -->
      <div class="header-logo-section">
        <img id="logo" alt="Safe Share logo" src="/images/safe_share.svg" width="50" class="header-logo" />
        <RouterLink to="/" class="header-logo-text fs-800"> Safe Share </RouterLink>
      </div>

      <!-- Right Section -->
      <div v-if="!authStore.isAuthenticated" class="header-auth">
        <Button as="router-link" :to="{ name: ROUTE_NAME_LOGIN }" label="Log in" size="large" variant="text" />
        <Button as="router-link" :to="{ name: ROUTE_NAME_SIGNUP }" label="Sign up" size="large" />
      </div>

      <div v-else>
        <div class="header-menu">
          <button class="user-menu-button" aria-haspopup="true" aria-controls="overlay_menu" @click="toggleMenu">
            <i class="pi pi-user user-icon"></i>
            <span class="user-info">
              <span class="fw-bold fs-400">{{ `${user.firstName} ${user.lastName}` }}</span>
              <span class="fs-200">{{ normalizedRole }}</span>
            </span>
          </button>

          <Menu id="overlay_menu" ref="userMenu" :popup="true" :model="menuItems" />
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { computed, ref, toRef, useTemplateRef, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { RouterLink, useRouter } from 'vue-router'
import { Menu, Button } from 'primevue'
import {
  ROUTE_NAME_STORAGE,
  ROUTE_NAME_INVITES,
  ROUTE_NAME_LOGIN,
  ROUTE_NAME_LOGOUT,
  ROUTE_NAME_SIGNUP,
  ROUTE_NAME_WORKSPACE_SETTINGS,
  ROUTE_NAME_ACCOUNT_SETTINGS,
  ROUTE_NAME_MEMBERS
} from '@/router'
import { normalizeRole } from '@/helpers/utils.js'
import { STORAGE_TYPES } from '@/helpers/constants.js'

const authStore = useAuthStore()
const userMenu = useTemplateRef('userMenu')

const toggleMenu = (event) => {
  userMenu.value.toggle(event)
}

const router = useRouter()
const user = toRef(authStore, 'user', {})

const menuItems = ref([
  {
    label: 'Storage',
    icon: 'pi pi-folder',
    command: () => router.push({ name: ROUTE_NAME_STORAGE, query: { type: STORAGE_TYPES.PERSONAL } })
  },
  {
    label: 'Invites',
    icon: 'pi pi-envelope',
    command: () => router.push({ name: ROUTE_NAME_INVITES })
  },
  {
    label: 'Account settings',
    icon: 'pi pi-cog',
    command: () => router.push({ name: ROUTE_NAME_ACCOUNT_SETTINGS })
  },
  {
    label: 'Workspace settings',
    icon: 'pi pi-th-large',
    command: () => router.push({ name: ROUTE_NAME_WORKSPACE_SETTINGS })
  },
  { separator: true },
  {
    label: 'Log out',
    icon: 'pi pi-sign-out',
    command: () => router.push({ name: ROUTE_NAME_LOGOUT })
  }
])

const normalizedRole = computed(() => normalizeRole(user.value?.role?.name))
watch(
  normalizedRole,
  (newRole) => {
    if (newRole === 'Group Admin' && !menuItems.value.find(({ label }) => label === 'Members')) {
      menuItems.value.splice(2, 0, {
        label: 'Members',
        icon: 'pi pi-users',
        command: () => router.push({ name: ROUTE_NAME_MEMBERS })
      })
    } else if (menuItems.value.find(({ label }) => label === 'Members')) {
      menuItems.value.splice(2, 1)
    }
  },
  { immediate: true }
)
</script>

<style scoped lang="css">
header {
  background-color: var(--ss-surface-200);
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
      margin-left: var(--ss-size-300);

      &:hover {
        color: var(--ss-primary-400);
      }
    }
  }

  .header-auth {
    display: flex;
    gap: 0.75rem;
  }

  .header-menu {
    .user-menu-button {
      position: relative;
      overflow: hidden;
      width: 100%;
      border: 0;
      background-color: transparent;
      display: flex;
      align-items: flex-start;
      padding: 0.5rem;
      border-radius: 0;
      cursor: pointer;
      transition: background-color 0.2s ease-in;

      &:hover,
      &:focus-visible {
        background-color: var(--ss-surface-100);
      }
    }

    .user-icon {
      margin-right: 0.5rem;
      margin-block: auto;
      font-size: var(--ss-fs-600);
      color: var(--ss-primary-600);
    }

    .user-info {
      display: inline-flex;
      flex-direction: column;
      align-items: flex-start;
    }
  }
}
</style>
