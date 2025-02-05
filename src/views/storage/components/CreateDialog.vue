<template>
  <Dialog v-model:visible="visible" modal :draggable="false" header="Create folder" v-bind="$attrs" @hide="handleHide">
    <div class="create-dialog">
      <div>
        <label class="fw-semi-bold">Select parent's folder:</label>
        <TreeSelect
          v-model="parentFolder"
          :options="folders"
          fluid
          name="parent-folder"
          showClear
          placeholder="Select folder"
          class="folder-select"
        />
      </div>
      <div>
        <label class="fw-semi-bold">Enter folder's name:</label>
        <InputText v-model.trim="name" name="name" type="text" autocomplete="off" fluid />
      </div>
      <Message v-if="validationError" severity="error" size="small" variant="simple">
        {{ validationError }}
      </Message>
    </div>
    <template #footer>
      <Button label="Create" severity="primary" :disabled="isInvalid" @click="handleCreateFolder" />
      <Button label="Cancel" severity="secondary" autofocus @click="handleCancel" />
    </template>
  </Dialog>
</template>

<script setup>
import { ref, computed, defineExpose, watch } from 'vue'
import { Button, Dialog, InputText, Message, TreeSelect } from 'primevue'
import { isValidFolderName } from '@/helpers/utils.js'
import { getNodeByKey } from '../storage-helper.js'

const visible = ref(false)
const name = ref('')
const parentFolder = ref(null)
const folders = ref([])
const validationError = ref('')
const dialogController = { resolve: null, reject: null }

const isInvalid = computed(() => !name.value.trim() || !parentFolder.value)

watch(isInvalid, () => {
  if (!isInvalid.value) {
    validationError.value = ''
  }
})

function show(config = {}) {
  folders.value = config.folders
  name.value = ''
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

async function handleCreateFolder() {
  if (!name.value.trim()) {
    validationError.value = 'Name cannot be empty.'
    return
  }
  if (!parentFolder.value) {
    validationError.value = 'Please, select a parent folder.'
    return
  }
  if (!isValidFolderName(name.value)) {
    validationError.value = 'Invalid name. Use only letters, numbers, ., _, or -.'
    return
  }
  const node = getNodeByKey(folders.value, Object.keys(parentFolder.value).at(0))
  if (node && node.children && node.children.some(({ label }) => label === name.value)) {
    validationError.value = 'Folder with such name already exists.'
    return
  }
  dialogController.resolve?.({ folderName: name.value, parentPath: node.path })
  resetState()
}

function handleCancel() {
  hide()
}

function handleHide() {
  hide()
}

function resetState() {
  parentFolder.value = null
  folders.value = []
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
.create-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-400);
  margin-bottom: var(--ss-size-300);

  > div {
    display: flex;
    gap: var(--ss-size-200);
    flex-flow: nowrap column;
  }
}
.folder-select {
  width: 100%;

  .folder-select-header {
    padding: var(--ss-size-200) var(--ss-size-300);
    font-weight: var(--ss-fw-regular);
  }
}
</style>
