<template>
  <InfoSupportLayout>
    <template #header>
      <div class="about-us-title">
        <h1>Story</h1>
      </div>
    </template>
    <template #main-content>
      <div class="about-us-content">
        <h2>Welcome to Safe Share</h2>
        <p>
          Founded in 2024 as the simplest way to send big files around the world, Safe Share has since grown into an
          ecosystem of creative productivity tools. The company's suite of tools is specifically designed for creative
          professionals, enabling collaboration, co-creation and client management across their workflow process.
        </p>
        <p>
          Safe Share has long been a champion of using business as a force for good. The company famously donates 30% of
          its advertising real estate to raise awareness for artists and creative work.
        </p>
        <Divider class="margin-block-700" />
        <h2>Commitment to the creative community</h2>
        <p>
          Safe Share believes creativity is the driving force behind humankind, and the company takes pride in
          supporting the global community of creatives who rely on its tools every single day.
        </p>
        <p>
          Since the beginning Safe Share has donated 30% of advertising real estate to raise awareness for artists,
          creative work, and some of the world's most pressing issues. This has led to partnerships with artists and
          organizations.
        </p>
        <p>
          Safe Share is built on a foundation of design-driven businesses including Oy, Bas Beerens' creative studio,
          and Present Plus, founded by Damian Bradfield and Nalden (subsequently acquired by WeTransfer.) As a result,
          from day one, the business prioritizes user experience, making its features beautiful, frictionless, and
          unobtrusive.
        </p>
      </div>
    </template>
  </InfoSupportLayout>
</template>

<script setup>
import { Divider } from 'primevue'
import InfoSupportLayout from './InfoSupportLayout.vue'
</script>

<style scoped lang="css">
.about-us-title {
  display: flex;
  justify-content: center;
  align-items: center;
  margin: var(--ss-size-700);
  font-size: var(--ss-fs-700);
  color: var(--ss-primary-900);
}

.about-us-content {
  & * {
    color: var(--ss-primary-700);
  }

  & p {
    margin-bottom: var(--ss-size-300);
  }

  & h2 {
    margin-block: var(--ss-size-400);
  }
}
</style>
