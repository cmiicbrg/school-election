import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { BASE_PATH_META, FORM_OF_ADDRESS_META, loadWebIndex, withBasePath, withFormOfAddress } from '../lib/web-index.ts'

/** index.html as Vite writes it with a relative base: the tags, and assets relative to the page. */
const BUILT = `<!doctype html><html><head>${BASE_PATH_META}${FORM_OF_ADDRESS_META}<script type="module" crossorigin src="./assets/index-a.js"></script><link rel="stylesheet" crossorigin href="./assets/index-b.css"></head><body><div id="app"></div></body></html>`

test('the page is told its base path, and its asset references are made absolute under it', () => {
  const root = withBasePath(BUILT, '')
  assert.match(root, /<meta name="base-path" content="\/">/)
  assert.ok(root.includes('src="/assets/index-a.js"') && root.includes('href="/assets/index-b.css"'))
  const under = withBasePath(BUILT, '/wahl')
  assert.match(under, /<meta name="base-path" content="\/wahl\/">/)
  assert.ok(under.includes('src="/wahl/assets/index-a.js"') && under.includes('href="/wahl/assets/index-b.css"'))
  assert.ok(!under.includes('./assets/'))
})

test('a page without the tag or relative references is left as it is', () => {
  const absolute = '<title>x</title><script src="/assets/a.js"></script>'
  assert.equal(withBasePath(absolute, '/wahl'), absolute)
})

test('the page is told the form of address the school chose', () => {
  assert.match(withFormOfAddress(BUILT, 'du'), /<meta name="form-of-address" content="du">/)
  const formal = withFormOfAddress(BUILT, 'sie')
  assert.match(formal, /<meta name="form-of-address" content="sie">/)
  assert.ok(!formal.includes(FORM_OF_ADDRESS_META))
})

test('the page is read from the build directory, told both', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'school-election-web-'))
  writeFileSync(path.join(dir, 'index.html'), BUILT)
  const page = await loadWebIndex(dir, '/wahl', 'sie')
  assert.match(page, /<meta name="base-path" content="\/wahl\/">/)
  assert.match(page, /<meta name="form-of-address" content="sie">/)
})

test('a build without the form\'s tag stops the start, rather than saying du to a school that chose Sie', async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'school-election-web-'))
  writeFileSync(path.join(dir, 'index.html'), BUILT.replace(FORM_OF_ADDRESS_META, ''))
  await assert.rejects(loadWebIndex(dir, '', 'sie'), /has no <meta name="form-of-address" content="du">/)
})
