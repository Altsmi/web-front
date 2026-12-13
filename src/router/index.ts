import { createRouter, createWebHistory } from 'vue-router'
import { findCase } from '@/data/caseStudies'
import { findDesign } from '@/data/designProjects'

/**
 * The whole site is one binder on one screen. The URL only says which section is open,
 * plus an open case file or print, so links and the back button still work.
 * Every route renders nothing: the binder in App.vue reads the route.
 */
const Empty = { render: () => null }

export type Section = 'cover' | 'work' | 'creative' | 'about' | 'contact'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'cover', component: Empty, meta: { section: 'cover' } },
    { path: '/work', name: 'work', component: Empty, meta: { section: 'work' } },
    {
      path: '/work/:slug',
      name: 'case',
      component: Empty,
      meta: { section: 'work' },
      beforeEnter: (to) => !!findCase(String(to.params.slug)) || { name: 'work' },
    },
    { path: '/creative', name: 'creative', component: Empty, meta: { section: 'creative' } },
    {
      path: '/creative/:slug',
      name: 'print',
      component: Empty,
      meta: { section: 'creative' },
      beforeEnter: (to) => !!findDesign(String(to.params.slug)) || { name: 'creative' },
    },
    { path: '/about', name: 'about', component: Empty, meta: { section: 'about' } },
    { path: '/contact', name: 'contact', component: Empty, meta: { section: 'contact' } },
    // Old addresses from the previous site.
    { path: '/work/ux-ui/:slug', redirect: (to) => `/work/${String(to.params.slug)}` },
    { path: '/work/design', redirect: '/creative' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

const TITLES: Record<string, string> = {
  cover: 'Illya Shpylka · UX/UI designer',
  work: 'Work · Illya Shpylka',
  creative: 'Creative · Illya Shpylka',
  about: 'About · Illya Shpylka',
  contact: 'Contact · Illya Shpylka',
}

router.afterEach((to) => {
  const item =
    to.name === 'case'
      ? findCase(String(to.params.slug))?.title
      : to.name === 'print'
        ? findDesign(String(to.params.slug))?.title
        : undefined
  const section = String(to.meta.section ?? 'cover')
  document.title = item ? `${item} · Illya Shpylka` : (TITLES[section] ?? TITLES.cover!)
})

export default router
