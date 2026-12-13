import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { Section } from '@/router'

export const SECTIONS: Section[] = ['cover', 'work', 'creative', 'about', 'contact']

/** Reads and changes what is open in the binder. The URL is the single source of truth. */
export function useFolder() {
  const route = useRoute()
  const router = useRouter()

  const section = computed(() => (route.meta.section as Section | undefined) ?? 'cover')
  const caseSlug = computed(() => (route.name === 'case' ? String(route.params.slug) : null))
  const printSlug = computed(() => (route.name === 'print' ? String(route.params.slug) : null))

  const go = (s: Section) => router.push(s === 'cover' ? '/' : `/${s}`)
  const openCase = (slug: string) => router.push(`/work/${slug}`)
  const closeCase = () => router.push('/work')
  const openPrint = (slug: string) => router.push(`/creative/${slug}`)
  const stepPrint = (slug: string) => router.replace(`/creative/${slug}`)
  const closePrint = () => router.push('/creative')

  return { section, caseSlug, printSlug, go, openCase, closeCase, openPrint, stepPrint, closePrint }
}
