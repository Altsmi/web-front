# Portfolio Website

Personal UX/UI portfolio of Illya Shpylka. The whole site is one binder on a dark cutting mat:
a smoked acrylic cover, plastic dividers with tabs (Work, Creative, About, Contact) that flip like
a book, stapled paper sheets, case files that pull out as one long paper, and prints that lift
off the desk.

## Stack

- Vue 3 + TypeScript
- Vue Router (the URL says what is open: `/work`, `/work/ninox`, `/creative/solaris-poster`, ...)
- Plain CSS (`src/styles`), self-hosted fonts via Fontsource

## Where things live

- `src/data/caseStudies.ts` – UX/UI case files. Each one: hero image, Role / Time / Tools /
  Platform, then named sections. A section can have text, stats, cards, a list and image rows,
  or only images. Text that starts with `[` is a placeholder and shows in red.
- `src/data/designProjects.ts` – creative projects (collage + lightbox).
- `src/data/about.ts`, `src/data/site.ts` – bio, résumé rows, email, LinkedIn, résumé PDF.
- `src/components/BinderDesk.vue` – desktop (1440 × 900 stage, scaled to fit).
- `src/components/BinderMobile.vue` – under 900px wide: side-bound folder with a tab column.
- `src/styles/base.css` – tokens and shared pieces, `desk.css` and `mobile.css` per layout.
- `public/textures` – paper, plastic, kraft and brushed metal textures (kept very subtle).

## Scripts

- `npm run dev` – start the dev server
- `npm run build` – type-check and build to `dist/`
- `npm run preview` – serve the build locally
- `npm run lint` – oxlint + eslint
