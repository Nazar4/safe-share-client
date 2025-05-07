<template>
  <div class="container margin-block-600">
    <section class="padding-block-900 padding-inline-700">
      <div class="hero-content">
        <div class="hero-title">
          <h1>Send big files, hassle-free</h1>
        </div>
        <p class="fs-400">
          Safe Share makes it easy to quickly share your files without limitations, getting your ideas where they need
          to go.
        </p>
        <Button v-slot="slotProps" asChild rounded size="large">
          <RouterLink :to="{ name: ROUTE_NAME_SIGNUP }" :class="slotProps.class">Get Started</RouterLink>
        </Button>
      </div>
    </section>
    <section class="padding-block-900">
      <div class="even-columns bg-clr-custom" style="--ss-bg-color: var(--ss-fuchsia-200)">
        <div class="benefit-info-container">
          <div class="benefit-info">
            <div class="pill-link">
              <i class="pi pi-upload"></i>
              Share
            </div>
            <div>
              <h2 class="fs-500 margin-bottom-400">Fast, easy sharing</h2>
              <p class="fs-200">
                Easily collaborate and stay organized with smart, shareable content collections called stacks, making
                sure colleagues, clients, and vendors have the info they need.
              </p>
            </div>
            <Button v-slot="slotProps" asChild severity="info">
              <RouterLink :to="{ name: ROUTE_NAME_ABOUT_US }" :class="slotProps.class">Learn about us</RouterLink>
            </Button>
          </div>
        </div>
        <div class="benefit-image-container">
          <img src="/images/easy-sharing.png" alt="Fast Easy Sharing" loading="lazy" class="benefit-image" />
        </div>
      </div>
    </section>
    <section class="padding-bottom-900">
      <div class="even-columns bg-clr-custom" style="--ss-bg-color: var(--ss-zinc-200)">
        <div class="benefit-info-container">
          <div class="benefit-info">
            <div class="pill-link" style="--ss-pill-bg-clr: var(--ss-zinc-300); --ss-pill-clr: var(--ss-zinc-700)">
              <i class="pi pi-lock"></i>
              Safe Transfers
            </div>
            <div>
              <h2 class="fs-500 margin-bottom-400">Unmatched security</h2>
              <p class="fs-200 margin-bottom-400">
                Collaborate across teams no matter where you are in the world, without your files getting into the wrong
                hands –– your safety is our priority.
              </p>
              <h4 class="fs-300">Manage access</h4>
              <p class="fs-200 margin-bottom-400">
                Monitor and filter permissions across multiple cloud apps from one interface.
              </p>
              <h4 class="fs-300">Protect what matters</h4>
              <p class="fs-200">Ensure only authorized users can view sensitive content.</p>
            </div>
            <Button v-slot="slotProps" asChild rounded size="large">
              <RouterLink :to="{ name: ROUTE_NAME_SIGNUP }" :class="slotProps.class">Start now</RouterLink>
            </Button>
          </div>
        </div>
        <div class="benefit-image-container">
          <img src="/images/safe-sharing.webp" alt="Safe Sharing" loading="lazy" class="benefit-image" />
        </div>
      </div>
    </section>
    <section class="padding-bottom-900">
      <div class="even-columns bg-clr-custom" style="--ss-bg-color: var(--ss-green-50)">
        <div class="benefit-info-container">
          <div class="benefit-info">
            <div class="pill-link" style="--ss-pill-bg-clr: var(--ss-lime-300); --ss-pill-clr: var(--ss-lime-900)">
              <i class="pi pi-send"></i>
              Personalize
            </div>
            <div>
              <h2 class="fs-500 margin-bottom-400">Send large files via email or personal link</h2>
              <p class="fs-200 margin-bottom-400">
                Share a live link or personalized email – your choice. Your customers do not need to be registered in
                the system to receive your files. Simply focus on what matters for your business.
              </p>
            </div>
            <Button v-slot="slotProps" asChild rounded size="large">
              <RouterLink :to="{ name: ROUTE_NAME_PRIVACY_POLICY }" :class="slotProps.class">
                Get acquinted with policies
              </RouterLink>
            </Button>
          </div>
        </div>
        <div class="benefit-image-container">
          <img src="/images/send-files.webp" alt="Send files" loading="lazy" class="benefit-image" />
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ROUTE_NAME_ABOUT_US, ROUTE_NAME_PRIVACY_POLICY, ROUTE_NAME_SIGNUP } from '@/router/index.js'
import { Button } from 'primevue'
</script>

<style lang="css" scoped>
.hero-content {
  max-width: 600px;
  margin: 0 auto;
  text-align: center;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: var(--ss-size-600);

  .hero-title {
    font-size: var(--ss-fs-800);
    color: var(--ss-primary-900);
  }
}

.benefit-info-container {
  display: flex;
  flex-flow: column;
  justify-content: center;
  align-items: flex-start;
  padding: var(--ss-size-700);

  .benefit-info {
    display: flex;
    justify-content: flex-start;
    align-items: flex-start;
    flex-flow: column;
    gap: var(--ss-size-400);
    color: var(--ss-primary-800);
  }
}

.benefit-image-container {
  place-self: stretch stretch;

  .benefit-image {
    object-fit: cover;
    width: 100%;
    height: 100%;
  }
}

.pill-link {
  --ss-pill-bg-clr: var(--ss-pink-400);
  --ss-pill-clr: var(--ss-rose-900);
  background-color: var(--ss-pill-bg-clr);
  color: var(--ss-pill-clr);
  border-radius: 0.25rem;
  font-size: var(--ss-fs-200);
}
</style>
