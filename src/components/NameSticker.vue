<script setup lang="ts">
import { site } from '@/data/site'
</script>

<!-- Glossy vinyl sticker with a faint holographic shine that follows the pointer (--hx). -->
<template>
  <div class="sticker">
    <small>Name</small>
    <p class="sticker-name">{{ site.name.toLowerCase() }}.</p>
    <dl>
      <dt>Role</dt>
      <dd>{{ site.role }}</dd>
      <dt>Based</dt>
      <dd>{{ site.based }}</dd>
      <dt>Status</dt>
      <dd>{{ site.status }}</dd>
    </dl>
  </div>
</template>
