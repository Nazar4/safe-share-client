<template>
  <Dialog
    v-model:visible="visible"
    modal
    :draggable="false"
    header="Send files by email"
    v-bind="$attrs"
    :style="{ width: '30rem' }"
    @hide="handleHide"
  >
    <Form
      v-slot="$form"
      :resolver="zodResolver(sendEmailSchema)"
      :validateOnValueUpdate="true"
      :validateOnSubmit="true"
      class="send-email-form"
      @submit="handleSendEmail"
    >
      <div class="send-email-form-field">
        <label for="to">Email to</label>
        <InputText name="to" type="email" placeholder="Enter recepient email" fluid />
        <Message v-if="$form.to?.invalid" severity="error" size="small" variant="simple">
          {{ $form.to.error?.message }}
        </Message>
      </div>
      <div class="send-email-form-field">
        <label for="title">Title</label>
        <InputText name="title" type="text" placeholder="Email Title" fluid />
        <Message v-if="$form.title?.invalid" severity="error" size="small" variant="simple">
          {{ $form.title.error?.message }}
        </Message>
      </div>
      <div class="send-email-form-field">
        <label for="message">Message</label>
        <InputText name="message" type="text" placeholder="Email Message" fluid />
        <Message v-if="$form.message?.invalid" severity="error" size="small" variant="simple">
          {{ $form.message.error?.message }}
        </Message>
      </div>
      <div class="send-email-buttons">
        <Button type="submit" label="Send email" severity="primary" />
        <Button label="Cancel" severity="secondary" autofocus @click="handleCancel" />
      </div>
    </Form>
  </Dialog>
</template>

<script setup>
import { sendEmailSchema } from '@/helpers/schemas.js'
import { Form } from '@primevue/forms'
import { Button, Dialog, InputText, Message } from 'primevue'
import { defineExpose, ref } from 'vue'
import { zodResolver } from '@primevue/forms/resolvers/zod'

const visible = ref(false)
const dialogController = { resolve: null, reject: null }

function show() {
  visible.value = true

  let { promise, resolve, reject } = Promise.withResolvers()
  dialogController.resolve = resolve
  dialogController.reject = reject
  return promise
}

function hide() {
  dialogController.reject?.()
  resetState()
}

function handleSendEmail(event) {
  if (event.valid) {
    const { to, title, message } = event.values
    dialogController.resolve?.({ to, title, message })
    event.reset()
    resetState()
  }
}

function handleCancel() {
  hide()
}

function handleHide() {
  hide()
}

function resetState() {
  visible.value = false
  dialogController.resolve = null
  dialogController.reject = null
}

defineExpose({
  show,
  hide
})
</script>

<style scoped lang="css">
.send-email-form {
  display: flex;
  flex-direction: column;
  gap: var(--ss-size-400);
  margin-bottom: var(--ss-size-300);
  .send-email-form-field {
    display: flex;
    flex-direction: column;
    gap: var(--ss-size-200);

    > label {
      color: var(--ss-primary-600);
    }
  }

  .send-email-buttons {
    display: flex;
    justify-content: flex-end;
    gap: var(--ss-size-300);
    margin-top: var(--ss-size-300);
  }
}
</style>
