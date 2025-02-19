<template>
  <div class="container margin-block-600">
    <Toolbar class="margin-bottom-700">
      <template #start>
        <h3 class="fw-bold fs-500 clr-primary-700">{{ storageType }}</h3>
      </template>

      <template #end>
        <div class="storage-action-buttons">
          <Button
            label="Create folder"
            icon="pi pi-folder-plus"
            class="mr-2"
            severity="secondary"
            @click="triggerCreateFolder"
          />
          <Button label="Upload" icon="pi pi-upload" class="mr-2" severity="info" @click="triggerUploadFile" />
          <Button label="Remove" icon="pi pi-trash" severity="danger" :disabled="!hasSelection" />
        </div>
      </template>
    </Toolbar>
    <TreeTable
      v-model:selectionKeys="selectedKeys"
      :value="transformedUIData"
      :expandedKeys="rootKey"
      selectionMode="checkbox"
      sortField="createdAt"
      :defaultSortOrder="-1"
      removableSort
      resizableColumns
      rowHover
      :filters="filters"
      :loading="loading"
      paginator
      :rows="15"
      :rowsPerPageOptions="[15, 25, 50]"
    >
      <template #header>
        <div class="storage-search">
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
      <Column field="createdAt" header="Created at" sortable>
        <template #body="{ node }">
          {{ formatDate(node.data.createdAt) }}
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
          <div class="column-action-buttons">
            <Button type="button" icon="pi pi-arrows-h" rounded @click="triggerChangeLocation(node.data)" />
            <Button type="button" icon="pi pi-download" rounded severity="info" @click="triggerDownload(node.data)" />
            <Button
              type="button"
              icon="pi pi-pencil"
              rounded
              severity="success"
              @click="triggerRenameRecord(node.data)"
            />
            <Button
              type="button"
              icon="pi pi-trash"
              rounded
              severity="danger"
              :aria-expanded="isConfirmDialogVisible"
              :aria-controls="isConfirmDialogVisible ? 'recordRemove' : null"
              @click="triggerRecordRemove(node.data)"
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
    <FileUploadDialog ref="fileUploadDialog" />
    <AppConfirmDialog id="recordRemove" />
  </div>
</template>

<script setup>
import { downloadFile, getResources, removeResource, updateResource } from '@/services/resources.js'
import { Button, Column, IconField, InputIcon, InputText, Toolbar, TreeTable } from 'primevue'
import { computed, ref, useTemplateRef } from 'vue'
import {
  buildResourceTree,
  filterFiles,
  getEntityType,
  transformToUIDataFormat,
  transformToUISelectFormat
} from './storage-helper.js'
import { formatDate, formatFileSize } from '@/helpers/utils.js'
import RenameDialog from './components/RenameDialog.vue'
import { MOVE_FOLDER, RENAME_FOLDER, TYPE_FOLDER } from '@/helpers/constants.js'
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

const notifications = useNotification()
const storageType = ref('My Storage') // can also be shared
const selectedKeys = ref({})
const hasSelection = computed(() => Object.keys(selectedKeys.value).length > 0)
const rootKey = ref({ 0: true })
const filters = ref({})
const resources = ref([])
const folders = ref([])
const transformedUIData = computed(
  () => transformToUIDataFormat(buildResourceTree(resources.value, folders.value)).children
)
const transformedSelectData = computed(() => [
  transformToUISelectFormat(filterFiles(buildResourceTree(resources.value, folders.value)))
])
const loading = ref(false)

async function fetchResources() {
  loading.value = true
  try {
    const resourcesData = await getResources()
    const directoriesData = await getDirectories()
    resources.value = resourcesData
    folders.value = directoriesData
  } catch (err) {
    console.error('Error loading resources', err)
    resources.value = []
  } finally {
    loading.value = false
  }
}
fetchResources()

function reloadData() {
  fetchResources()
}

// needed for intial resource load

// function onNodeSelect(node) {
//   console.log('selected node', node)
// }

// function onNodeUnselect(node) {
//   console.log('unselect node', node)
// }

const createDialog = useTemplateRef('createDialog')
const renameDialog = useTemplateRef('renameDialog')
const moveDialog = useTemplateRef('moveDialog')
const fileUploadDialog = useTemplateRef('fileUploadDialog')

async function triggerCreateFolder() {
  try {
    const { folderName, parentPath } = await createDialog.value.show({
      folders: transformedSelectData.value
    })
    // need to remove trailing slash if root is selected
    await createDirectory(`${parentPath.length === 1 ? '' : parentPath}/${folderName}`)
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
        newPath: newPath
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
        newPath: `${entity.path.slice(0, entity.path.lastIndexOf('/'))}/${newName}`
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
      await downloadDirectory(entity.path)
    } else {
      await downloadFile(entity.id)
    }
  } catch (err) {
    console.error(err)
    notifications.requestNotify({ type: 'error', code: 'DOWNLOAD_ERROR' })
  }
}

async function triggerUploadFile() {
  try {
    await fileUploadDialog.value.show()
    reloadData()
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode })
    }
  }
}

const { isConfirmDialogVisible, showConfirmationDialog } = useConfirmationDialog()

function triggerRecordRemove(entity) {
  showConfirmationDialog({
    header: `Remove ${getEntityType(entity)}`,
    message: `Are you sure you want to remove ${getEntityType(entity)} "${entity.name}"?`,
    acceptLabel: 'Remove',
    accept: async () => {
      try {
        if (entity.type === TYPE_FOLDER) {
          await removeDirectory(entity.path)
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

.storage-search {
  display: flex;
  justify-content: flex-end;
}

.storage-reload {
  display: flex;
  justify-content: start;
}

.column-action-buttons {
  display: flex;
  flex-wrap: nowrap;
  gap: var(--ss-size-200);
}

.column-name {
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
  max-width: 12rem;
}
</style>
