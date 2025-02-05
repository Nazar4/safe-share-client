<template>
  <Dialog v-model:visible="visible" modal :draggable="false" :header="header" v-bind="$attrs" @hide="handleHide">
    <div class="rename-dialog">
      <label for="name" class="fw-semi-bold">Enter new {{ type }} name:</label>
      <InputText v-model.trim="name" name="name" type="text" autocomplete="off" fluid />
      <Message v-if="validationError" severity="error" size="small" variant="simple">
        {{ validationError }}
      </Message>
    </div>
    <template #footer>
      <Button label="Rename" severity="primary" :disabled="isInvalid" @click="handleRename" />
      <Button label="Cancel" severity="secondary" autofocus @click="handleCancel" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, defineExpose } from 'vue'
import { Button, Dialog, InputText, Message } from 'primevue'
import { getEntityType } from '../storage-helper.js'
import { isValidFolderName } from '@/helpers/utils.js'

const visible = ref(false)
const type = ref('file')
const currentName = ref('')
const name = ref('')
const validationError = ref('')
const dialogController = { resolve: null, reject: null }

const isInvalid = computed(() => !name.value.trim() || name.value === currentName.value)
const header = computed(() => `Rename ${type.value}`)

function show(config = {}) {
  type.value = getEntityType(config)
  currentName.value = config.currentName || ''
  name.value = currentName.value
  validationError.value = ''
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

function handleRename() {
  if (!name.value.trim()) {
    validationError.value = 'Name cannot be empty.'
    return
  }
  if (name.value === currentName.value) {
    validationError.value = 'Name must be different from the current name.'
    return
  }
  if (type.value === 'folder' && !isValidFolderName(name.value)) {
    validationError.value = 'Invalid name. Use only letters, numbers, ., _, or -.'
    return
  }
  dialogController.resolve?.(name.value.trim())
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
  name.value = ''
  validationError.value = ''
  dialogController.resolve = null
  dialogController.reject = null
}

defineExpose({
  show,
  hide
})
</script>

<style scoped lang="css">
.rename-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-300);
  margin-bottom: var(--ss-size-300);
}
</style>
