<template>
  <div class="container full-height auth-wrapper">
    <div>
      <div class="auth-tabs">
        <Button as="router-link" :to="{ name: ROUTE_NAME_LOGIN }" label="Log in" variant="text" />

        <Button as="router-link" :to="{ name: ROUTE_NAME_SIGNUP }" label="Create Account" variant="text" />
      </div>
      <div class="auth-form-wrapper">
        <slot />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ROUTE_NAME_LOGIN, ROUTE_NAME_SIGNUP } from '@/router.js'
import { Button } from 'primevue'
</script>

<style scoped lang="css">
.auth-wrapper {
  display: flex;
  flex-direction: column;
  justify-content: center;

  > div {
    margin: var(--ss-size-700) auto;
    padding: var(--ss-size-600);
    box-shadow: 0 0 10px 1px rgb(0 0 0 / 20%);
    border-radius: var(--ss-border-radius-md);
  }
}

.auth-tabs {
  display: flex;
  justify-content: center;
  margin-bottom: var(--ss-size-300);

  .router-link-active {
    border-bottom: 1px solid var(--ss-primary-color);
    border-radius: 0;

    &:focus-visible {
      border-bottom: none;
    }
  }

  :not(.router-link-active) {
    color: var(--ss-primary-400);
  }
}

.auth-form-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
