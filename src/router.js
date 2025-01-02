import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export const ROUTE_NAME_HOME = 'Home'
export const ROUTE_NAME_LOGIN = 'Login'
export const ROUTE_NAME_LOGOUT = 'Logout'
export const ROUTE_NAME_SIGNUP = 'Signup'

const mustBeAuthenticated = async (to, from) => {
  const authStore = useAuthStore()
  if (!authStore.isAuthenticated) {
    return { name: ROUTE_NAME_LOGIN, query: { redirect: to.fullPath } }
  }
}

const mustBeUnauthenticated = async (to, from) => {
  const authStore = useAuthStore()
  console.log('mustBeUnauthenticated from route', from, 'to route', to, authStore.isAuthenticated, authStore.user)
  if (authStore.isAuthenticated) {
    return from.name ? { name: from.name } : { name: 'Home' }
  }
}

const logoutAndRedirect = async (to, from) => {
  console.log('from route', from, 'to route', to)
  const authStore = useAuthStore()
  await authStore.requestLogout()
  return { name: ROUTE_NAME_LOGIN }
}

const routes = [
  {
    path: '/',
    name: ROUTE_NAME_HOME,
    component: () => import('@/views/home/HomeView.vue'),
    alias: '/home'
  },
  {
    path: '/login',
    name: ROUTE_NAME_LOGIN,
    component: () => import('@/views/login/LoginView.vue'),
    beforeEnter: mustBeUnauthenticated
  },
  {
    path: '/register',
    name: ROUTE_NAME_SIGNUP,
    component: () => import('@/views/signup/SignupView.vue'),
    beforeEnter: mustBeUnauthenticated
  },
  {
    path: '/logout',
    name: ROUTE_NAME_LOGOUT,
    beforeEnter: logoutAndRedirect,
    meta: {
      hideNavigation: true
    }
  },
  // Catch every other unsupported route
  {
    path: '/:pathMatch(.*)*',
    name: 'Not Found',
    component: () => import('@/views/error/NotFoundView.vue')
  }
]

const getInitialPath = () => {
  if (window.location.hash.startsWith('#/')) {
    const path = window.location.hash.replace('#/', '')
    window.location.hash = ''
    return path
  }
  return null
}

const initialPath = getInitialPath()
if (initialPath) {
  window.history.replaceState({}, '', initialPath)
}

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, _from, savedPosition) {
    if (to.hash) {
      return { el: to.hash, behavior: 'smooth' }
    } else if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  }
})

// router.beforeEach(async (to, from, next) => {
//   const authStore = useAuthStore()

//   if (to.meta.requiresAuth && !authStore.isAuthenticated) {
//     next({ path: '/login', query: { redirect: to.fullPath } })
//   } else {
//     next()
//   }
// })

export default router
