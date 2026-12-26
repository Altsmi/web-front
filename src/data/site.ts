/** Name, links and the lines on the name sticker. One place to change them. */
export const site = {
  name: 'Illya Shpylka',
  role: 'UX/UI and graphic designer',
  based: 'Toronto, ON',
  status: 'Open to design roles',
  email: 'illya.shpylka@gmail.com',
  linkedin: 'https://www.linkedin.com/in/illya-shpylka-a60315198/',
  resume: '/Illya_Shpylka_Resume_UX-UI.pdf',
  photo: '/Illya-sm.webp',
  photoCaption: 'Toronto',
}

export const mailto = (subject = 'Hello Illya', body = '') =>
  `mailto:${site.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`
