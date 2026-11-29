// Mitglieder: Co-Admin und Zeugin einladen; die Einladung gilt ab deren
// nächster Anmeldung, und eine Zeugin sieht dieselben Seiten ohne
// Bedienelemente. Ein Co-Admin lädt Zeug:innen ein und entfernt sie, aber
// keine Co-Admins. Die Wahlleitung geht an den Co-Admin und zurück. Der
// Link „Handbuch“ öffnet das Handbuch der eigenen Rolle im Wahltermin.

import type { Page } from '@playwright/test'
import { expect, test } from '../support/test.ts'
import { electionId } from '../support/journey.ts'
import { ANNA, CARLA, WANDA } from '../support/personas.ts'
import { picture, shot } from '../support/screenshot.ts'
import { openAs } from '../support/sign-in.ts'

test.describe.configure({ mode: 'serial' })

let anna: Page

test.beforeAll(async ({ browser }) => {
  anna = await (await browser.newContext()).newPage()
  await openAs(anna, ANNA, `/wahlen/${electionId()}`)
})

test.afterAll(async () => {
  await anna.context().close()
})

const members = (page: Page) => page.getByRole('region', { name: 'Mitglieder' })
const list = (page: Page) => members(page).getByRole('list', { name: 'Mitglieder' })
/** A member's row: their initials, their name, whether they have signed in and their address, and their role. */
const row = (page: Page, text: string) => list(page).getByRole('listitem').filter({ hasText: text })
/** The header's link to the handbook, which opens in a tab of its own. */
async function expectHandbook(page: Page, path: string): Promise<void> {
  const link = page.getByRole('navigation', { name: 'Konto' }).getByRole('link', { name: 'Handbuch' })
  await expect(link).toHaveAttribute('href', `https://cmiicbrg.github.io/school-election/${path}`)
  await expect(link).toHaveAttribute('target', '_blank')
}

test('die Wahlleitung lädt einen Co-Admin und eine Zeugin ein', async () => {
  await expect(row(anna, 'Anna Lehrerin')).toContainText('Anna Lehrerin (du)')
  await expect(row(anna, 'Anna Lehrerin')).toContainText('Wahlleitung')
  for (const [person, role] of [[CARLA, 'admin'], [WANDA, 'witness']] as const) {
    await anna.getByLabel('Schul-E-Mail-Adresse').fill(person.email ?? '')
    await anna.getByLabel('Rolle').selectOption(role)
    await anna.getByRole('button', { name: 'Einladen' }).click()
    await expect(members(anna).getByRole('status')).toContainText('gilt ab der nächsten Anmeldung')
    await expect(row(anna, person.email ?? '')).toContainText('eingeladen, noch nicht angemeldet')
    await expect(row(anna, person.email ?? '')).toContainText(role === 'admin' ? 'Co-Admin' : 'Zeug:in')
  }
  const form = members(anna).getByRole('form', { name: 'Einladen' })
  await expect(form).toContainText('Es wird keine E-Mail verschickt')
  await expect(form.getByRole('combobox', { name: 'Rolle' })).toHaveAccessibleDescription('Sieht alles, ändert nichts; die Stimmkarten erst, wenn ihr Wahlgang beendet ist.')
  await form.getByLabel('Rolle').selectOption('admin')
  await expect(form).toContainText('Meist genügt eine Person als Co-Admin; dieser Wahltermin hat schon eine.')
  await form.getByLabel('Rolle').selectOption('witness')
  await shot(anna, '06-mitglieder-eingeladen')
  await picture(anna, 'mitglieder', members(anna))
})

test('das Handbuch der Wahlleitung auf den Seiten des Wahltermins, die Startseite der Handbücher bei „Meine Wahltermine“', async () => {
  await expectHandbook(anna, 'wahlleitung/')
  await anna.getByRole('navigation', { name: 'Seiten des Wahltermins' }).getByRole('link', { name: 'Protokoll' }).click()
  await expect(anna.getByRole('heading', { level: 1, name: /^Protokoll: / })).toBeVisible()
  await expectHandbook(anna, 'wahlleitung/')
  await anna.getByRole('link', { name: 'Schulwahl' }).click()
  await expect(anna.getByRole('heading', { level: 1, name: 'Meine Wahltermine' })).toBeVisible()
  await expectHandbook(anna, '')
  await anna.goBack()
  await anna.goBack()
  await expect(members(anna)).toBeVisible()
  await expectHandbook(anna, 'wahlleitung/')
})

