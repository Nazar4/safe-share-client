import { createApp } from 'vue'
import { createPinia } from 'pinia'
import PrimeVue from 'primevue/config'
import router from '@/router'
import Nora from '@primevue/themes/nora'
import App from '@/App.vue'
import '@/assets/styles/main.css'
import { definePreset } from '@primevue/themes'
import ToastService from 'primevue/toastservice'
import ConfirmationService from 'primevue/confirmationservice'

const pinia = createPinia()

const app = createApp(App)

// Add router to vue
app.use(router)

const SafeSharePreset = definePreset(Nora, {
  semantic: {
    primary: {
      50: '{slate.50}',
      100: '{slate.100}',
      200: '{slate.200}',
      300: '{slate.300}',
      400: '{slate.400}',
      500: '{slate.500}',
      600: '{slate.600}',
      700: '{slate.700}',
      800: '{slate.800}',
      900: '{slate.900}',
      950: '{slate.950}'
    },
    formField: {
      borderRadius: '{border.radius.md}'
    },
    colorScheme: {
      light: {
        highlight: {
          background: '{primary.800}',
          focusBackground: '{primary.600}'
        }
      },
      dark: {
        highlight: {
          background: '{primary.100}',
          focusBackground: '{primary.300}'
        }
      }
    }
  },
  components: {
    dialog: {
      title: {
        fontWeight: '600'
      },
      border: {
        radius: '{border.radius.md}'
      }
    },
    fieldset: {
      legend: {
        border: {
          width: '0'
        }
      }
    },
    inputtext: {
      placeholder: {
        color: '{primary.400}'
      }
    },
    tag: {
      border: {
        radius: '{border.radius.md}'
      },
      colorScheme: {
        light: {
          success: {
            background: '{green.100}',
            color: '{green.700}'
          },
          warn: {
            background: '{orange.100}',
            color: '{orange.700}'
          },
          danger: {
            background: '{red.100}',
            color: '{red.700}'
          }
        }
      }
    },
    paginator: {
      nav: {
        button: {
          border: {
            radius: '50%'
          },
          selected: {
            background: '{primary.900}'
          }
        }
      }
    },
    treetable: {
      header: {
        border: {
          width: '0 0 1px 0'
        }
      }
    },
    progressbar: {
      border: {
        radius: '{border.radius.md}'
      }
    },
    fileupload: {
      progressbar: {
        height: '1.25rem'
      }
    },
    avatar: {
      xl: {
        width: '5rem',
        height: '5rem'
      }
    },
    floatlabel: {
      color: '{primary.500}'
    },
    textarea: {
      placeholder: {
        color: '{primary.500}'
      }
    },
    toolbar: {
      border: {
        radius: '{border.radius.md}'
      }
    }
  }
})

// Add PrimeVue to vue
app.use(PrimeVue, {
  // Default theme configuration
  theme: {
    preset: SafeSharePreset,
    options: {
      prefix: 'ss',
      // todo change in future to be toggled
      darkModeSelector: false,
      cssLayer: {
        name: 'framework'
      }
    }
  }
})

// Add pinia store to vue
app.use(pinia)

// Add Toast Service to vue
app.use(ToastService)

// Add Confirm Dialog Service to vue
app.use(ConfirmationService)

app.mount('#app')
