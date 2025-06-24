<template>
  <Dialog
    v-model:visible="visible"
    modal
    :draggable="false"
    header="Upload files"
    v-bind="$attrs"
    :style="{ width: '50rem' }"
    @hide="handleHide"
  >
    <div class="upload-dialog">
      <FileUpload
        ref="fileUpload"
        multiple
        customUpload
        :maxFileSize="Infinity"
        :fileLimit="5"
        @uploader="chunkedFileUpload"
        @clear="handleClear"
      >
        <template #header="{ chooseCallback, uploadCallback, clearCallback, files }">
          <div class="action-buttons">
            <Button label="Choose" icon="pi pi-plus" severity="contrast" @click="chooseCallback()" />
            <Button
              label="Upload"
              icon="pi pi-upload"
              severity="secondary"
              :disabled="!files || files.length === 0"
              @click="uploadCallback()"
            />
            <Button
              label="Cancel"
              icon="pi pi-times"
              severity="secondary"
              :disabled="!files || files.length === 0"
              @click="clearCallback()"
            ></Button>
          </div>
        </template>
        <template #content="{ files, removeFileCallback }">
          <ProgressBar :value="uploadProgress" :showValue="false" class="upload-progress-bar" />
          <div class="upload-wrapper">
            <div v-if="files.length > 0">
              <h3 class="margin-block-400">Pending</h3>
              <div class="upload-card-container">
                <div
                  v-for="(file, index) of files"
                  :key="file.name + file.type + file.size + index"
                  class="upload-card"
                >
                  <span class="file-info fw-semi-bold">{{ file.name }}</span>
                  <div>{{ formatFileSize(file.size) }}</div>
                  <Badge value="Pending" severity="warn" size="large" />
                  <label for="file-encrypted">Encrypt:</label>
                  <ToggleSwitch v-model="file.encrypted" name="file-encrypted" />
                  <Button
                    icon="pi pi-times"
                    style="margin-left: auto"
                    outlined
                    rounded
                    severity="danger"
                    @click="removeFileCallback(index)"
                  />
                </div>
              </div>
            </div>

            <div v-if="inProgressUploadFiles.length > 0">
              <h3 class="margin-block-400">In Progress</h3>
              <div class="upload-card-container">
                <div
                  v-for="(file, index) of inProgressUploadFiles"
                  :key="file.name + file.type + file.size + index"
                  class="upload-card"
                >
                  <span class="file-info fw-semi-bold">{{ file.name }}</span>
                  <div>{{ formatFileSize(file.size) }}</div>
                  <Badge value="In Progress" severity="info" size="large" />
                </div>
              </div>
            </div>

            <div v-if="hasSuccessfulUpload">
              <h3 class="margin-block-400">Completed</h3>
              <div class="upload-card-container">
                <div v-for="{ file, reosurceId } of uploadedFiles" :key="reosurceId" class="upload-card">
                  <span class="file-info fw-semi-bold">{{ file.name }}</span>
                  <div>{{ formatFileSize(file.size) }}</div>
                  <Badge value="Completed" severity="success" size="large" />
                  <Button
                    v-if="isAdminUser"
                    icon="pi pi-times"
                    style="margin-left: auto"
                    outlined
                    rounded
                    severity="danger"
                    @click="removeUploadedFile(resourceId)"
                  />
                </div>
              </div>
            </div>
          </div>
        </template>
        <template #empty>
          <div v-if="!hasSuccessfulUpload" class="empty-upload">
            <i class="pi pi-cloud-upload drop-files-icon" />
            <p class="margin-top-600 margin-bottom-100">Drag and drop files here to upload.</p>
          </div>
        </template>
      </FileUpload>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, defineExpose, computed, nextTick } from 'vue'
import { Badge, Button, Dialog, FileUpload, ProgressBar, ToggleSwitch } from 'primevue'
import { formatFileSize } from '@/helpers/utils.js'
import { CHUNK_SIZE } from '@/helpers/constants.js'
import { createResource, removeResource, uploadFile } from '@/services/resources.js'
import { useNotification } from '@/composables/useNotifications.js'