test('die Zeugin meldet sich an, sieht die Wahl ohne Bedienelemente, und steht bei der Wahlleitung als angemeldet', async ({ browser }) => {
  const wanda = await (await browser.newContext()).newPage()
  await openAs(wanda, WANDA, `/wahlen/${electionId()}`)
  await expect(wanda.getByText(/Deine Rolle: Zeug:in · Wahlleitung: Anna Lehrerin$/)).toBeVisible()
  await expect(wanda.getByRole('region', { name: 'Einrichten' })).toBeVisible()
  await expect(wanda.getByRole('button', { name: 'Kandidat:in hinzufügen' })).toHaveCount(0)
  await expect(wanda.getByRole('button', { name: 'Einladen' })).toHaveCount(0)
  await expect(wanda.getByRole('button', { name: 'Vorbereiten', exact: true })).toHaveCount(0)
  await expect(wanda.getByRole('button', { name: 'Stimmkarten erzeugen' })).toHaveCount(0)
  await expect(wanda.getByRole('button', { name: 'Wahltermin löschen' })).toHaveCount(0)
  // Pictures without the zone to drop a new one.
  await expect(wanda.getByRole('img', { name: 'Bild von Paula Berger' })).toBeVisible()
  await expect(wanda.getByText('Fotos auf das Bild einer Karte ziehen')).toHaveCount(0)
  // The classes as the same grid, with marks instead of fields and boxes.
  await expect(wanda.getByRole('rowheader', { name: '1A', exact: true })).toBeVisible()
  await expect(wanda.getByRole('region', { name: 'Einrichten' }).getByRole('checkbox')).toHaveCount(0)
  await expect(wanda.getByRole('region', { name: 'Einrichten' }).getByRole('textbox')).toHaveCount(0)
  await expect(row(wanda, 'Wanda Zeugin')).toContainText('Wanda Zeugin (du)')
  await expectHandbook(wanda, 'zeuginnen/')
  await shot(wanda, '07-zeugin-sicht')
  await picture(wanda, 'zeugin-sicht', [wanda.getByText(/Deine Rolle: Zeug:in/), wanda.getByRole('region', { name: 'Einrichten' })])
  await wanda.context().close()

  await anna.reload()
  await expect(row(anna, 'Wanda Zeugin')).toContainText('angemeldet · wanda.zeugin@schule.example.org')
  await expect(row(anna, 'Wanda Zeugin')).toContainText('Zeug:in')
  await expect(row(anna, 'Wanda Zeugin')).not.toContainText('(du)')
})

test('Entfernen fragt zuerst; abgebrochen bleibt, wer eingeladen ist', async () => {
  const remove = list(anna).getByRole('button', { name: 'Entfernen: Wanda Zeugin' })
  await remove.click()
  const asked = list(anna).getByRole('group', { name: 'Entfernen bestätigen: Wanda Zeugin' })
  await expect(asked).toContainText('Wanda Zeugin (Zeug:in) entfernen?')
  await expect(asked.getByRole('button', { name: 'Abbrechen' })).toBeFocused()
  await asked.getByRole('button', { name: 'Abbrechen' }).click()
  await expect(asked).toHaveCount(0)
  await expect(remove).toBeFocused()
  await expect(row(anna, 'Wanda Zeugin')).toContainText('angemeldet')
})

