import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

export const ROUTE_NAME_HOME = 'Home'
export const ROUTE_NAME_LOGIN = 'Login'
export const ROUTE_NAME_LOGOUT = 'Logout'
export const ROUTE_NAME_SIGNUP = 'Signup'
export const ROUTE_NAME_CONFIRM_SIGNUP = 'Confirm Signup'
export const ROUTE_NAME_INVITES = 'Invites'
export const ROUTE_NAME_STORAGE = 'Storage'
export const ROUTE_NAME_MEMBERS = 'Group'
export const ROUTE_NAME_SETTINGS = 'Settings'
export const ROUTE_NAME_ACCOUNT_SETTINGS = 'Account Settings'
export const ROUTE_NAME_WORKSPACE_SETTINGS = 'Workspace Settings'
export const ROUTE_NAME_RESET_PASSWORD = 'Reset Password'

const mustBeAuthenticated = async (to) => {
  const authStore = useAuthStore()
  if (!authStore.isAuthenticated) {
    if (!(await authStore.currentUserPresent()) && to.meta.requiresAuth) {
      return { name: ROUTE_NAME_LOGIN, query: { redirect: to.fullPath } }
    }
  }
}

const mustBeUnauthenticated = async (to, from) => {
  const authStore = useAuthStore()
  if (authStore.isAuthenticated) {
    return from.name ? { name: from.name } : { name: 'Home' }
  }
}

const logoutAndRedirect = async () => {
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
    children: [
      {
        path: '',
        name: ROUTE_NAME_SIGNUP,
        component: () => import('@/views/signup/SignupView.vue')
      },
      {
        path: '/confirm-email',
        name: ROUTE_NAME_CONFIRM_SIGNUP,
        component: () => import('@/views/signup/ConfirmEmailView.vue')
      }
    ],
    beforeEnter: mustBeUnauthenticated
  },
  {
    path: '/logout',
    name: ROUTE_NAME_LOGOUT,
    beforeEnter: logoutAndRedirect
  },
  {
    path: '/invites',
    name: ROUTE_NAME_INVITES,
    component: () => import('@/views/invites/InvitesView.vue'),
    beforeEnter: mustBeAuthenticated,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/storage',
    name: ROUTE_NAME_STORAGE,
    component: () => import('@/views/storage/StorageView.vue'),
    beforeEnter: mustBeAuthenticated,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/members',
    name: ROUTE_NAME_MEMBERS,
    component: () => import('@/views/members/MembersView.vue'),
    beforeEnter: mustBeAuthenticated,
    meta: {
      requiresAuth: true
    }
  },
  {
    path: '/settings',
    beforeEnter: mustBeAuthenticated,
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: { name: ROUTE_NAME_ACCOUNT_SETTINGS }
      },
      {
        path: 'account',
        name: ROUTE_NAME_ACCOUNT_SETTINGS,
        component: () => import('@/views/account/AccountView.vue')
      },
      {
        path: 'workspace',
        name: ROUTE_NAME_WORKSPACE_SETTINGS,
        component: () => import('@/views/account/WorkSpaceView.vue')
      }
    ]
  },
  {
    path: '/reset-password',
    name: ROUTE_NAME_RESET_PASSWORD,
    component: () => import('@/views/account/ResetPasswordView.vue')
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

export default router
