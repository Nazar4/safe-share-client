<template>
  <Dialog
    v-model:visible="visible"
    modal
    :draggable="false"
    header="Access Resource Password"
    v-bind="$attrs"
    @hide="handleHide"
  >
    <div class="access-dialog">
      <div>
        <p>Before you can access this resource, you need to first provide a password.</p>
      </div>
      <Divider :pt:root="{ class: 'margin-block-100', style: { opacity: '0.5' } }" />
      <div class="access-dialog-password">
        <label for="password">Password</label>
        <Password
          v-model.trim="resourcePassword"
          name="password"
          type="password"
          placeholder="Enter resource password"
          :feedback="false"
          require
          toggleMask
          fluid
        />
      </div>
      <Message v-if="invalidPassword" severity="error" variant="simple">
        The password you entered is incorrect. Please, try again.
      </Message>
    </div>
    <template #footer>
      <Button label="Cancel" severity="secondary" @click="handleCancel" />
      <Button label="Confirm" severity="primary" :disabled="!resourcePassword" @click="handleVerifyPassword" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, defineExpose } from 'vue'
import { Button, Dialog, Divider, Message, Password } from 'primevue'

const visible = ref(false)
const resourcePassword = ref('')
const invalidPassword = ref(false)
const dialogController = { resolve: null, reject: null }

function show(config = {}) {
  visible.value = true
  invalidPassword.value = config.invalidPassword

  let { promise, resolve, reject } = Promise.withResolvers()
  dialogController.resolve = resolve
  dialogController.reject = reject
  return promise
}

function hide() {
  dialogController.resolve?.(resourcePassword.value)
  resetState()
}

async function handleVerifyPassword() {
  dialogController.resolve?.(resourcePassword.value)
  resetState()
}

function handleCancel() {
  hide()
}

function handleHide() {
  hide()
}

function resetState() {
  visible.value = false
  resourcePassword.value = ''
  invalidPassword.value = false
  dialogController.resolve = null
  dialogController.reject = null
}

defineExpose({
  show,
  hide
})
</script>

<style scoped lang="css">
.access-dialog {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-size-300);
  margin-bottom: var(--ss-size-300);

  .access-dialog-password {
    width: 100%;
    display: flex;
    flex-flow: column wrap;
    gap: var(--ss-size-300);
  }
}
</style>
