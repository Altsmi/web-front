<script setup lang="ts">
import { computed } from 'vue'
import { hoverPrint } from '@/composables/useHoverPrint'
import { deskImage, designProjects, thumbOf, type DesignProject } from '@/data/designProjects'

/**
 * Left page of Creative: a little light table. The print the pointer is on in the
 * sleeves is dealt onto it, bigger, with its name and tools. Until then it shows the first one.
 */
const shown = computed(
  () => designProjects.find((p) => p.slug === hoverPrint.value) ?? designProjects[0]!,
)
const count = (p: DesignProject) => (p.cover ? 1 : 0) + p.images.length
</script>

<template>
  <div class="intro2 ctable">
    <h2 class="sh-title">Creative</h2>
    <p>Graphic design, posters and brand work. The side of me that cares about type and layout.</p>
    <div class="tbl" aria-hidden="true">
      <div class="slot-t">
        <Transition name="deal">
          <figure :key="shown.slug" class="tprint">
            <span class="tape"></span>
            <img :src="thumbOf(deskImage(shown))" alt="" draggable="false" />
          </figure>
        </Transition>
      </div>
      <div class="tcap">
        <b>{{ shown.label ?? shown.title }}</b>
        <span>
          {{ shown.tools.join(', ') }}
          <template v-if="count(shown) > 1"><br />{{ count(shown) }} prints in the set</template>
        </span>
        <em>{{ hoverPrint ? 'click it to take it out' : 'point at a print to see it here' }}</em>
      </div>
    </div>
  </div>
</template>
