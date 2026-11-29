// Pictures of the journeys' steps, of two kinds. A normal run takes
// neither.
//
// - Full-page screenshots, named in order, for a quick look at the whole
//   app without clicking through it: `shot`, when SCREENSHOT_DIR is set
//   (npm run e2e:screenshots, into a folder git ignores).
// - The handbook's pictures, cut to what a step shows: `picture`, when
//   HANDBOOK_SHOTS is set (npm run handbook:shots), into
//   handbook/public/bilder, where they are committed. The handbook refers to
//   them by name (scripts/handbook.test.mjs). A run that changes nothing
//   visible writes the same pixels, so a picture shows up in a diff only
//   when what it shows has changed: what differs from run to run (a key, a
//   QR code, a checksum, a time, an id) is masked, and the test server's
//   address reads as an example address.

import { mkdirSync } from 'node:fs'
import path from 'node:path'
import type { Locator, Page } from '@playwright/test'
import { BASE_PATH } from './base.ts'

// Toasts sit at the bottom of the window; in a picture of the whole page
// they would land over whatever is at that height, so the picture leaves
// them out, only while it is taken. Through the element's style object:
// the app's Content-Security-Policy refuses an injected stylesheet.
async function toastsShown(page: Page, shown: boolean): Promise<void> {
  await page.locator('.toasts').evaluateAll((regions, visibility) => {
    for (const region of regions) (region as HTMLElement).style.visibility = visibility
  }, shown ? '' : 'hidden')
}

export async function shot(page: Page, name: string): Promise<void> {
  const dir = process.env.SCREENSHOT_DIR
  if (!dir) return
  mkdirSync(dir, { recursive: true })
  await toastsShown(page, false)
  await page.screenshot({ path: path.join(dir, `${name}.png`), fullPage: true })
  await toastsShown(page, true)
}

/** The address a handbook picture shows where the app names its own: a school's, as the operator guide writes it. */
const EXAMPLE_ADDRESS = 'wahl.example.org'

/** The tallest a picture gets: a long list shows its start. */
const MAX_HEIGHT = 1200

/** The colour of a masked area: a key, a QR code, a checksum, a time or an id. */
const MASK_COLOR = '#d5d9e0'

/**
 * What differs from run to run in a text, as a fixed stand-in of the same
 * shape: a time, a SHA-256 and an id. Painted over, the stand-in keeps the
 * bar's width the same in every run.
 */
const VARYING: readonly (readonly [pattern: string, standIn: string])[] = [
  ['\\d{1,2}\\.\\d{1,2}\\.\\d{4},\\s\\d{2}:\\d{2}', '00.00.0000, 00:00'],
  ['[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', '00000000-0000-0000-0000-000000000000'],
  ['[0-9a-f]{64}', '0'.repeat(64)],
]

/**
 * Every text of the page that names the test server's address, with the
 * example address in its place, and every part of a text that differs
 * from run to run painted over, until the returned function puts the
 * original texts back. The journey goes on after the picture as it was:
 * the page's own text nodes are set aside, not changed, so an update that
 * reaches them meanwhile is there when they return.
 */
async function standIns(page: Page): Promise<() => Promise<void>> {
  const served = `${new URL(page.url()).host}${BASE_PATH}`
  const handle = await page.evaluateHandle(({ served, example, varying, color }) => {
    const pattern = new RegExp(`(${varying.map(([source]) => source).join('|')})`)
    const standIn = (part: string) => varying.find(([source]) => new RegExp(`^${source}$`).test(part))?.[1] ?? part
    const texts: Text[] = []
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) texts.push(node as Text)
    const changed: [Text, Node[]][] = []
    for (const text of texts) {
      const data = text.data.replaceAll(`http://${served}`, `https://${example}`).replaceAll(served, example)
      // With the pattern's group, every odd part is what it matched.
      const parts = data.split(pattern)
      if (data === text.data && parts.length === 1) continue
      const nodes = parts.flatMap((part, index): Node[] => {
        if (index % 2 === 0) return part === '' ? [] : [document.createTextNode(part)]
        const bar = document.createElement('span')
        bar.textContent = standIn(part)
        bar.style.background = color
        bar.style.color = 'transparent'
        bar.style.borderRadius = '2px'
        return [bar]
      })
      text.replaceWith(...nodes)
      changed.push([text, nodes])
    }
    return changed
  }, { served, example: EXAMPLE_ADDRESS, varying: VARYING, color: MASK_COLOR })
  return async () => {
    await handle.evaluate((changed) => {
      for (const [text, nodes] of changed) {
        nodes[0]?.parentNode?.insertBefore(text, nodes[0])
        for (const node of nodes) node.parentNode?.removeChild(node)
      }
    })
    await handle.dispose()
  }
}

/**
 * The handbook's picture `name` (handbook/public/bilder/<name>.png): the page
 * cut to the box around every element of `of`, with `pad` pixels around it,
 * at most MAX_HEIGHT pixels from its top, one image pixel per CSS pixel.
 * The elements of `mask` are painted over, and so is every time, checksum
 * and id in a text.
 */
export async function picture(page: Page, name: string, of: Locator | readonly Locator[], { pad = 16, mask = [] }: { pad?: number, mask?: Locator[] } = {}): Promise<void> {
  if (!process.env.HANDBOOK_SHOTS) return
  // From the top of the page, where a box's position in the viewport is its position in the page, which the clip needs.
  await page.evaluate(() => window.scrollTo(0, 0))
  const boxes = []
  for (const locator of [of].flat()) {
    const box = await locator.boundingBox()
    if (box === null) throw new Error(`An element of the picture ${name} is not on the page`)
    boxes.push(box)
  }
  const extent = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }))
  const left = Math.max(0, Math.min(...boxes.map((b) => b.x)) - pad)
  const top = Math.max(0, Math.min(...boxes.map((b) => b.y)) - pad)
  const right = Math.min(extent.width, Math.max(...boxes.map((b) => b.x + b.width)) + pad)
  const bottom = Math.min(extent.height, Math.max(...boxes.map((b) => b.y + b.height)) + pad, top + MAX_HEIGHT)
  const dir = path.join(import.meta.dirname, '..', '..', 'handbook', 'public', 'bilder')
  mkdirSync(dir, { recursive: true })
  const restore = await standIns(page)
  await toastsShown(page, false)
  try {
    await page.screenshot({
      path: path.join(dir, `${name}.png`),
      fullPage: true,
      clip: { x: Math.round(left), y: Math.round(top), width: Math.round(right - left), height: Math.round(bottom - top) },
      scale: 'css',
      animations: 'disabled',
      caret: 'hide',
      mask,
      maskColor: MASK_COLOR,
    })
  } finally {
    await toastsShown(page, true)
    await restore()
  }
}
