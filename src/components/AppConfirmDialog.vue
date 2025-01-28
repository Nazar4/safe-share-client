<template>
  <ConfirmDialog :group="$props.group" :draggable="$props.draggable" v-bind="$attrs">
    <template #message="slotProps">
      <div class="dialog-body">
        <i :class="slotProps.message.icon" class="dialog-body__icon"></i>
        <p class="dialog-body__message">{{ slotProps.message.message }}</p>
      </div>
    </template>
    <slot name="icon" />
    <slot name="accepticon" />
    <slot name="rejection" />
    <slot name="container" />
  </ConfirmDialog>
</template>

<script setup>
import { ConfirmDialog } from 'primevue'

defineProps({
  group: {
    type: String,
    default: 'global'
  },
  draggable: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.dialog-body {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 18rem;
  gap: var(--ss-size-400);
  border-bottom: 1px solid var(--ss-surface-200);

  .dialog-body__icon {
    font-size: 3.5rem;
    line-height: 1;
    color: var(--ss-primary-color);
  }

  .dialog-body__message {
    text-align: center;
    padding: var(--ss-size-300);
  }
}
</style>
