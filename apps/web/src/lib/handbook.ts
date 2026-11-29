// The handbooks (handbook/, published from release tags to GitHub Pages).
// The shell's link "Handbuch" opens the one for the person's role in the
// termin on screen: the Wahlleitung's for its owner and co-admins, the
// witnesses' for a witness. Everywhere else it opens the start page, which
// says who reads which. A role belongs to a termin, not to the person, so
// the termin's pages say it (useHandbookRole) and the shell reads it. The
// address is fixed in the build, as the handbooks describe the release
// that serves this page; a school that publishes its own copy changes it
// here.

import { onBeforeUnmount, shallowRef, watchEffect } from 'vue'
import type { Role } from './labels.ts'

export const HANDBOOK_URL = 'https://cmiicbrg.github.io/school-election/'

/** Every page the app links to, below HANDBOOK_URL; scripts/handbook.test.mjs checks that each one exists. */
export const HANDBOOK_PAGES = {
  start: '',
  wahlleitung: 'wahlleitung/',
  wahltag: 'wahlleitung/wahltag',
  zeuginnen: 'zeuginnen/',
} as const

export type HandbookPage = keyof typeof HANDBOOK_PAGES

export function handbookUrl(page: HandbookPage): string {
  return `${HANDBOOK_URL}${HANDBOOK_PAGES[page]}`
}

/** The handbook for a role in a termin; without a termin on screen, the start page. */
export function handbookFor(role: Role | undefined): HandbookPage {
  switch (role) {
    case 'owner':
    case 'admin':
      return 'wahlleitung'
    case 'witness':
      return 'zeuginnen'
    case undefined:
      return 'start'
  }
}

/** The signed-in person's role in the termin on screen, none on every other page. */
export const roleInView = shallowRef<Role>()

/**
 * A termin's page says the role it shows, as it arrives. The role is taken
 * back before the page goes, so the next page starts without one: a
 * page's unmounted hook would run only after the next page has set its
 * own.
 */
export function useHandbookRole(role: () => Role | undefined): void {
  watchEffect(() => {
    roleInView.value = role()
  })
  onBeforeUnmount(() => {
    roleInView.value = undefined
  })
}
