<template>
  <div class="container margin-block-700">
    <div class="info-support">
      <InfoSupportMenu class="info-support-menu" />
      <div class="info-support-content">
        <div class="info-support-header">
          <slot name="header"></slot>
        </div>
        <slot></slot>
        <div class="info-support-info">
          <slot name="main-content"></slot>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import InfoSupportMenu from './components/InfoSupportMenu.vue'
</script>

<style scoped lang="css">
.info-support {
  display: flex;
  flex-direction: row;
  gap: var(--ss-size-700);
  margin: 0 auto;

  .info-support-menu {
    flex-shrink: 0;
    flex-grow: 0;
  }

  .info-support-content {
    flex-grow: 2;

    .info-support-header {
      margin-bottom: var(--ss-size-400);
      color: var(--ss-primary-700);
    }

    .info-support-info {
      display: flex;
      flex-flow: column nowrap;
      gap: var(--ss-size-400);
      align-items: flex-start;
    }
  }
}
</style>
