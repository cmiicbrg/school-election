// The handbooks (handbook/) stay whole without building the site, which
// only CI's lint job and release tags do (.github/workflows/handbook.yml):
// every page of handbook/.vitepress/pages.ts exists and no other page
// does; every picture a page shows is one the journeys take (`picture` in
// e2e/specs), and every picture they take is shown and committed, with no
// other picture beside them. `shot` is not one of them: it writes the
// full-page screenshots of npm run e2e:screenshots, which git ignores.
// Every page the app links to (apps/web/src/lib/handbook.ts) exists.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { HANDBOOKS } from '../handbook/.vitepress/pages.ts'
import { HANDBOOK_PAGES, HANDBOOK_URL, handbookFor } from '../apps/web/src/lib/handbook.ts'
import { ROLE_LABELS } from '../apps/web/src/lib/labels.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const site = join(root, 'handbook')
const committed = join(site, 'public', 'bilder')

/** Every Markdown file under `dir`, as a path relative to the site; node_modules, public and .vitepress left out. */
function pages(dir = site) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.') || entry.name === 'public') return []
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return pages(path)
    return entry.name.endsWith('.md') ? [relative(site, path)] : []
  })
}

/** The pictures a page shows: `/bilder/<name>.png`. */
function picturesOf(page) {
  return [...readFileSync(join(site, page), 'utf8').matchAll(/\/bilder\/([\w-]+)\.png/g)].map(([, name]) => name)
}

/** The pictures the journeys take: `picture(page, '<name>'` in e2e/specs. */
function taken() {
  const specs = join(root, 'e2e', 'specs')
  return new Set(readdirSync(specs).flatMap((spec) => [...readFileSync(join(specs, spec), 'utf8').matchAll(/picture\(\w+, '([\w-]+)'/g)].map((match) => match[1])))
}

test('every page of the handbooks exists, and no other page does', () => {
  const expected = ['index.md', ...HANDBOOKS.flatMap((handbook) => handbook.pages.map(([file]) => join(handbook.folder, `${file === '' ? 'index' : file}.md`)))]
  assert.deepEqual(pages().sort(), expected.sort())
})

test('a page shows only pictures a journey takes, and every one it takes is shown', () => {
  const names = taken()
  const shown = new Set()
  for (const page of pages()) {
    for (const name of picturesOf(page)) {
      assert.ok(names.has(name), `${page}: no journey takes /bilder/${name}.png`)
      shown.add(name)
    }
  }
  assert.deepEqual([...names].filter((name) => !shown.has(name)).sort(), [], 'pictures the journeys take that no page shows')
})

test('every picture the journeys take is committed, and no other picture is', () => {
  const files = [...taken()].map((name) => `${name}.png`).sort()
  assert.ok(files.length > 0, 'the journeys take pictures')
  assert.deepEqual(existsSync(committed) ? readdirSync(committed).sort() : [], files, 'handbook/public/bilder: run npm run handbook:shots')
})

test('every handbook has a start page, which the navigation opens', () => {
  for (const handbook of HANDBOOKS) {
    assert.equal(handbook.pages[0]?.[0], '', `${handbook.folder} starts with its index`)
    assert.ok(existsSync(join(site, handbook.folder, 'index.md')), handbook.folder)
  }
})

test('every page the app links to exists, the help link\'s for every role among them', () => {
  for (const [name, path] of Object.entries(HANDBOOK_PAGES)) {
    // The site's clean URLs: a folder's address opens its index.md, a page's its own file.
    const page = path === '' || path.endsWith('/') ? `${path}index.md` : `${path}.md`
    assert.ok(existsSync(join(site, page)), `${name}: ${HANDBOOK_URL}${path} → handbook/${page}`)
  }
  for (const role of [...Object.keys(ROLE_LABELS), undefined]) {
    assert.ok(Object.hasOwn(HANDBOOK_PAGES, handbookFor(role)), `the help link for ${role ?? 'no termin'}`)
  }
})
