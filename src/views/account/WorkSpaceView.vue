<template>
  <SettingsLayout>
    <template #header>
      <h2 class="workspace-title">Workspace</h2>
      <div v-if="group" class="margin-bottom-400">
        <div class="workspace-name">
          <Avatar :label="workspaceInitials" size="xlarge" />
          <h1 v-if="!isEditingWorkspaceName" class="fw-bold clr-primary-800" @click="handleNameEdit">
            {{ workspaceName }}
            <i v-if="hasPermissionToEdit" class="pi pi-pencil edit-icon"></i>
          </h1>
          <div v-else>
            <InputText
              ref="inputRef"
              v-model.trim="workspaceName"
              :disabled="!hasPermissionToEdit"
              pt:root:class="workspace-input"
              @blur="updateWorkspaceName"
              @keyup.enter="updateWorkspaceName"
            />
            <Message
              v-if="workspaceNameInvalid"
              severity="error"
              size="small"
              variant="simple"
              pt:content:class="margin-top-200"
            >
              Workspace names must be 3 characters or more.
            </Message>
          </div>
        </div>
        <Textarea
          v-model="workspaceDescription"
          :disabled="!hasPermissionToEdit"
          autoResize
          rows="5"
          cols="40"
          placeholder="Workspace description..."
          @blur="updateWorkspaceDescription"
          @keydown.enter.prevent="updateWorkspaceDescription"
        />
      </div>
      <div v-else>
        <h4 class="fs-400 fw-semi-bold clr-primary-800 margin-block-400">
          You do not have a shared workspace yet. But, you can create one.
        </h4>
        <Form
          v-slot="$form"
          :resolver="zodResolver(workspaceSchema)"
          :validateOnValueUpdate="false"
          :validateOnSubmit="true"
          class="workspace-form"
          @submit="onFormSubmit"
        >
          <FloatLabel variant="in">
            <label for="name">Workspace name</label>
            <InputText name="name" type="text" fluid :modelValue="$form.name?.value" />
            <Message
              v-if="$form.name?.invalid"
              severity="error"
              size="small"
              variant="simple"
              pt:content:class="margin-top-200"
            >
              {{ $form.name.error?.message }}
            </Message>
          </FloatLabel>
          <FloatLabel variant="in">
            <label for="description">Workspace description</label>
            <Textarea name="description" rows="5" fluid :modelValue="$form.description?.value" />
            <Message
              v-if="$form.description?.invalid"
              severity="error"
              size="small"
              variant="simple"
              pt:content:class="margin-top-200"
            >
              {{ $form.description.error?.message }}
            </Message>
          </FloatLabel>
          <Button
            type="submit"
            severity="secondary"
            label="Create workspace"
            class="workspace-form-button"
            size="large"
            raised
            :loading="workspaceFormLoading"
          />
        </Form>
      </div>
    </template>
    <Divider v-if="group" type="dashed" />
    <template v-if="group" #main-content>
      <h3 class="fs-500 fw-semi-bold clr-primary-700 margin-block-400">Add members</h3>
      <Button label="Add new member" icon="pi pi-plus" @click="openDialog" />
      <Dialog
        v-model:visible="inviteDialogVisible"
        modal
        :draggable="false"
        header="Add new member"
        :style="{ width: '25rem' }"
        @hide="closeDialog"
      >
        <div class="add-member-dialog">
          <Message v-if="isGeneric" severity="error" size="small" variant="simple">
            You are not assigned to group, do you want to send generic invite?
          </Message>
          <label for="email" class="fw-semi-bold">Enter new member's email:</label>
          <InputText
            v-model="email"
            type="email"
            placeholder="Email"
            autocomplete="off"
            :class="{ 'input-add-member-invalid': emailError }"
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
    </template>
  </SettingsLayout>
</template>

<script setup>
import { useNotification } from '@/composables/useNotifications.js'
import { workspaceSchema } from '@/helpers/schemas.js'
import { useAuthStore } from '@/stores/auth.js'
import { Form } from '@primevue/forms'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import { Avatar, Button, Dialog, Divider, FloatLabel, InputText, Message, Textarea } from 'primevue'
import { nextTick, ref, toRef, useTemplateRef } from 'vue'
import { useInviteMemberDialog } from '@/composables/useInviteMemberDialog.js'
import { getInvitesForUser, updateInvite } from '@/services/invites.js'
import { createGroup, getUserGroup } from '@/services/groups.js'
import { useWorkspaceSettings } from '@/composables/useWorkspaceSettings.js'
import SettingsLayout from '@/views/account/SettingsLayout.vue'

const notifications = useNotification()
const authStore = useAuthStore()
const user = toRef(authStore, 'user', {})
const group = ref(await getUserGroup(user.value.id).catch(() => null))
const nameInputRef = useTemplateRef('inputRef')
const {
  workspaceName,
  workspaceDescription,
  workspaceInitials,
  workspaceNameInvalid,
  isEditingWorkspaceName,
  hasPermissionToEdit,
  triggerNameEdit,
  updateWorkspaceName,
  updateWorkspaceDescription
} = useWorkspaceSettings(user, group)

function handleNameEdit() {
  if (hasPermissionToEdit.value) {
    triggerNameEdit(() => nextTick(() => nameInputRef.value?.$el.focus()))
  }
}

const workspaceFormLoading = ref(false)

async function onFormSubmit(event) {
  if (event.valid) {
    workspaceFormLoading.value = true
    try {
      const { name, description } = event.values
      const newGroup = await createGroup({ name, description })
      await authStore.requestRefreshAccessToken()
      await authStore.requestCurrentUser()
      group.value = newGroup
      event.reset()
      handleCreateGroup(name)
    } catch (err) {
      handleCreateGroupError(err.response?.data?.errorCode)
    }
  }
}

function handleCreateGroup(groupName) {
  workspaceFormLoading.value = false
  notifications.requestInfo({ type: 'success', code: 'create-group-sucess' }, groupName)
}

function handleCreateGroupError(code) {
  workspaceFormLoading.value = false
  notifications.requestNotify({ type: 'error', code })
}

const invites = ref(await getInvitesForUser().catch(() => []))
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
</script>

<style scoped lang="css">
.workspace-title {
  color: var(--ss-primary-600);
  font-size: var(--ss-fs-400);
  text-transform: uppercase;
}

.workspace-name {
  display: flex;
  align-items: center;
  gap: var(--ss-size-300);
  margin-bottom: var(--ss-size-500);

  > h1 {
    width: 370px;
  }
}

.edit-icon {
  font-size: 1.2rem;
  opacity: 0.7;
}

.workspace-input {
  font-size: 2rem;
  font-weight: var(--ss-fw-bold);
  border: none;
  outline: none;
  padding: 0;
}

.workspace-form {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-400);
  width: 700px;

  .workspace-form-button {
    width: fit-content;
    left: 100%;
    transform: translateX(-100%);
  }
}

.add-member-dialog {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-300);
  margin-bottom: var(--ss-size-300);

  .input-add-member-invalid {
    border-color: var(--ss-red-900);
    outline: none;
  }

  .input-add-member-invalid:focus {
    box-shadow: 0 0 5px var(--ss-red-900);
  }
}
</style>
