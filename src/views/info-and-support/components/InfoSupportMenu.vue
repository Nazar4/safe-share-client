<template>
  <nav>
    <ul class="info-support-menu-list">
      <li v-for="item of navItems" :key="item.name" class="info-support-menu-list-item">
        <RouterLink :to="item.link" class="clr-primary-500">
          {{ item.name }}
        </RouterLink>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { readonly } from 'vue'

const navItems = readonly([
  { name: 'Terms of Service', link: '/info-and-support/service-terms' },
  { name: 'Privacy Policy', link: '/info-and-support/privacy-policy' },
  { name: 'About us', link: '/info-and-support/about-us' }
])
</script>

<style scoped lang="css">
.info-support-menu-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-500);

  .info-support-menu-list-item {
    width: 100%;
    font-weight: var(--ss-fw-semi-bold);
    color: var(--ss-primary-500);
    cursor: pointer;
    user-select: none;

    > a:focus-visible,
    a:hover {
      color: var(--ss-primary-800);
      transition: color linear 0.25s;
    }

    > .router-link-active {
      color: var(--ss-primary-800);
    }
  }
}
</style>
