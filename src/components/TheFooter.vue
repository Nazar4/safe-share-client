<template>
  <footer>
    <div class="container">
      <nav class="footer-nav padding-block-700">
        <div class="footer-logo">
          <RouterLink to="/" class="footer-logo-text fs-500"> Safe Share </RouterLink>
          <p class="padding-bottom-700 padding-top-300">
            <span class="fw-semi-bold">Safe Share</span> is the simplest way to send and share files over network.
          </p>
        </div>
        <ul v-for="navItem in navItems" :key="navItem.title" class="footer-nav-list">
          <h3 class="fw-semi-bold fs-400 margin-bottom-400">{{ navItem.title }}</h3>
          <li v-for="link in navItem.links" :key="link.value" class="footer-nav-list-item">
            <a v-if="link.external" :href="link.value" target="_blank" rel="noopener noreferrer">
              <i v-if="link.icon" :class="link.icon"></i>
              {{ link.name }}
            </a>
            <RouterLink v-else :to="link.value">{{ link.name }}</RouterLink>
          </li>
        </ul>
      </nav>
      <Divider />
      <div class="terms-conditions padding-bottom-500">
        <p class="copyright">© 2024 Safe Share All rights reserved</p>
        <div class="terms-links">
          <RouterLink to="/info-and-support/privacy-policy">Privacy Policy</RouterLink>
          <Divider layout="vertical" />
          <RouterLink to="/info-and-support/service-terms">Terms of Use</RouterLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { Divider } from 'primevue'
import { readonly } from 'vue'

const navItems = readonly([
  {
    title: 'Products',
    links: [
      { name: 'Overview', value: '/overview' },
      { name: 'Safe Share', value: '/' }
    ]
  },
  {
    title: 'Info ans Support',
    links: [
      { name: 'Privacy Policy', value: '/info-and-support/privacy-policy' },
      { name: 'Terms of Service', value: '/info-and-support/service-terms' },
      { name: 'About us', value: '/info-and-support/about-us' }
    ]
  },
  {
    title: 'Follow us',
    links: [
      { name: 'Facebook', value: 'https://www.facebook.com/safe-share', external: true, icon: 'pi pi-facebook' },
      { name: 'Instagram', value: 'https://www.instagram.com/safe-share', external: true, icon: 'pi pi-instagram' },
      { name: 'Twitter', value: 'https://twitter.com/safe-share', external: true, icon: 'pi pi-twitter' }
    ]
  }
])
</script>

<style scoped lang="css">
.footer-nav {
  display: flex;
  justify-content: space-between;
  align-items: start;

  .footer-logo {
    display: flex;
    flex-direction: column;
    flex: 0 0 max-content;

    .footer-logo-text {
      color: var(--ss-primary-color);

      &:hover,
      &:focus-visible {
        color: var(--ss-primary-800);
      }
    }
  }

  .footer-nav-list {
    flex: 0 0 fit-content;
    list-style: none;

    h3 {
      color: var(--ss-primary-600);
    }

    .footer-nav-list-item {
      padding: 0.35rem 0;
    }

    a {
      color: var(--ss-primary-500);

      &:hover,
      &:focus-visible {
        color: var(--ss-primary-800);
      }
    }
  }
}
.terms-conditions {
  display: flex;
  justify-content: space-between;

  .copyright {
    color: var(--ss-primary-300);
  }

  .terms-links {
    display: flex;

    & > a {
      color: var(--ss-primary-500);

      &:hover,
      &:focus-visible {
        color: var(--ss-primary-800);
      }
    }
  }
}
</style>
