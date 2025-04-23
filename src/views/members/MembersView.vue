<template>
  <div class="container margin-block-600">
    <!-- <Toolbar class="margin-bottom-700" pt:root:class="invites-toolbar">
      <template #start>
        <h3 class="fw-bold fs-500 clr-primary-700">Manage Invites page</h3>
      </template>

      <template #end>
        <Button label="Invite new member" icon="pi pi-plus" @click="openInviteDialog" />
      </template>
    </Toolbar> -->
    <DataTable :value="members" sortField="joinedAt" :sortOrder="-1">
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
      <Column field="joinedAt" header="Joined at" style="min-width: 12rem" sortable>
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
    <!-- <Dialog
      v-model:visible="inviteDialogVisible"
      modal
      :draggable="false"
      header="Invite new member"
      :style="{ width: '25rem' }"
      @hide="closeDialog"
    >
      <div class="invite-member-dialog">
        <Message v-if="isGeneric" severity="error" size="small" variant="simple">
          You are not assigned to group, do you want to send generic invite?
        </Message>
        <label for="email" class="fw-semi-bold">Enter invitee's email:</label>
        <InputText
          v-model="email"
          type="email"
          placeholder="Email"
          autocomplete="off"
          :class="{ 'input-invalid': emailError }"
          fluid
          @input="validateEmail"
        />
        <Message v-if="emailError" severity="error" size="small" variant="simple">
          {{ emailError }}
        </Message>
      </div>
      <template #footer>
        <Button label="Cancel" severity="secondary" autofocus :disabled="sending" @click="closeDialog" />
        <Button
          :label="!group && isGeneric ? 'Send Generic' : 'Send'"
          severity="primary"
          :disabled="!!emailError || !email || sending"
          @click="handleSubmitInvite"
        />
      </template>
    </Dialog> -->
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
// const {
//   inviteDialogVisible,
//   email,
//   emailError,
//   isGeneric,
//   sending,
//   openDialog,
//   closeDialog,
//   validateEmail,
//   submitInvite
// } = useInviteMemberDialog()

// const pendingInvites = computed(() => {
//   return members.value.filter((invite) => invite?.status?.name === 'PENDING').length
// })

// function openInviteDialog() {
//   openDialog()
// }

// async function handleSubmitInvite() {
//   try {
//     const existingInvite = members.value.find((invite) => invite.inviteeEmail === email.value)
//     if (existingInvite) {
//       const updatedInvite = await updateInvite(existingInvite.inviteId, { sendDate: new Date() })
//       members.value = members.value.map((i) =>
//         i.inviteId === updatedInvite.inviteId ? { ...i, sendDate: updateInvite.sendDate } : i
//       )
//       closeDialog()
//     } else {
//       const newInvite = await submitInvite(group.value)
//       if (newInvite) {
//         members.value.push(newInvite)
//         closeDialog()
//       }
//     }
//   } catch (error) {
//     console.error(error)
//   }
// }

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

.invite-member-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-300);
  margin-bottom: var(--ss-size-300);
}

.input-invalid {
  border-color: var(--ss-danger-color);
  outline: none;
}

.input-invalid:focus {
  box-shadow: 0 0 5px var(--ss-danger-color);
}
</style>
