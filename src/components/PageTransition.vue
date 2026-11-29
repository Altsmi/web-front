<script setup lang="ts">
import { pageLeft } from '@/router/scrollSignal'
</script>

<template>
  <Transition
    mode="out-in"
    appear
    enter-active-class="transition duration-500 ease-out"
    enter-from-class="opacity-0"
    leave-active-class="transition duration-200 ease-in"
    leave-to-class="opacity-0"
    @after-leave="pageLeft"
  >
    <slot />
  </Transition>
</template>