test('der Co-Admin meldet sich an, darf einrichten und Zeug:innen einladen, aber keine Co-Admins', async ({ browser }) => {
  const carla = await (await browser.newContext()).newPage()
  await openAs(carla, CARLA, `/wahlen/${electionId()}`)
  await expect(carla.getByText(/Deine Rolle: Co-Admin · Wahlleitung: Anna Lehrerin$/)).toBeVisible()
  await expectHandbook(carla, 'wahlleitung/')
  await expect(carla.getByRole('button', { name: 'Kandidat:in hinzufügen' }).first()).toBeVisible()
  const form = members(carla).getByRole('form', { name: 'Einladen' })
  await expect(form.getByRole('button', { name: 'Einladen' })).toBeVisible()
  await expect(form.getByRole('combobox', { name: 'Rolle' }).getByRole('option')).toHaveText(['Zeug:in'])
  await expect(list(carla).getByRole('button', { name: 'Entfernen: Wanda Zeugin' })).toBeVisible()
  await expect(list(carla).getByRole('button', { name: /^Entfernen: (Anna Lehrerin|Carla Kollegin)$/ })).toHaveCount(0)
  await carla.context().close()
})

test('die Wahlleitung geht an den angemeldeten Co-Admin und wieder zurück; die Übergabe fragt zuerst', async ({ browser }) => {
  await anna.reload()
  const handOver = list(anna).getByRole('button', { name: 'Wahlleitung übergeben: Carla Kollegin' })
  await expect(list(anna).getByRole('button', { name: /^Wahlleitung übergeben: / })).toHaveCount(1)
  await handOver.click()
  const asked = list(anna).getByRole('group', { name: 'Übergabe bestätigen: Carla Kollegin' })
  await expect(asked).toContainText('Wahlleitung an Carla Kollegin übergeben? Du wirst Co-Admin; das Ergebnis feststellen, den Wahltermin löschen und Co-Admins verwalten kann dann nur noch Carla Kollegin.')
  await expect(asked.getByRole('button', { name: 'Abbrechen' })).toBeFocused()
  await shot(anna, '07b-wahlleitung-uebergeben')
  await picture(anna, 'wahlleitung-uebergeben', list(anna))
  // Co-Admin chosen in the form, then the lead handed over: the form invites witnesses.
  await members(anna).getByLabel('Rolle').selectOption('admin')
  await asked.getByRole('button', { name: 'Ja, übergeben' }).click()
  await expect(anna.getByRole('status').filter({ hasText: 'Wahlleitung an Carla Kollegin übergeben. Du bist jetzt Co-Admin.' })).toBeVisible()
  await expect(anna.getByText(/Deine Rolle: Co-Admin · Wahlleitung: Carla Kollegin$/)).toBeVisible()
  await expect(row(anna, 'Carla Kollegin')).toContainText('Wahlleitung')
  // Anna is a co-admin now, and still herself.
  await expect(row(anna, 'Anna Lehrerin')).toContainText('Anna Lehrerin (du)')
  await expect(row(anna, 'Anna Lehrerin')).toContainText('Co-Admin')
  await expect(row(anna, 'Anna Lehrerin')).toContainText('angemeldet')
  await expect(members(anna).getByRole('combobox', { name: 'Rolle' }).getByRole('option')).toHaveText(['Zeug:in'])
  await expect(members(anna).getByRole('combobox', { name: 'Rolle' })).toHaveValue('witness')
  await expect(list(anna).getByRole('button', { name: /^(Wahlleitung übergeben|Entfernen): (Anna Lehrerin|Carla Kollegin)$/ })).toHaveCount(0)

  const carla = await (await browser.newContext()).newPage()
  await openAs(carla, CARLA, `/wahlen/${electionId()}`)
  await expect(carla.getByText(/^Entwurf · Deine Rolle: Wahlleitung$/)).toBeVisible()
  await list(carla).getByRole('button', { name: 'Wahlleitung übergeben: Anna Lehrerin' }).click()
  await list(carla).getByRole('group', { name: 'Übergabe bestätigen: Anna Lehrerin' }).getByRole('button', { name: 'Ja, übergeben' }).click()
  await expect(carla.getByText(/Deine Rolle: Co-Admin · Wahlleitung: Anna Lehrerin$/)).toBeVisible()
  await carla.context().close()

  await anna.reload()
  await expect(anna.getByText(/^Entwurf · Deine Rolle: Wahlleitung$/)).toBeVisible()
  await expect(row(anna, 'Carla Kollegin')).toContainText('Co-Admin')
  await expect(row(anna, 'Carla Kollegin')).toContainText('angemeldet')
})
