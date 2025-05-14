<template>
  <div class="container margin-block-600">
    <DataTable :value="members" sortField="createdAt" :sortOrder="-1">
      <Column field="email" header="Email" style="min-width: 16rem; min-height: 5rem" sortable></Column>
      <Column field="name" header="Name" style="min-width: 8rem">
        <template #body="{ data }">
          {{ `${data.firstName} ${data.lastName}` }}
        </template>
      </Column>
      <Column field="role" header="Role" style="min-width: 10rem">
        <template #body="{ data }">
          <Tag :value="stripRole(data.role?.name)" :severity="ROLE_TO_SEVERITY[data.role.name]" />
        </template>
      </Column>
      <Column field="createdAt" header="Joined at" style="min-width: 12rem" sortable>
        <template #body="{ data }">
          {{ formatDate(data.createdAt) }}
        </template>
      </Column>
      <Column style="min-width: 12rem">
        <template #body="{ data }">
          <div v-if="isAdmin && !isSelf(data.email)" class="action-buttons">
            <Button
              icon="pi pi-user-edit"
              label="Make admin"
              outlined
              rounded
              severity="secondary"
              @click="triggerMakeMemberAdminDialog(data)"
            />
            <Button
              icon="pi pi-times"
              label="Remove"
              outlined
              rounded
              severity="danger"
              @click="triggerRemoveMemberDialog(data)"
            />
          </div>
        </template>
      </Column>
    </DataTable>
    <AppConfirmDialog />
  </div>
</template>

<script setup>
import AppConfirmDialog from '@/components/AppConfirmDialog.vue'
import { useConfirmationDialog } from '@/composables/useConfirmationDialog.js'
import { useNotification } from '@/composables/useNotifications.js'
import { ROLE_GROUP_ADMIN, ROLE_TO_SEVERITY } from '@/helpers/constants.js'
import { formatDate, stripRole } from '@/helpers/utils.js'
import { getUserGroup } from '@/services/groups.js'
import { getMembersForUser, makeMemberGroupAdmin, removeMemberFromGroup } from '@/services/members.js'
import { useAuthStore } from '@/stores/auth.js'
import { Column, DataTable, Button, Tag } from 'primevue'
import { computed, ref, toRef } from 'vue'

const notifications = useNotification()
const authStore = useAuthStore()
const user = toRef(authStore, 'user', {})
const group = ref(await getUserGroup(user.value.id).catch(() => null))
const members = ref(await getMembersForUser(group.value?.id).catch(() => []))

const isAdmin = computed(() => user.value.role?.name === ROLE_GROUP_ADMIN)

const isSelf = (email) => user.value.email === email

const { showConfirmationDialog } = useConfirmationDialog()

function triggerRemoveMemberDialog({ id: memberId, email }) {
  showConfirmationDialog({
    header: 'Remove Member',
    message: `Are you sure you want to remove user "${email}" from the workspace?`,
    accept: async () => {
      try {
        const { success } = await removeMemberFromGroup(group.value?.id, memberId)
        if (success) {
          notifications.requestInfo({ type: 'success', code: 'remove-member-sucess' }, email)
        } else {
          notifications.requestNotify({ type: 'error', code: 'remove-member-error' }, email)
        }
      } catch (err) {
        console.error(err)
        notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode || 'remove-member-error' })
      }
    }
  })
}

function triggerMakeMemberAdminDialog({ id: memberId, email }) {
  showConfirmationDialog({
    header: 'Change Admin Rights',
    message: `Are you sure you want to make user "${email}" workspace admin?`,
    accept: async () => {
      try {
        const { success } = await makeMemberGroupAdmin(group.value?.id, memberId)
        if (success) {
          notifications.requestInfo({ type: 'success', code: 'make-admin-member-sucess' }, email)
          await authStore.requestRefreshAccessToken()
          await authStore.requestCurrentUser()
        } else {
          notifications.requestNotify({ type: 'error', code: 'make-admin-member-error' }, email)
        }
      } catch (err) {
        console.error(err)
        notifications.requestNotify({ type: 'error', code: err.response?.data?.errorCode || 'make-admin-member-error' })
      }
    }
  })
}
</script>

<style scoped lang="css">
.invites-toolbar {
  border: 1px solid var(--ss-primary-200);
  border-radius: var(--ss-border-radius-xl);
}

.action-buttons {
  display: flex;
  gap: var(--ss-size-300);
  justify-content: flex-end;
}
</style>
