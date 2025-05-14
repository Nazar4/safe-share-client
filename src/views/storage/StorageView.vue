<template>
  <div class="container margin-block-600">
    <Toolbar class="margin-bottom-700">
      <template #start>
        <h3 class="fw-bold fs-500 clr-primary-700">{{ storageTitle }}</h3>
      </template>

      <template #end>
        <div class="storage-action-buttons">
          <Button label="Create folder" icon="pi pi-folder-plus" severity="secondary" @click="triggerCreateFolder" />
          <Button label="Upload" icon="pi pi-upload" severity="info" @click="triggerUploadFile" />
          <Button
            v-if="isAdmin || !isSharedStorage"
            label="Remove"
            icon="pi pi-trash"
            severity="danger"
            :disabled="!hasSelection"
            @click="triggerSelectionRemove"
          />
          <Button
            label="Share resources"
            icon="pi pi-envelope"
            severity="success"
            :disabled="!hasSelection"
            @click="triggerSendEmail"
          />
        </div>
      </template>
    </Toolbar>
    <TreeTable
      v-model:selectionKeys="selectedKeys"
      :value="transformedUIData"
      :expandedKeys="rootKey"
      selectionMode="checkbox"
      resizableColumns
      rowHover
      :filters="filters"
      :loading="loading"
      paginator
      :rows="15"
      :rowsPerPageOptions="[15, 25, 50]"
    >
      <template #header>
        <div class="storage-header">
          <div v-if="hasSharedStorage" class="storage-type-toggle">
            <label class="fs-400 clr-primary-700" for="storage-type-switch">
              Switch {{ isSharedStorage ? 'back to personal' : 'to shared' }} storage?
            </label>
            <ToggleSwitch
              name="storage-type-switch"
              :modelValue="isSharedStorage"
              :tabindex="1"
              @update:modelValue="toggleStorageType"
            />
          </div>
          <IconField>
            <InputIcon class="pi pi-search clr-primary-400" />
            <InputText
              v-model="filters['global']"
              :pt:root="{ style: 'border-color: var(--ss-primary-400)' }"
              placeholder="Global Search"
            />
          </IconField>
        </div>
      </template>
      <Column field="name" header="Name" expander bodyClass="column-name" sortable>
        <template #filter>
          <InputText
            v-model="filters['name']"
            :pt:root="{ style: 'border-color: var(--ss-primary-400)' }"
            type="text"
            placeholder="Filter by name"
          />
        </template>
        <template #body="{ node }">
          <span class="column-name">
            {{ node.data.name }}
          </span>
        </template>
      </Column>
      <Column field="size" header="Size" sortable>
        <template #body="{ node }">
          {{ formatFileSize(node.data.size) }}
        </template>
      </Column>
      <Column field="type" header="Type">
        <template #body="{ node }">
          {{ node.data.type }}
        </template>
      </Column>
      <Column field="createdAt" header="Uploaded at" sortable>
        <template #body="{ node }">
          {{ formatDate(node.data.createdAt) }}
        </template>
      </Column>
      <Column v-if="isSharedStorage" field="owner" header="Owner">
        <template #body="{ node }">
          {{ node.data.owner }}
        </template>
      </Column>
      <Column field="encrypted" header="Encrypted">
        <template #body="{ node }">
          <ToggleSwitch
            v-if="node.data.type !== TYPE_FOLDER && hasAccessToModifyEntity(node.data.id)"
            :modelValue="node.data.encrypted"
            @update:modelValue="toggleResourceEncrypted(node.data)"
          />
        </template>
      </Column>
      <Column
        :pt="{
          bodyCellContent: {
            style: {
              'justify-content': 'center'
            }
          }
        }"
      >
        <template #body="{ node }">
          <div :class="{ 'column-action-buttons': hasAccessToModifyEntity(node.data.id) }">
            <Button type="button" icon="pi pi-download" rounded severity="info" @click="triggerDownload(node.data)" />
            <Button
              v-if="hasAccessToModifyEntity(node.data.id)"
              type="button"
              icon="pi pi-arrows-h"
              rounded
              @click="triggerChangeLocation(node.data)"
            />
            <Button
              v-if="hasAccessToModifyEntity(node.data.id)"
              type="button"
              icon="pi pi-pencil"
              rounded
              severity="success"
              @click="triggerRenameRecord(node.data)"
            />
            <Button
              v-if="hasAccessToModifyEntity(node.data.id)"
              type="button"
              icon="pi pi-trash"
              rounded
              severity="danger"
              :aria-expanded="isConfirmDialogVisible"
              :aria-controls="isConfirmDialogVisible ? 'recordRemove' : null"
              @click="triggerRecordRemove(node.data)"
            />
            <Button
              v-if="node.data.type !== TYPE_FOLDER && hasAccessToModifyEntity(node.data.id)"
              type="button"
              icon="pi pi-link"
              rounded
              severity="help"
              @click="triggerResourceCopyLink(node.data)"
            />
          </div>
        </template>
      </Column>
      <template #footer>
        <div class="storage-reload">
          <Button icon="pi pi-refresh" label="Reload" severity="warn" @click="reloadData" />
        </div>
      </template>
    </TreeTable>
    <CreateDialog ref="createDialog" :style="{ width: '25rem' }" />
    <RenameDialog ref="renameDialog" :style="{ width: '25rem' }" />
    <MoveDialog ref="moveDialog" :style="{ width: '25rem' }" />
    <CopyLinkDialog ref="copyLinkDialog" :style="{ width: '35rem' }" />
    <FileUploadDialog ref="fileUploadDialog" />
    <SendEmailDialog ref="sendEmailDialog" />
    <AppConfirmDialog id="recordRemove" />
  </div>
