<script setup lang="ts">
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import GalleryViewer from '@/components/GalleryViewer.vue'
import PageTransition from '@/components/PageTransition.vue'
import SiteCursor from '@/components/SiteCursor.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import SiteNav from '@/components/SiteNav.vue'
import { isCaseStudy, settledName } from '@/router/pageState'

const route = useRoute()
settledName.value = String(route.name)

// Case study pages have their own top (back arrow), so the site nav stays off.
// It stays until a case study has landed, and comes back the moment you leave one.
const showNav = computed(() => !(isCaseStudy(route.name) && isCaseStudy(settledName.value)))
</script>

<template>
  <div class="relative flex min-h-dvh flex-col overflow-x-clip">
    <SiteNav v-if="showNav" />

    <RouterView v-slot="{ Component, route: viewRoute }">
      <PageTransition>
        <div :key="viewRoute.path" class="flex flex-1 flex-col">
          <main class="flex flex-1 flex-col">
            <component :is="Component" />
          </main>
          <SiteFooter v-if="!isCaseStudy(viewRoute.name)" :home="viewRoute.name === 'home'" />
        </div>
      </PageTransition>
    </RouterView>

    <GalleryViewer />
    <SiteCursor />
  </div>
</template>
