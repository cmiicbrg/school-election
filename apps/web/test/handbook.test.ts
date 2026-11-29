import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HANDBOOK_URL, handbookFor, handbookUrl } from '../src/lib/handbook.ts'

test('the help link opens the handbook for the role in the termin: the Wahlleitung\'s for owner and co-admins, the witnesses\' for a witness', () => {
  assert.equal(handbookUrl(handbookFor('owner')), `${HANDBOOK_URL}wahlleitung/`)
  assert.equal(handbookUrl(handbookFor('admin')), `${HANDBOOK_URL}wahlleitung/`)
  assert.equal(handbookUrl(handbookFor('witness')), `${HANDBOOK_URL}zeuginnen/`)
})

test('without a termin on screen, the help link opens the start page, which says who reads which', () => {
  assert.equal(handbookUrl(handbookFor(undefined)), HANDBOOK_URL)
})
