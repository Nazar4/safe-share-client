import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from '@/router'
import PrimeVue from 'primevue/config'
import Nora from '@primevue/themes/nora'
import App from '@/App.vue'
import '@/assets/styles/main.css'
import { definePreset } from '@primevue/themes'
import ToastService from 'primevue/toastservice'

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
    }
  },
  components: {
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

app.mount('#app')