</template>

<script setup>
import {
  downloadFile,
  getResourceById,
  getResources,
  removeResource,
  shareResources,
  updateResource
} from '@/services/resources.js'
import { Button, Column, IconField, InputIcon, InputText, ToggleSwitch, Toolbar, TreeTable } from 'primevue'
import { computed, ref, toRef, useTemplateRef, watch } from 'vue'
import {
  buildResourceTree,
  filterFiles,
  getEntityType,
  getNodeByKey,
  transformToUIDataFormat,
  transformToUISelectFormat
} from './storage-helper.js'
import { formatDate, formatFileSize } from '@/helpers/utils.js'
import RenameDialog from './components/RenameDialog.vue'
import {
  MOVE_FOLDER,
  RENAME_FOLDER,
  ROLE_GROUP_ADMIN,
  ROLE_USER,
  STORAGE_TYPES,
  TYPE_FOLDER
} from '@/helpers/constants.js'
import {
  createDirectory,
  downloadDirectory,
  getDirectories,
  removeDirectory,
  updateDirectory
} from '@/services/directories.js'
import AppConfirmDialog from '@/components/AppConfirmDialog.vue'
import { useConfirmationDialog } from '@/composables/useConfirmationDialog.js'
import MoveDialog from './components/MoveDialog.vue'
import { useNotification } from '@/composables/useNotifications.js'
import FileUploadDialog from './components/FileUploadDialog.vue'
import CreateDialog from './components/CreateDialog.vue'
import CopyLinkDialog from './components/CopyLinkDialog.vue'
import { getUserGroup } from '@/services/groups.js'
import { useAuthStore } from '@/stores/auth.js'
import { useRoute, useRouter } from 'vue-router'
import SendEmailDialog from './components/SendEmailDialog.vue'

const notifications = useNotification()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const user = toRef(authStore, 'user', {})

const storageType = computed(() => route.query.type ?? 'personal')
const isSharedStorage = computed(() => storageType.value === 'shared')

const storageTitle = ref('Personal Storage')
const storage = ref(null)
const selectedKeys = ref({})
const hasSelection = computed(() => Object.keys(selectedKeys.value).length > 0)
const rootKey = ref({ 0: true })
const filters = ref({})
const resources = ref([])
const folders = ref([])
const loading = ref(false)

const hasSharedStorage = computed(() => user.value?.role?.name !== ROLE_USER)
const isAdmin = computed(() => user.value.role?.name === ROLE_GROUP_ADMIN)

function hasAccessToModifyEntity(resourceId) {
  const resource = resources.value.find(({ id }) => id === resourceId)
  const isPersonalStorage = !isSharedStorage.value
  const isStorageAdmin = isSharedStorage.value && isAdmin.value
  const isResourceCreator = resource?.creator?.id === user.value.id
  return isResourceCreator || isPersonalStorage || isStorageAdmin
}

