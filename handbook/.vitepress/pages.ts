// The handbooks and their pages, in reading order: the folder, each page's
// file name (the empty one is the folder's index.md) and its title in the
// sidebar. The site's sidebar and navigation are built from here, and so
// is the check that every page exists and no other does
// (scripts/handbook.test.mjs).

export interface Handbook {
  folder: string
  title: string
  pages: readonly (readonly [file: string, title: string])[]
}

export const HANDBOOKS: readonly Handbook[] = [
  {
    folder: 'wahlleitung',
    title: 'Wahlleitung',
    pages: [
      ['', 'Überblick'],
      ['einrichten', 'Einrichten'],
      ['mitglieder', 'Mitglieder'],
      ['vorbereiten', 'Vorbereiten'],
      ['stimmkarten', 'Stimmkarten'],
      ['probelauf', 'Probelauf'],
      ['wahltag', 'Wahltag'],
      ['ergebnis', 'Ergebnis'],
      ['protokoll', 'Protokoll'],
    ],
  },
  {
    folder: 'zeuginnen',
    title: 'Zeug:innen',
    pages: [
      ['', 'Überblick'],
    ],
  },
  {
    folder: 'waehlen',
    title: 'Wählen',
    pages: [
      ['', 'Die Stimmabgabe'],
    ],
  },
]
