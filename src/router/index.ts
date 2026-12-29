import { createRouter, createWebHistory } from 'vue-router'
import { findCase } from '@/data/caseStudies'
import { findDesign } from '@/data/designProjects'
import { site } from '@/data/site'
import { home } from '@/swiss/moves'

/**
 * Pages: home (all work), a project page with its full case sliding in on top, and About.
 * Graphic design pieces open in the image viewer over the home page. Every route renders
 * nothing itself: App.vue reads the route and draws the page on the grid.
 */
const Empty = { render: () => null }

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: Empty },
    {
      path: '/work/:slug',
      name: 'project',
      component: Empty,
      beforeEnter: (to) => !!findCase(String(to.params.slug)) || { name: 'home' },
    },
    {
      path: '/work/:slug/case',
      name: 'case',
      component: Empty,
      beforeEnter: (to) => {
        const c = findCase(String(to.params.slug))
        if (!c) return { name: 'home' }
        // image-first projects have everything on the page itself
        return c.brand ? `/work/${c.slug}` : true
      },
    },
    {
      path: '/creative/:slug',
      name: 'creative',
      component: Empty,
      beforeEnter: (to) => !!findDesign(String(to.params.slug)) || { name: 'home' },
    },
    { path: '/about', name: 'about', component: Empty },
    // Addresses from earlier versions of the site.
    { path: '/work', redirect: '/' },
    { path: '/creative', redirect: '/' },
    { path: '/contact', redirect: '/about' },
    { path: '/work/ux-ui/:slug', redirect: (to) => `/work/${String(to.params.slug)}` },
    { path: '/work/design', redirect: '/' },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior: (to, from) => {
    // opening or closing the full case or a print keeps the page where it was
    const base = (n: unknown) => (n === 'case' ? 'project' : n === 'creative' ? 'home' : n)
    if (base(to.name) === base(from.name) && to.params.slug === from.params.slug) return false
    if (to.name === 'creative' && from.name === 'home') return false
    if (to.name === 'home' && from.name === 'creative') return false
    // back home, the page is where it was left
    return { top: to.name === 'home' ? home.top : 0 }
  },
})

const NAME = site.name
router.afterEach((to) => {
  const slug = String(to.params.slug ?? '')
  const t =
    to.name === 'project' || to.name === 'case'
      ? findCase(slug)?.title
      : to.name === 'creative'
        ? (findDesign(slug)?.label ?? findDesign(slug)?.title)
        : to.name === 'about'
          ? 'About'
          : undefined
  document.title = t ? `${t} / ${NAME}` : `${NAME}, ${site.role}`
})

export default router
