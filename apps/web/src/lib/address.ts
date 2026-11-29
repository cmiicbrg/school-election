// du or Sie: the one form the app addresses its readers in, teachers,
// witnesses and voters alike, as the instance's FORM_OF_ADDRESS sets it.
// The server names it in a meta tag when it sends index.html
// (apps/api/lib/web-index.ts); the dev server serves the page as it is,
// whose tag says du, and outside a browser (the tests of the pure
// modules) there is no document, which is du as well.
//
// Every text that addresses its reader is here, in both forms; every other
// text addresses nobody ("Bitte noch einmal versuchen."), so it needs no
// pair. test/address.test.ts holds both forms to their words and the rest
// of the web app to having none.

export type FormOfAddress = 'du' | 'sie'

/** The form a tag's content names: Sie only when it says so. */
export function formOfAddressOf(content: string | null | undefined): FormOfAddress {
  return content === 'sie' ? 'sie' : 'du'
}

// Typed as the browser's globals, which the tests of the pure modules do not have.
const browser = globalThis as {
  document?: { querySelector: (selector: string) => { getAttribute: (name: string) => string | null } | null }
}

export const FORM_OF_ADDRESS = formOfAddressOf(browser.document?.querySelector('meta[name="form-of-address"]')?.getAttribute('content'))

interface Pair<T> {
  du: T
  sie: T
}

const pair = <T>(du: T, sie: T): Pair<T> => ({ du, sie })

/** Both forms of every text that addresses its reader. */
export const PAIRS = {
  // The sign-in page, which students who miss the voter page read too.
  signInPrompt: pair('Melde dich mit deinem Schulkonto an.', 'Melden Sie sich mit Ihrem Schulkonto an.'),
  signInVoter: pair('Du möchtest wählen?', 'Sie möchten wählen?'),
  // The teachers' pages.
  noElections: pair('Du bist noch bei keinem Wahltermin Mitglied.', 'Sie sind noch bei keinem Wahltermin Mitglied.'),
  notFound: pair('Das gibt es nicht, oder du bist nicht Mitglied dieses Wahltermins.', 'Das gibt es nicht, oder Sie sind nicht Mitglied dieses Wahltermins.'),
  yourRole: pair('Deine Rolle', 'Ihre Rolle'),
  self: pair('(du)', '(Sie)'),
  leadQuestion: pair(
    (name: string) => `Wahlleitung an ${name} übergeben? Du wirst Co-Admin; das Ergebnis feststellen, den Wahltermin löschen und Co-Admins verwalten kann dann nur noch ${name}.`,
    (name: string) => `Wahlleitung an ${name} übergeben? Sie werden Co-Admin; das Ergebnis feststellen, den Wahltermin löschen und Co-Admins verwalten kann dann nur noch ${name}.`,
  ),
  leadTransferred: pair(
    (name: string) => `Wahlleitung an ${name} übergeben. Du bist jetzt Co-Admin.`,
    (name: string) => `Wahlleitung an ${name} übergeben. Sie sind jetzt Co-Admin.`,
  ),
  // Followed by the address, then "selbst mit."
  inviteNoMail: pair('Es wird keine E-Mail verschickt: Teile der eingeladenen Person die Adresse', 'Es wird keine E-Mail verschickt: Teilen Sie der eingeladenen Person die Adresse'),
  // The voter's pages.
  enterKey: pair('Gib den Code von deiner Stimmkarte ein.', 'Geben Sie den Code von Ihrer Stimmkarte ein.'),
  yourContests: pair('Deine Wahlen', 'Ihre Wahlen'),
  yourVote: pair('Deine Stimme', 'Ihre Stimme'),
  yourBallot: pair('Dein Stimmzettel', 'Ihr Stimmzettel'),
  rankOnePerRow: pair('Wähle in jeder Zeile eine Person. Jede Person kann nur einmal gereiht werden.', 'Wählen Sie in jeder Zeile eine Person. Jede Person kann nur einmal gereiht werden.'),
  yesOrNo: pair('In dieser Wahl steht eine Person zur Wahl. Stimme mit Ja oder Nein.', 'In dieser Wahl steht eine Person zur Wahl. Stimmen Sie mit Ja oder Nein.'),
  // Followed by "Nein." or "Ja für <name>.", the answer in bold.
  votingWith: pair('Du stimmst mit', 'Sie stimmen mit'),
  allVoted: pair('Du hast in allen Wahlen abgestimmt.', 'Sie haben in allen Wahlen abgestimmt.'),
  votesCast: pair(
    (ballots: number): string => (ballots > 1 ? 'Deine Stimmen sind abgegeben.' : 'Deine Stimme ist abgegeben.'),
    (ballots: number): string => (ballots > 1 ? 'Ihre Stimmen sind abgegeben.' : 'Ihre Stimme ist abgegeben.'),
  ),
}

type Words = { [K in keyof typeof PAIRS]: (typeof PAIRS)[K]['du'] }

/** Every text of PAIRS in one form. */
export function wordsFor(form: FormOfAddress): Words {
  return Object.fromEntries(Object.entries(PAIRS).map(([key, both]) => [key, both[form]])) as Words
}

/** The texts in the form this instance uses. */
export const WORDS = wordsFor(FORM_OF_ADDRESS)
