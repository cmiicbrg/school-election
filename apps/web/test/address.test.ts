import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { formOfAddressOf, PAIRS, wordsFor } from '../src/lib/address.ts'

// The words that address a reader with Sie, and those that address one with du.
const SIE = /\b(?:Sie|Ihr|Ihre|Ihren|Ihrem|Ihrer|Ihres|Ihnen)\b/
const DU = /\b(?:[Dd]u|[Dd]ein|[Dd]eine|[Dd]einen|[Dd]einem|[Dd]einer|[Dd]eines|[Dd]ir|[Dd]ich)\b/
// Verb forms that address one reader with du, which a sentence can carry without a pronoun;
// "Stimme" only as the imperative, since the noun is in the Sie texts too.
const DU_VERB = /\b(?:Gib|Melde|Stimme mit|Teile|Wähle|bist|hast|möchtest|stimmst|wirst)\b/

/** Every text of a form as a string; a text that takes a name or a count is given one. */
function texts(form: 'du' | 'sie'): [string, string][] {
  return Object.entries(wordsFor(form)).map(([key, value]) => [key, typeof value === 'function' ? value('Carla Kollegin' as never) : value])
}

test('the form is Sie only when the page says sie; anything else, or no page, is du', () => {
  assert.equal(formOfAddressOf('sie'), 'sie')
  for (const content of ['du', 'Sie', 'SIE', '', null, undefined]) assert.equal(formOfAddressOf(content), 'du', String(content))
})

test('the du texts say du and never Sie, the Sie texts the other way round', () => {
  for (const [key, text] of texts('du')) {
    assert.ok(!SIE.test(text), `du ${key}: ${text}`)
    assert.ok(DU.test(text) || DU_VERB.test(text), `du ${key} addresses nobody: ${text}`)
  }
  for (const [key, text] of texts('sie')) {
    assert.ok(!DU.test(text) && !DU_VERB.test(text), `sie ${key}: ${text}`)
    assert.ok(SIE.test(text), `sie ${key} addresses nobody: ${text}`)
  }
})

test('a text that takes a count gives each form for one and for several', () => {
  assert.equal(PAIRS.votesCast.du(1), 'Deine Stimme ist abgegeben.')
  assert.equal(PAIRS.votesCast.du(2), 'Deine Stimmen sind abgegeben.')
  assert.equal(PAIRS.votesCast.sie(1), 'Ihre Stimme ist abgegeben.')
  assert.equal(PAIRS.votesCast.sie(3), 'Ihre Stimmen sind abgegeben.')
})

test('no text of the web app outside the catalogue addresses its reader, with du or with Sie', () => {
  const src = path.join(import.meta.dirname, '..', 'src')
  const files = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((file) => /\.(?:ts|vue)$/.test(file) && file !== path.join('lib', 'address.ts'))
  assert.ok(files.length > 20)
  for (const file of files) {
    const lines = readFileSync(path.join(src, file), 'utf8').split('\n')
    lines.forEach((line, index) => {
      assert.ok(!SIE.test(line) && !DU.test(line), `${file}:${index + 1} addresses its reader outside lib/address.ts: ${line.trim()}`)
    })
  }
})
