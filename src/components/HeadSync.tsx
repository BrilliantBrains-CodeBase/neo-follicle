import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { pageByPath } from '../seo/pages'

/** Set a <meta> by name/property, creating it if missing or removing it when the value is empty. */
function setMeta(attr: 'name' | 'property', key: string, value: string | number | null | undefined) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (value === null || value === undefined || value === '') {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', String(value))
}

/**
 * Keeps <title>, meta description, robots, canonical, Open Graph and Twitter
 * tags in step on client-side navigation.
 *
 * Every URL's <head> is prerendered (scripts/prerender.mjs), so crawlers and
 * first loads are already correct. But in-app <Link> navigation swaps only
 * the body: without this, the tab title, a bookmark, a link shared from the
 * browser's share sheet, or an SEO browser extension inspecting the page all
 * see the FIRST page's title, robots, share image and canonical.
 */
export default function HeadSync() {
  const { pathname } = useLocation()

  useEffect(() => {
    const page = pageByPath[pathname]
    if (!page) return
    document.title = page.title
    setMeta('name', 'description', page.description)
    setMeta('name', 'robots', page.robots)
    // The noindex landing pages carry no canonical, so the tag comes and goes.
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!page.canonical) canonical?.remove()
    else {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.appendChild(canonical)
      }
      canonical.href = page.canonical
    }

    const { og, twitter } = page
    setMeta('property', 'og:title', og.title)
    setMeta('property', 'og:type', og.type)
    setMeta('property', 'og:description', og.description)
    setMeta('property', 'og:url', og.url)
    setMeta('property', 'og:image', og.image)
    setMeta('property', 'og:image:secure_url', og.image)
    setMeta('property', 'og:image:width', og.imageWidth)
    setMeta('property', 'og:image:height', og.imageHeight)
    setMeta('property', 'og:image:alt', og.imageAlt)
    setMeta('name', 'twitter:card', twitter.card)
    setMeta('name', 'twitter:title', twitter.title)
    setMeta('name', 'twitter:description', twitter.description)
    setMeta('name', 'twitter:image', twitter.image)
    setMeta('name', 'twitter:image:alt', og.imageAlt)
  }, [pathname])

  return null
}