const transformedUIData = computed(
  () => transformToUIDataFormat(buildResourceTree(resources.value, folders.value)).children
)
const transformedSelectData = computed(() => [
  transformToUISelectFormat(filterFiles(buildResourceTree(resources.value, folders.value)))
])

async function fetchResources() {
  loading.value = true
  try {
    const resourcesData = await getResources(!isSharedStorage.value)
    const directoriesData = await getDirectories(getGroupIdOrDefault())
    resources.value = resourcesData
    folders.value = directoriesData
  } catch (err) {
    console.error('Error loading resources', err)
    resources.value = []
  } finally {
    loading.value = false
  }
}

function reloadData() {
  fetchResources()
}

function getGroupIdOrDefault() {
  return isSharedStorage.value ? storage.value?.id : undefined
}

watch(
  storageType,
  async (newType) => {
    filters.value = {}
    if (newType === STORAGE_TYPES.SHARED) {
      if (!storage.value) {
        loading.value = true
        try {
          storage.value = await getUserGroup(user.value.id)
          storageTitle.value = storage.value.name
        } catch (err) {
          console.error(err)
          storage.value = null
        } finally {
          loading.value = false
        }
      } else {
        storageTitle.value = storage.value.name
      }
    } else {
      storageTitle.value = 'Personal Storage'
    }
    reloadData()
  },
  { immediate: true }
)

function toggleStorageType() {
  const newType = isSharedStorage.value ? STORAGE_TYPES.PERSONAL : STORAGE_TYPES.SHARED
  router.replace({ query: { ...route.query, type: newType } })
  selectedKeys.value = {}
}

async function toggleResourceEncrypted(entity) {
  try {
    entity.encrypted = !entity.encrypted
    await updateResource(entity.id, { encrypted: entity.encrypted })
    notifications.requestInfo(
      { type: 'success', code: 'toggle-resource-encrypt-success' },
      entity.name,
      entity.encrypted
    )
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
    }
  }
}

const createDialog = useTemplateRef('createDialog')
const renameDialog = useTemplateRef('renameDialog')
const moveDialog = useTemplateRef('moveDialog')
const copyLinkDialog = useTemplateRef('copyLinkDialog')
const fileUploadDialog = useTemplateRef('fileUploadDialog')
const sendEmailDialog = useTemplateRef('sendEmailDialog')

async function triggerCreateFolder() {
  try {
    const { folderName, parentPath } = await createDialog.value.show({
      folders: transformedSelectData.value
    })
    // need to remove trailing slash if root is selected
    await createDirectory(`${parentPath.length === 1 ? '' : parentPath}/${folderName}`, getGroupIdOrDefault())
    reloadData()
    notifications.requestInfo({ type: 'success', code: 'create-folder-sucess' }, folderName)
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
    }
  }
}

async function triggerChangeLocation(entity) {
  try {
    const newPath = await moveDialog.value.show({
      entity,
      folders: transformedSelectData.value
    })
    if (entity.type === TYPE_FOLDER) {
      await updateDirectory(MOVE_FOLDER, {
        oldPath: entity.path,
        newPath: newPath,
        groupId: getGroupIdOrDefault()
      })
      reloadData()
    } else {
      await updateResource(entity.id, {
        path: newPath
      })
      reloadData()
    }
    notifications.requestInfo({ type: 'success', code: 'move-resource-success' }, entity.path, newPath)
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
    }
  }
}

async function triggerRenameRecord(entity) {
  try {
    const newName = await renameDialog.value.show({
      type: entity.type,
      currentName: entity.name
    })
    if (entity.type === TYPE_FOLDER) {
      await updateDirectory(RENAME_FOLDER, {
        oldPath: entity.path,
        newPath: `${entity.path.slice(0, entity.path.lastIndexOf('/'))}/${newName}`,
        groupId: getGroupIdOrDefault()
      })
      reloadData()
    } else {
      await updateResource(entity.id, {
        name: newName
      })
      reloadData()
    }
    notifications.requestInfo({ type: 'success', code: 'rename-resource-success' }, entity.name, newName)
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
    }
  }
}

async function triggerDownload(entity) {
  try {
    if (entity.type === TYPE_FOLDER) {
      await downloadDirectory(entity.path, getGroupIdOrDefault())
    } else {
      await downloadFile(entity.id)
    }
  } catch (err) {
    console.error(err)
    notifications.requestNotify({ type: 'error', code: 'DOWNLOAD_ERROR' })
  }
}

