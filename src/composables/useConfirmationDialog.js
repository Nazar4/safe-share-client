import { useConfirm } from 'primevue'
import { ref, toValue } from 'vue'

export const PrimeVueConfirmSymbol = Symbol()

export function useConfirmationDialog() {
  const isConfirmDialogVisible = ref(false)
  const confirm = useConfirm()

  const defaultOptions = {
    message: 'Are you sure?',
    header: 'Confirmation',
    icon: 'pi pi-exclamation-circle',
    acceptIcon: 'pi pi-check',
    acceptLabel: 'Yes',
    acceptProps: {
      severity: 'contrast',
      size: 'small'
    },
    rejectIcon: 'pi pi-times',
    rejectLabel: 'No',
    rejectProps: {
      variant: 'outlined',
      size: 'small'
    },
    accept: () => {},
    reject: () => {},
    group: 'global',
    onShow: () => {
      isConfirmDialogVisible.value = true
    },
    onHide: () => {
      isConfirmDialogVisible.value = false
    }
  }
  const showConfirmationDialog = (options) => {
    confirm.require({
      ...defaultOptions,
      ...toValue(options)
    })
  }

  return { showConfirmationDialog, isConfirmDialogVisible }
}