const notifications = useNotification()
const visible = ref(false)
const isPersonalUpload = ref(true)
const isAdminUser = ref(false)
const uploadProgress = ref(0)
const uploadedFiles = ref([])
const inProgressUploadFiles = ref([])
const hasSuccessfulUpload = computed(() => uploadedFiles.value.length > 0)
const dialogController = { resolve: null, reject: null }

function show(config = {}) {
  visible.value = true
  isPersonalUpload.value = config.isPersonalUpload || false
  isAdminUser.value = config.isAdmin || config.isPersonalUpload

  let { promise, resolve, reject } = Promise.withResolvers()
  dialogController.resolve = resolve
  dialogController.reject = reject
  return promise
}

function hide() {
  dialogController.reject?.()
  resetState()
}

function handleClear() {
  uploadProgress.value = 0
  uploadedFiles.value = []
}

async function removeUploadedFile(id) {
  try {
    await removeResource(id)
    uploadedFiles.value.filter(({ resourceId }) => resourceId === id)
  } catch (err) {
    console.error(err)
    notifications.requestNotify({ type: 'error', code: err.response?.data?.code })
  }
}

async function chunkedFileUpload({ files }) {
  if (!files || files.length === 0) {
    return
  }

  for (const file of files) {
    try {
      const resource = await createResource({
        name: file.name,
        realFilename: file.name,
        size: file.size,
        encrypted: file.encrypted,
        isPersonal: isPersonalUpload.value
      })

      inProgressUploadFiles.value.push(file)
      await nextTick()
      await uploadFileInChunks(file, resource.id)
      await new Promise(resolve => setTimeout(resolve, 500))

      notifications.requestInfo({ type: 'success', code: 'upload-resource-sucess' }, resource.name)
      inProgressUploadFiles.value = []
      uploadedFiles.value.push({ resourceId: resource.id, file })
      await nextTick()
    } catch (err) {
      console.error('Error during file upload:', err)
      notifications.requestNotify({ type: 'error', code: 'FILE_UPLOAD_ERROR' })
    }
  }
}

async function uploadFileInChunks(file, resourceId) {
  const totalChunks = Math.ceil(file.size / CHUNK_SIZE)
  let startByte = 0

  for (let i = 1; i <= totalChunks; i++) {
    const endByte = Math.min(startByte + CHUNK_SIZE, file.size)
    const chunk = file.slice(startByte, endByte)

    const formData = new FormData()
    formData.append('totalChunks', totalChunks)
    formData.append('currentChunk', i)
    formData.append('fileName', file.name)
    formData.append('file', chunk)

    await uploadFile(resourceId, formData)

    startByte = endByte
    uploadProgress.value = Math.floor((i / totalChunks) * 100)
  }
}

function handleHide() {
  hide()
}

function resetState() {
  visible.value = false
  uploadProgress.value = 0
  uploadedFiles.value = []
  dialogController.resolve = null
  dialogController.reject = null
}

defineExpose({
  show,
  hide
})
</script>

<style scoped lang="css">
.upload-dialog {
  display: flex;
  flex-direction: column;
}

.empty-upload {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-block: 5rem;

  .drop-files-icon {
    color: var(--ss-surface-500);
    font-size: var(--ss-size-700);
    line-height: var(--ss-size-700);
    padding: var(--ss-size-600);
    border: 2px solid var(--ss-surface-200);
    border-radius: 9999px;
  }
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  align-items: center;
  flex: 1 1 0;
  gap: var(--ss-size-300);
}

.upload-wrapper {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-600);
  padding-top: var(--ss-size-300);

  .upload-card-container {
    display: flex;
    flex-direction: column;
    gap: var(--ss-size-300);
  }

  .upload-card {
    display: flex;
    gap: var(--ss-size-400);
    align-items: center;
    border: 2px solid var(--ss-surface-200);
    border-radius: var(--ss-border-radius-md);
    padding: var(--ss-size-600);
  }

  .file-info {
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
    max-width: 12rem;
  }

  .upload-progress-bar {
    height: 5px;
    width: 100%;
  }
}
</style>
