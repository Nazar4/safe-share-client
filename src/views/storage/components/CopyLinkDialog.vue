<template>
  <Dialog
    v-model:visible="visible"
    modal
    :draggable="false"
    header="Copy Resource link"
    v-bind="$attrs"
    @hide="handleHide"
  >
    <div class="copylink-dialog">
      <InputText :modelValue="resourceLink" type="url" autocomplete="off" fluid readonly variant="filled" />
      <div class="copylink-dialog-access">
        <span>Access by link</span>
        <Tag
          :icon="`pi ${accessedByLink ? 'pi-check' : 'pi-times'}`"
          :severity="accessedByLink ? 'success' : 'danger'"
          :pt:root="{ style: { 'margin-right': 'auto', 'margin-left': 'var(--ss-size-200)' } }"
        />
        <ToggleSwitch v-model="accessedByLink" />
      </div>
      <Divider :pt:root="{ class: 'margin-block-100', style: { opacity: '0.5' } }" />
      <div class="copylink-dialog-password">
        <div>
          <label for="password">Password</label>
          <Tag
            :icon="`pi ${securedByPassword ? 'pi-check' : 'pi-times'}`"
            :severity="securedByPassword ? 'success' : 'danger'"
            :pt:root="{ style: { 'margin-right': 'auto', 'margin-left': 'var(--ss-size-200)' } }"
          />
          <ToggleSwitch v-model="togglePasswordInput" />
        </div>
        <div v-if="togglePasswordInput" class="create-password">
          <Password
            v-model.trim="resourcePassword"
            name="password"
            type="password"
            :placeholder="securedByPassword ? 'New password?' : 'Enter resource password'"
            :feedback="false"
            :disabled="securedByPassword"
            toggleMask
            fluid
          />
          <div class="create-password-buttons">
            <Button
              v-if="securedByPassword"
              label="Create new password?"
              severity="secondary"
              @click="createNewPassword"
            />
            <Button v-if="securedByPassword" label="Remove password?" severity="secondary" @click="removePassword" />
          </div>
        </div>
      </div>
      <Divider :pt:root="{ class: 'margin-block-100', style: { opacity: '0.5' } }" />
      <div class="copylink-qrcode">
        <div>QR code <i class="pi pi-qrcode"></i></div>
        <VueQrcode
          :value="resourceLink"
          errorCorrectionLevel="L"
          type="image/webp"
          :width="200"
          :color="{ dark: $dt('primary.900').value }"
        />
      </div>
    </div>
    <template #footer>
      <Button label="Cancel" severity="secondary" autofocus @click="handleCancel" />
      <Button label="Copy link" severity="primary" icon="pi pi-link" @click="handleCopyLink" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, defineExpose } from 'vue'
import { Button, Dialog, Divider, InputText, Password, Tag, ToggleSwitch } from 'primevue'
import VueQrcode from 'vue-qrcode'
import { $dt } from '@primevue/themes'

const visible = ref(false)
const entity = ref(null)
const resourceLink = computed(() => `${window.location.href.split('?')[0]}/${entity.value?.resourceId}`)
const accessedByLink = ref(false)
const securedByPassword = ref(false)
const togglePasswordInput = ref(false)
const resourcePassword = ref('')
const dialogController = { resolve: null, reject: null }

function show(config = {}) {
  entity.value = config.entity
  accessedByLink.value = entity.value?.publicAccess
  securedByPassword.value = entity.value?.securedByPassword
  visible.value = true

  let { promise, resolve, reject } = Promise.withResolvers()
  dialogController.resolve = resolve
  dialogController.reject = reject
  return promise
}

function hide() {
  dialogController.reject?.()
  resetState()
}

function createNewPassword() {
  securedByPassword.value = false
  togglePasswordInput.value = true
}

function removePassword() {
  createNewPassword()
  resourcePassword.value = ''
  handleCopyLink()
}

function handleCopyLink() {
  dialogController.resolve?.({
    resourceLink: resourceLink.value,
    accessedByLink: accessedByLink.value,
    password: togglePasswordInput.value && !securedByPassword.value ? resourcePassword.value : undefined
  })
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
  entity.value = null
  accessedByLink.value = false
  securedByPassword.value = false
  togglePasswordInput.value = false
  resourcePassword.value = ''
  dialogController.resolve = null
  dialogController.reject = null
}

defineExpose({
  show,
  hide
})
</script>

<style scoped lang="css">
.copylink-dialog {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--ss-size-300);
  margin-bottom: var(--ss-size-300);

  .copylink-dialog-access {
    margin-top: var(--ss-size-500);
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .copylink-dialog-password {
    width: 100%;
    display: flex;
    flex-flow: column wrap;
    gap: var(--ss-size-300);

    > div:first-of-type {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .create-password {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: var(--ss-size-200);

      > * {
        flex: 1 1 0;
      }

      .create-password-buttons {
        display: flex;
        flex-direction: column;
        gap: var(--ss-size-200);
      }
    }
  }

  .copylink-qrcode {
    display: flex;
    flex-direction: column;
    align-items: center;
  }
}
</style>
