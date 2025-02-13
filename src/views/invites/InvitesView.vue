<template>
  <div class="container margin-block-600">
    <Toolbar class="margin-bottom-700" pt:root:class="invites-toolbar">
      <template #start>
        <h3 class="fw-bold fs-500 clr-primary-700">Manage Invites page</h3>
      </template>

      <template #end>
        <Button label="Invite new member" icon="pi pi-plus" @click="openInviteDialog" />
      </template>
    </Toolbar>
    <DataTable
      :value="invites"
      striped-rows
      sortField="status.name"
      :sortOrder="-1"
      removableSort
      paginator
      :rows="15"
      :rowsPerPageOptions="[15, 25, 50]"
    >
      <Column field="inviteeEmail" header="Email" style="min-width: 16rem; min-height: 5rem" sortable></Column>
      <Column field="isGeneric" header="Generic" style="min-width: 8rem">
        <template #body="{ data }">
          <i class="pi" :class="data.isGeneric ? 'pi-check' : 'pi-times'" style="font-size: 1rem"></i>
        </template>
      </Column>
      <Column field="status.name" header="Status" style="min-width: 10rem" sortable sortField="status.priority">
        <template #body="{ data }">
          <Tag :value="data.status.name" :severity="INVITE_STATUS_TO_SEVERITY[data.status.name]" />
        </template>
      </Column>
      <Column field="sendDate" header="Invited at" style="min-width: 12rem" sortable>
        <template #body="{ data }">
          {{ formatDate(data.createdAt) }}
        </template>
      </Column>
      <Column style="min-width: 12rem">
        <template #body="{ data }">
          <div class="action-buttons">
            <Button
              icon="pi pi-send"
              label="Resend"
              outlined
              rounded
              severity="secondary"
              :disabled="data.status.name === 'CANCELED'"
              :aria-expanded="isConfirmDialogVisible"
              :aria-controls="isConfirmDialogVisible ? 'inviteRemove' : null"
              @click="triggerEventCancellationDialog(data)"
            />
            <Button
              icon="pi pi-times"
              label="Cancel"
              outlined
              rounded
              severity="danger"
              :disabled="data.status.name === 'CANCELED'"
              :aria-expanded="isConfirmDialogVisible"
              :aria-controls="isConfirmDialogVisible ? 'inviteRemove' : null"
              @click="triggerEventCancellationDialog(data)"
            />
          </div>
        </template>
      </Column>
      <template #footer>
        In total there {{ pendingInvites > 1 ? 'are' : 'is' }} <strong>{{ pendingInvites }}</strong> pending invites.
      </template>
    </DataTable>
    <AppConfirmDialog id="inviteRemove" />
    <Dialog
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
    </Dialog>
  </div>
</template>

<script setup>
import AppConfirmDialog from '@/components/AppConfirmDialog.vue'
import { useConfirmationDialog } from '@/composables/useConfirmationDialog.js'
import { useInviteMemberDialog } from '@/composables/useInviteMemberDialog.js'
import { INVITE_STATUS_TO_PRIORITY, INVITE_STATUS_TO_SEVERITY } from '@/helpers/constants.js'
import { formatDate } from '@/helpers/utils.js'
import { getUserGroup } from '@/services/groups.js'
import { getInvitesForUser, updateInvite } from '@/services/invites.js'
import { useAuthStore } from '@/stores/auth.js'
import { Button, Column, DataTable, Dialog, InputText, Message, Tag, Toolbar } from 'primevue'
import { computed, ref, toRef } from 'vue'

const user = toRef(useAuthStore(), 'user', {})
const group = ref(await getUserGroup(user.value.id).catch(() => null))
const invites = ref(
  await getInvitesForUser()
    .then((invites) =>
      invites.map((invite) => ({
        ...invite,
        status: { ...invite.status, priority: INVITE_STATUS_TO_PRIORITY[invite.status.name] }
      }))
    )
    .catch(() => [])
)

const {
  inviteDialogVisible,
  email,
  emailError,
  isGeneric,
  sending,
  openDialog,
  closeDialog,
  validateEmail,
  submitInvite
} = useInviteMemberDialog()

const pendingInvites = computed(() => {
  return invites.value.filter((invite) => invite?.status?.name === 'PENDING').length
})

function openInviteDialog() {
  openDialog()
}

async function handleSubmitInvite() {
  try {
    const existingInvite = invites.value.find((invite) => invite.inviteeEmail === email.value)
    if (existingInvite) {
      const updatedInvite = await updateInvite(existingInvite.inviteId, { sendDate: new Date() })
      invites.value = invites.value.map((i) =>
        i.inviteId === updatedInvite.inviteId ? { ...i, sendDate: updateInvite.sendDate } : i
      )
      closeDialog()
    } else {
      const newInvite = await submitInvite(group.value)
      if (newInvite) {
        invites.value.push(newInvite)
        closeDialog()
      }
    }
  } catch (error) {
    console.error(error)
  }
}

const { isConfirmDialogVisible, showConfirmationDialog } = useConfirmationDialog()

function triggerEventCancellationDialog(invite) {
  showConfirmationDialog({
    header: 'Cancel Invitation',
    message: 'Are you sure you want to cancel this invitation?',
    accept: async () => {
      try {
        const canceledInvite = await updateInvite(invite.inviteId, { status: 'CANCELED' })
        invites.value = invites.value.map((i) => (i.inviteId === canceledInvite.inviteId ? canceledInvite : i))
      } catch (err) {
        console.error(err)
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