async function triggerResourceCopyLink(entity) {
  try {
    const resource = await getResourceById(entity.id)
    const { resourceLink, accessedByLink, password } = await copyLinkDialog.value.show({
      entity: resource
    })
    if (resourceLink) {
      await navigator.clipboard.writeText(resourceLink)
    }
    await updateResource(entity.id, { publicAccess: accessedByLink, password })
    notifications.requestInfo({ type: 'success', code: 'copylink-resource-success' })
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
    }
  }
}

async function triggerUploadFile() {
  try {
    await fileUploadDialog.value.show({ isPersonalUpload: !isSharedStorage.value, isAdmin: isAdmin.value })
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
    }
  } finally {
    reloadData()
  }
}

async function triggerSendEmail() {
  try {
    const emailData = await sendEmailDialog.value.show()
    const resourcesIds = getSelectedResourcesPropertyByKey('id')
    await shareResources(resourcesIds, emailData)
    notifications.requestInfo({ type: 'success', code: 'share-resource-success' }, emailData.to)
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
    }
  }
}

function getSelectedResourcesPropertyByKey(property = 'id') {
  const entriesToBeRemoved = Object.entries(selectedKeys.value)
    .filter(([, value]) => !value.partialChecked && value.checked)
    .toSorted(([key1], [key2]) => key1.length - key2.length)
  const result = new Array(entriesToBeRemoved.length)
  let index = 0
  for (const [selectedKey] of entriesToBeRemoved) {
    const { data } = getNodeByKey(transformedUIData.value, selectedKey)
    result[index++] = data[property]
  }
  return result.filter((value) => !!value)
}

const { isConfirmDialogVisible, showConfirmationDialog } = useConfirmationDialog()

function triggerSelectionRemove() {
  showConfirmationDialog({
    header: 'Remove selected resources',
    message: `Are you sure you want to remove: ${getSelectedResourcesPropertyByKey('name').join(', ')}?`,
    acceptLabel: 'Remove',
    accept: async () => {
      try {
        const entriesToBeRemoved = Object.entries(selectedKeys.value)
          .filter(([, value]) => !value.partialChecked && value.checked)
          .toSorted(([key1], [key2]) => key1.length - key2.length)
        const removedFolderPathes = []
        for (const [key] of entriesToBeRemoved) {
          const { data } = getNodeByKey(transformedUIData.value, key)
          const isAlreadyRemovedWithinFolder = removedFolderPathes.find(
            (path) => data.path === path || data.path.startsWith(path + '/') // need trailing slash to prevent /test12 from not being removed if we have /test
          )
          if (data.type === TYPE_FOLDER) {
            removedFolderPathes.push(data.path)
            await removeDirectory(data.path, getGroupIdOrDefault())
          } else if (!isAlreadyRemovedWithinFolder) {
            await removeResource(data.id)
          }
        }
      } catch (err) {
        console.error(err)
        notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
      } finally {
        reloadData()
        selectedKeys.value = {}
      }
    }
  })
}

function triggerRecordRemove(entity) {
  showConfirmationDialog({
    header: `Remove ${getEntityType(entity)}`,
    message: `Are you sure you want to remove ${getEntityType(entity)} "${entity.name}"?`,
    acceptLabel: 'Remove',
    accept: async () => {
      try {
        if (entity.type === TYPE_FOLDER) {
          await removeDirectory(entity.path, getGroupIdOrDefault())
        } else {
          await removeResource(entity.id)
        }
        notifications.requestInfo(
          { type: 'success', code: 'remove-resource-sucess' },
          getEntityType(entity),
          entity.name
        )
        reloadData()
      } catch (err) {
        console.error(err)
        notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
      }
    }
  })
}
</script>

<style scoped lang="css">
.storage-action-buttons {
  display: inline-flex;
  flex-direction: row;
  gap: var(--ss-size-300);
}

.storage-header {
  display: flex;
  justify-content: space-between;

  .storage-type-toggle {
    display: flex;
    gap: var(--ss-size-300);
    align-items: center;
  }
}

.storage-reload {
  display: flex;
  justify-content: start;
}

.column-action-buttons {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  column-gap: var(--ss-size-200);
}

.column-name {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  max-width: 12rem;
}
</style>
