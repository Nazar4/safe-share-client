import { computed, ref, toRef, watch } from 'vue'
import { updateUserGroup } from '@/services/groups.js'

export function useWorkspaceSettings(userRef, groupRef) {
  const user = toRef(userRef)
  const group = toRef(groupRef)
  const workspaceName = ref(group.value?.name ?? '')
  const workspaceDescription = ref(group.value?.description ?? '')
  const workspaceNameInvalid = computed(() => workspaceName.value.length < 3)
  const isEditingWorkspaceName = ref(false)
  const hasPermissionToEdit = computed(() => user.value?.role.name === 'GROUP_ADMIN')

  watch(group, (newGroup) => {
    if (newGroup) {
      workspaceName.value = newGroup.name || ''
      workspaceDescription.value = newGroup.description || ''
    }
  })

  function triggerNameEdit(callback) {
    isEditingWorkspaceName.value = true
    callback?.()
  }

  async function updateWorkspaceName() {
    if (workspaceName.value.trim().length < 3) {
      workspaceName.value = group.value.name
      return
    }

    if (workspaceName.value !== group.value.name) {
      try {
        await updateUserGroup(group.value.id, { name: workspaceName.value })
        group.value.name = workspaceName.value
      } catch (err) {
        console.error('Error updating workspace name', err)
      }
    }
    isEditingWorkspaceName.value = false
  }

  async function updateWorkspaceDescription(event) {
    if (workspaceDescription.value !== group.value.description) {
      try {
        await updateUserGroup(group.value.id, { description: workspaceDescription.value })
        group.value.description = workspaceDescription.value
        if (event.type === 'keydown' && event.key === 'Enter') {
          event.target.blur()
        }
      } catch (err) {
        console.error('Error updating workspace description', err)
      }
    }
  }

  const workspaceInitials = computed(() => {
    return workspaceName.value
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
  })

  return {
    workspaceName,
    workspaceDescription,
    workspaceInitials,
    workspaceNameInvalid,
    isEditingWorkspaceName,
    hasPermissionToEdit,
    triggerNameEdit,
    updateWorkspaceName,
    updateWorkspaceDescription
  }
}
