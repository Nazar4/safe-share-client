<template>
  <div class="settings-menu">
    <h3 class="fs-400 clr-primary-700 fw-bold">Account</h3>
    <nav class="margin-bottom-500">
      <ul class="settings-menu-list">
        <li class="settings-menu-list-item">
          <i v-if="isActive(ROUTE_NAME_ACCOUNT_SETTINGS)" class="pi pi-angle-left clr-primary-700"></i>
          <RouterLink :to="{ name: ROUTE_NAME_ACCOUNT_SETTINGS }" class="clr-primary-500">
            Profile and security
          </RouterLink>
        </li>
      </ul>
    </nav>
    <h3 class="fs-400 clr-primary-700 fw-bold">Workspace</h3>
    <nav class="margin-bottom-500">
      <ul class="settings-menu-list">
        <li class="settings-menu-list-item">
          <i v-if="isActive(ROUTE_NAME_WORKSPACE_SETTINGS)" class="pi pi-angle-left clr-primary-700"></i>
          <RouterLink :to="{ name: ROUTE_NAME_WORKSPACE_SETTINGS }" class="clr-primary-500">
            Group and members
          </RouterLink>
        </li>
      </ul>
    </nav>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { ROUTE_NAME_ACCOUNT_SETTINGS, ROUTE_NAME_WORKSPACE_SETTINGS } from '@/router/index.js'

const route = useRoute()

const isActive = (routeName) => route.name === routeName
</script>

<style scoped lang="css">
.settings-menu {
  flex-shrink: 0;

  .settings-menu-list {
    list-style: none;

    .settings-menu-list-item {
      width: 100%;
      font-weight: var(--ss-fw-semi-bold);
      cursor: pointer;
      user-select: none;
      padding-block: var(--ss-size-300);
      position: relative;

      > .router-link-active {
        color: var(--ss-primary-700);
      }

      > i {
        position: absolute;
        left: -22px;
        top: 50%;
        transform: translateY(-50%);
      }
    }
  }
}
</style>
