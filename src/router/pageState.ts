import { ref } from 'vue'
import type { RouteRecordNameGeneric } from 'vue-router'

// Case study pages have their own top (back arrow), so the site nav stays off.
const caseStudyRoutes = ['work-ux-ui-project', 'work-ux-ui-studies']

export const isCaseStudy = (name: RouteRecordNameGeneric | undefined) =>
  caseStudyRoutes.includes(String(name))

/** The page that has finished landing. Differs from the route while a page change is playing. */
export const settledName = ref('')
