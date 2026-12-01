import { defineEventHandler, getRequestURL, sendRedirect } from 'h3'

/** Permanent redirect so `/page/` and `/page` are one URL. */
export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  if (url.pathname.length <= 1 || !url.pathname.endsWith('/')) return
  const path = url.pathname.replace(/\/+$/, '') || '/'
  return sendRedirect(event, path + url.search, 301)
})
