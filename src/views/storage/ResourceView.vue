<template>
  <div class="container margin-block-600">
    <Toolbar v-if="resource" class="margin-bottom-700" :pt:root:style="{ 'flex-wrap': 'nowrap' }">
      <template #start>
        <h3 class="fw-bold fs-500 clr-primary-700 resource-name">{{ resource?.realFilename }}</h3>
      </template>

      <template #end>
        <div class="resource-link-info">
          <Button label="Copy link" icon="pi pi-link" severity="info" variant="text" @click="triggerCopyLink" />
          <InputText
            :modelValue="resourceLink"
            type="url"
            autocomplete="off"
            readonly
            variant="filled"
            class="resource-link"
          />
          <Button label="Copy key" icon="pi pi-link" severity="success" variant="text" @click="triggerCopyKey" />
        </div>
      </template>
    </Toolbar>

    <div v-if="resource" class="margin-block-500 center-items">
      <VueQrcode
        :value="resourceLink"
        errorCorrectionLevel="L"
        type="image/png"
        :width="300"
        :color="{ dark: $dt('primary.900').value }"
      />
    </div>

    <div v-if="resource" class="resource-properties-wrapper">
      <h2 class="clr-primary-700 margin-bottom-400">Resource properties</h2>
      <div class="resource-properties">
        <div class="resource-property">
          <span><strong>Name: </strong></span>{{ resource.name }}
        </div>
        <div class="resource-property">
          <span><strong>Size: </strong></span>{{ formatFileSize(resource.size) }}
        </div>
        <div class="resource-property">
          <span><strong>Type: </strong></span>{{ resource.type }}
        </div>
        <div class="resource-property">
          <span><strong>Creation Date: </strong></span>{{ formatDate(resource.createdAt) }}
        </div>
        <div class="resource-property">
          <span><strong>Creator: </strong></span>{{ resource.creator.email }}
        </div>
        <div class="resource-action-buttons">
          <Button label="Download" icon="pi pi-download" severity="secondary" @click="triggerDownloadResource" />
          <Button label="Save to account" icon="pi pi-save" severity="info" @click="triggerSaveToAccount" />
        </div>
      </div>
    </div>
    <AccessResourceDialog ref="accessResourceDialog" :style="{ width: '25rem' }" />
  </div>
</template>

<script setup>
import { useNotification } from '@/composables/useNotifications.js'
import { formatDate, formatFileSize } from '@/helpers/utils.js'
import { copyResourceToAccount, downloadFile, getResourceByUuid } from '@/services/resources.js'
import { Button, InputText, Toolbar } from 'primevue'
import { ref, useTemplateRef } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AccessResourceDialog from './components/AccessResourceDialog.vue'
import VueQrcode from 'vue-qrcode'
import { ROUTE_NAME_HOME } from '@/router/index.js'
import { $dt } from '@primevue/themes'

const notifications = useNotification()
const route = useRoute()
const router = useRouter()
const resource = ref(null)
const loading = ref(false)
const resourceLink = ref(window.location.href)
const accessResourceDialog = useTemplateRef('accessResourceDialog')

async function fetchResource() {
  loading.value = true
  try {
    const resourcesData = await getResourceByUuid(route.params.resourceId)
    resource.value = resourcesData
  } catch (err) {
    if (err.response?.data?.errorCode === 'RESOURCE_PASSWORD_ERROR') {
      triggerAccessResourceDialog()
    } else {
      router.replace({ name: ROUTE_NAME_HOME })
    }
  } finally {
    loading.value = false
  }
}
fetchResource()

async function triggerAccessResourceDialog(invalidPassword = false) {
  try {
    const password = await accessResourceDialog.value.show({ invalidPassword })
    resource.value = await getResourceByUuid(route.params.resourceId, password)
  } catch (err) {
    if (err.response?.data?.errorCode === 'RESOURCE_PASSWORD_ERROR') {
      triggerAccessResourceDialog(true)
    } else {
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
      router.push({ name: ROUTE_NAME_HOME })
    }
  }
}

async function triggerDownloadResource() {
  try {
    await downloadFile(resource.value.id)
  } catch (err) {
    console.error(err)
    notifications.requestNotify({ type: 'error', code: 'DOWNLOAD_ERROR' })
  }
}

async function triggerSaveToAccount() {
  try {
    const newResource = await copyResourceToAccount(resource.value.id)
    notifications.requestNotify({ type: 'success', code: 'copy-resource-success' }, newResource.name)
  } catch (err) {
    console.error(err)
    notifications.requestNotify({ type: 'error', code: 'COPY_ERROR' })
  }
}

async function triggerCopyLink() {
  await navigator.clipboard.writeText(resourceLink)
  notifications.requestInfo({ type: 'success', code: 'copylink-resource-success' })
}

async function triggerCopyKey() {
  await navigator.clipboard.writeText(resource.value.resourceId)
  notifications.requestInfo({ type: 'success', code: 'copylink-resource-success' })
}
</script>

<style scoped lang="css">
.resource-name {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  width: fit-content;
  max-width: 16rem;
}

.resource-link-info {
  display: inline-flex;
  flex-direction: row;
  gap: var(--ss-size-200);
  width: 100%;

  .resource-link {
    width: 30ch;
  }
}

.resource-action-buttons {
  display: flex;
  flex-direction: row;
  gap: var(--ss-size-200);
}

.column-name {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  max-width: 12rem;
}

.resource-properties-wrapper {
  padding: var(--ss-size-400) var(--ss-size-200);

  .resource-properties {
    display: flex;
    justify-content: space-between;
    padding: var(--ss-size-400) var(--ss-size-300);
    border-top: 1px solid var(--ss-primary-400);
    border-bottom: 1px solid var(--ss-primary-400);
    background-color: var(--ss-primary-100);

    .resource-property {
      display: flex;
      flex-flow: column nowrap;
      color: var(--ss-primary-600);
    }
  }
}
</style>
