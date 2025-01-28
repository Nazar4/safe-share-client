<template>
  <div class="container margin-block-600">
    <Toolbar class="margin-bottom-700">
      <template #start>
        <h3 class="fw-bold fs-500 clr-primary-700">{{ storageType }}</h3>
      </template>

      <template #end>
        <div class="storage-action-buttons">
          <Button label="Create folder" icon="pi pi-folder-plus" class="mr-2" severity="secondary" />
          <Button label="Upload" icon="pi pi-upload" class="mr-2" severity="info" />
          <Button label="Remove" icon="pi pi-trash" severity="danger" :disabled="!hasSelection" />
        </div>
      </template>

      <!-- <template #center>
        <IconField>
          <InputIcon>
            <i class="pi pi-search" />
          </InputIcon>
          <InputText placeholder="Search" />
        </IconField>
      </template> -->
    </Toolbar>
    <TreeTable
      v-model:selectionKeys="selectedKeys"
      :value="[transformToUIDataFormat(buildResourceTree(resources))]"
      :expandedKeys="rootKey"
      selectionMode="checkbox"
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
            <InputIcon class="pi pi-search" />
            <InputText v-model="filters['global']" placeholder="Global Search" />
          </IconField>
        </div>
      </template>
      <Column field="name" header="Name" expander style="min-width: 16rem" sortable>
        <template #filter>
          <InputText
            v-model="filters['name']"
            pt:root:style="border-color: var(--ss-primary-300)"
            type="text"
            placeholder="Filter by name"
          />
        </template>
      </Column>
      <Column field="size" header="Size" style="min-width: 16rem" sortable>
        <template #body="{ node }">
          {{ formatFileSize(node.data.size) }}
        </template>
      </Column>
      <Column field="type" header="Type" style="min-width: 16rem">
        <template #body="{ node }">
          {{ node.data.type }}
        </template>
      </Column>
      <Column field="createdAt" header="Created at" style="min-width: 16rem">
        <template #body="{ node }">
          {{ formatDate(node.data.createdAt) }}
        </template>
      </Column>
      <Column style="min-width: 10rem">
        <template #body="{ node }">
          <div v-if="!isRoot(node.data)" class="column-action-buttons flex flex-wrap gap-2">
            <Button type="button" icon="pi pi-arrows-h" rounded @click="triggerChangeLocation(node.data)" />
            <Button v-if="node.data.type !== 'Folder'" type="button" icon="pi pi-download" rounded severity="info" />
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
    <RenameDialog ref="renameDialog" :style="{ width: '25rem' }" />
    <MoveDialog ref="moveDialog" :style="{ width: '25rem' }" />
    <AppConfirmDialog id="recordRemove" />
  </div>
</template>

<script setup>
import { getResources, removeResource, updateResource } from '@/services/resources.js'
import { Button, Column, IconField, InputIcon, InputText, Toolbar, TreeTable } from 'primevue'
import { computed, onMounted, ref, useTemplateRef } from 'vue'
import {
  buildResourceTree,
  filterFiles,
  getEntityType,
  transformToUIDataFormat,
  transformToUISelectFormat
} from './storage-helper.js'
import { formatDate, formatFileSize } from '@/helpers/utils.js'
import RenameDialog from './components/RenameDialog.vue'
import { MOVE_DIRECTORY, RENAME_DIRECTORY, TYPE_FOLDER } from '@/helpers/constants.js'
import { removeDirectory, updateDirectory } from '@/services/directories.js'
import AppConfirmDialog from '@/components/AppConfirmDialog.vue'
import { useConfirmationDialog } from '@/composables/useConfirmationDialog.js'
import MoveDialog from './components/MoveDialog.vue'
import { useNotification } from '@/composables/useNotifications.js'

const notifications = useNotification()
const storageType = ref('My Storage') // can also be shared
const selectedKeys = ref({})
const hasSelection = computed(() => Object.keys(selectedKeys.value).length > 0)
const rootKey = ref({ 0: true })
const filters = ref({})
const resources = ref([])
const loading = ref(false)

async function fetchResources() {
  loading.value = true
  try {
    const data = await getResources()
    resources.value = data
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

function isRoot(node) {
  return node.path === '/' && node.type === TYPE_FOLDER
}

onMounted(() => {
  fetchResources()
})
// function onNodeSelect(node) {
//   console.log('selected node', node)
// }

// function onNodeUnselect(node) {
//   console.log('unselect node', node)
// }

const renameDialog = useTemplateRef('renameDialog')
const moveDialog = useTemplateRef('moveDialog')

async function triggerChangeLocation(entity) {
  try {
    const locations = [transformToUISelectFormat(filterFiles(buildResourceTree(resources.value)))]
    const newPath = await moveDialog.value.show({
      entity,
      locations
    })
    if (entity.type === TYPE_FOLDER) {
      await updateDirectory(MOVE_DIRECTORY, {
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
    notifications.requestInfo({ type: 'success', code: 'move-sucess' }, entity.path, newPath)
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.code })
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
      await updateDirectory(RENAME_DIRECTORY, {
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
    notifications.requestInfo({ type: 'success', code: 'rename-sucess' }, entity.name, newName)
  } catch (err) {
    if (err) {
      console.error(err)
      notifications.requestNotify({ type: 'error', code: err.response?.data?.code })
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
        notifications.requestInfo({ type: 'success', code: 'remove-sucess' }, getEntityType(entity), entity.name)
        reloadData()
      } catch (err) {
        console.error(err)
        notifications.requestNotify({ type: 'error', code: err.response?.data?.code })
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
  flex-wrap: wrap;
  gap: var(--ss-size-200);
}
</style>
