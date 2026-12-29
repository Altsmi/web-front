<script setup lang="ts">
/**
 * Everything on the home page under its strips: the links and the work. Desktop and tablet have two
 * walls that scroll separately, projects on the left and prints on the right. Phones get one normal
 * page: projects at full width, then prints in two columns.
 */
import { computed } from 'vue'
import { RY, ratio, type Mode } from '../layout'
import { PHONE, WALL_Y } from '../pages'
import { cases, prints, type WorkTile } from '../work'
import HomeLinks from './HomeLinks.vue'
import WorkPiece from './WorkPiece.vue'
import WorkWall, { type WallColumn } from './WorkWall.vue'

const props = defineProps<{
  mode: Mode
  /** Height of the walls. */
  wallH: number
  /** False while something covers the home page. */
  running: boolean
}>()

/** Each wall's left edge and width, and how its columns and project pictures are sized. */
const WALLS = {
  d: { left: { x: 24, w: 825, h: 568 }, right: { x: 873, w: 542, cols: [0, 283], tw: 259 } },
  t: { left: { x: 24, w: 516, h: 420 }, right: { x: 564, w: 246, cols: [0], tw: 246 } },
}
const LINKS = { d: [1156, 24], t: [564, 172], p: [16, 320] } as const

const size = (it: WorkTile, w: number) => ({ it, w, h: Math.round(w / ratio(it.thumb)) })
const walls = computed(() => {
  if (props.mode === 'p') return undefined
  const { left, right } = WALLS[props.mode]
  const { cols, tw } = right
  const a: WallColumn[] = [{ left: 0, items: cases.map((it) => ({ it, w: left.w, h: left.h })) }]
  const b: WallColumn[] = cols.map((x, k) => ({
    left: x,
    items: prints.filter((_, i) => i % cols.length === k).map((it) => size(it, tw)),
  }))
  return { y: WALL_Y[props.mode], left: { ...left, columns: a }, right: { ...right, columns: b } }
})
const at = (x: number, y: number) => ({ left: x + 'px', top: y + 'px' })
</script>

<template>
  <HomeLinks :mode="mode" :style="at(LINKS[mode][0], LINKS[mode][1])" />
  <template v-if="walls">
    <WorkWall
      :style="at(walls.left.x, walls.y)"
      :columns="walls.left.columns"
      :w="walls.left.w"
      :h="wallH"
      name="over"
      label="Projects"
      main
      :running="running"
    />
    <WorkWall
      :style="at(walls.right.x, walls.y)"
      :columns="walls.right.columns"
      :w="walls.right.w"
      :h="wallH"
      name="under"
      label="Graphic design"
      :running="running"
    />
  </template>
  <template v-else>
    <WorkPiece
      v-for="(it, i) in cases"
      :key="it.slug"
      class="put"
      :style="at(16, RY(PHONE.cases + 2 * i))"
      :it="it"
      :w="358"
      :h="272"
      name="over"
      :running="running"
    />
    <!-- two grid rows each, the name on the last small row; the left column starts under the heading -->
    <WorkPiece
      v-for="(it, i) in prints"
      :key="it.slug"
      class="put"
      :style="at(i % 2 ? 16 : 203, RY(PHONE.prints + (i % 2) + 2 * Math.floor(i / 2)))"
      :it="it"
      :w="171"
      :h="247.2"
      name="under"
      short
      :running="running"
    />
  </template>
</template>
