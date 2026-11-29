// The handbooks' site: one handbook each for the Wahlleitung, the
// witnesses and the classes that vote, in German, built by VitePress from
// the Markdown beside this folder. It is published to GitHub Pages from
// release tags only (.github/workflows/handbook.yml), so it describes what
// schools run, and a dead link fails the build. The operator's guide is
// deploy/README.md, linked from the navigation.

import { defineConfig, type DefaultTheme } from 'vitepress'
import { HANDBOOKS } from './pages.ts'

const BASE = '/school-election/'
const REPOSITORY = 'https://github.com/cmiicbrg/school-election'

const sidebar: DefaultTheme.SidebarMulti = Object.fromEntries(HANDBOOKS.map((handbook) => [`/${handbook.folder}/`, [{
  text: handbook.title,
  items: handbook.pages.map(([file, title]) => ({ text: title, link: `/${handbook.folder}/${file}` })),
}]]))

const nav: DefaultTheme.NavItem[] = [
  ...HANDBOOKS.map((handbook) => ({ text: handbook.title, link: `/${handbook.folder}/`, activeMatch: `^/${handbook.folder}/` })),
  { text: 'Betrieb', link: `${REPOSITORY}/blob/main/deploy/README.md` },
]

export default defineConfig({
  base: BASE,
  lang: 'de-AT',
  title: 'Schulwahl',
  description: 'Die Handbücher zu Schulwahl: für die Wahlleitung, die Zeug:innen und die Klassen, die wählen.',
  cleanUrls: true,
  // The licences of every package bundled into the site's files (VitePress's
  // theme and Vue among them), next to the pages; the footer links it.
  vite: { build: { license: { fileName: 'third-party-licenses.txt' } } },
  themeConfig: {
    nav,
    sidebar,
    socialLinks: [{ icon: 'github', link: REPOSITORY, ariaLabel: 'GitHub' }],
    outline: { level: [2, 3], label: 'Auf dieser Seite' },
    docFooter: { prev: 'Zurück', next: 'Weiter' },
    footer: { message: `Schulwahl ist freie Software unter der MIT-Lizenz. <a href="${BASE}third-party-licenses.txt">Lizenzen der Programmbibliotheken dieser Seiten</a>` },
    darkModeSwitchLabel: 'Darstellung',
    lightModeSwitchTitle: 'Zur hellen Darstellung wechseln',
    darkModeSwitchTitle: 'Zur dunklen Darstellung wechseln',
    sidebarMenuLabel: 'Menü',
    returnToTopLabel: 'Nach oben',
    langMenuLabel: 'Sprache wechseln',
    navMenuLabel: 'Hauptnavigation',
    mobileMenuLabel: 'Menü',
    extraMenuLabel: 'Weitere Links',
    skipToContentLabel: 'Zum Inhalt springen',
    notFound: {
      title: 'Seite nicht gefunden',
      quote: 'Diese Seite gibt es nicht (mehr). Die Suche oder die Startseite hilft weiter.',
      linkLabel: 'Zur Startseite',
      linkText: 'Zur Startseite',
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: { buttonText: 'Suchen', buttonAriaLabel: 'Suchen' },
          modal: {
            displayDetails: 'Details anzeigen',
            resetButtonTitle: 'Suche zurücksetzen',
            backButtonTitle: 'Suche schließen',
            noResultsText: 'Nichts gefunden für',
            footer: {
              selectText: 'öffnen',
              selectKeyAriaLabel: 'Eingabetaste',
              navigateText: 'auswählen',
              navigateUpKeyAriaLabel: 'Pfeil nach oben',
              navigateDownKeyAriaLabel: 'Pfeil nach unten',
              closeText: 'schließen',
              closeKeyAriaLabel: 'Escape',
            },
          },
        },
      },
    },
  },
})
