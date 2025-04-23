<template>
  <div class="container margin-block-700">
    <div class="settings">
      <div class="settings-content">
        <!-- do not need router-view as we are already explicitly using SettingsLayout 
        in each view to be able to pass slot content -->
        <!-- <router-view> -->
        <!-- </router-view> -->
        <div class="settings-header">
          <slot name="header"></slot>
        </div>
        <slot></slot>
        <div class="settings-info">
          <slot name="main-content"></slot>
        </div>
      </div>
      <SettingsMenu />
    </div>
  </div>
</template>

<script setup>
import SettingsMenu from '@/views/account/components/SettingsMenu.vue'
</script>

<style scoped lang="css">
.settings {
  display: flex;
  flex-direction: row;
  gap: var(--ss-size-700);
  margin: 0 auto;

  .settings-content {
    flex-grow: 2;

    .settings-header {
      display: flex;
      flex-flow: column nowrap;
      gap: var(--ss-size-400);
      margin-bottom: var(--ss-size-400);
    }

    .settings-info {
      display: flex;
      flex-flow: column nowrap;
      gap: var(--ss-size-400);
      align-items: flex-start;
    }
  }
}
</style>
