<template>
  <Dialog
    v-model:visible="visible"
    modal
    :draggable="false"
    header="Change location"
    v-bind="$attrs"
    @hide="handleHide"
  >
    <div class="move-dialog">
      <label for="folder-name" class="fw-semi-bold">Move "{{ entity.name }}" to:</label>
      <TreeSelect
        v-model="selectedFolder"
        :options="folders"
        :invalid="!!validationError"
        fluid
        name="folder-name"
        showClear
        placeholder="Select folder"
        class="folder-select"
      />
      <Message v-if="validationError" severity="error" size="small" variant="simple">
        {{ validationError }}
      </Message>
    </div>
    <template #footer>
      <Button label="Move" severity="primary" :disabled="isInvalid" @click="handleChangeFolder" />
      <Button label="Cancel" severity="secondary" autofocus @click="handleCancel" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, defineExpose } from 'vue'
import { Button, Dialog, Message, TreeSelect } from 'primevue'
import { getNodeByKey } from '../storage-helper.js'
import { TYPE_FOLDER } from '@/helpers/constants.js'

const visible = ref(false)
const entity = ref(null)
const folders = ref([])
const selectedFolder = ref(null)
const validationError = ref('')
const dialogController = { resolve: null, reject: null }

const isInvalid = computed(() => !selectedFolder.value)

function show(config = {}) {
  entity.value = config.entity
  folders.value = config.folders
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

function handleChangeFolder() {
  if (!selectedFolder.value) {
    validationError.value = 'Please select location.'
    return
  }
  const node = getNodeByKey(folders.value, Object.keys(selectedFolder.value).at(0))
  if (node) {
    const isSubFolder = entity.value.type === TYPE_FOLDER && node.path.startsWith(entity.value.path)
    if ((node.path && node.path === entity.value.path) || isSubFolder) {
      validationError.value = `"${entity.value.name}" is already in this folder.`
      return
    }
    dialogController.resolve?.(node.path)
    resetState()
  } else {
    validationError.value = `Unexpected error, please try again.`
    return
  }
}

function handleCancel() {
  hide()
}

function handleHide() {
  hide()
}

function resetState() {
  visible.value = false
  selectedFolder.value = null
  folders.value = []
  entity.value = null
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
.move-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-300);
  margin-bottom: var(--ss-size-300);
}
.folder-select {
  width: 100%;

  .folder-select-header {
    padding: var(--ss-size-200) var(--ss-size-300);
    font-weight: var(--ss-fw-regular);
  }
}
</style>
