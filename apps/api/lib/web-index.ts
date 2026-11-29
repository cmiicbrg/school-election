// The web app's page as the server sends it: index.html, read once at
// startup from the build and told where the app is reached and how it
// addresses its readers. Every page path gets this one document
// (history-mode routing), so the build's asset references, which are
// relative to the page, are made absolute under the base path here, and
// two meta tags tell the web app the rest: the base path, from which it
// derives its router base, its API paths and the address on the cards,
// and the form of address, du or Sie (FORM_OF_ADDRESS). As the build
// writes them, the tags say "/" and "du".

import { readFile } from 'node:fs/promises'
import path from 'node:path'
import type { FastifyReply } from 'fastify'
import type { FormOfAddress } from '../config.ts'

/** The tags as the build writes them; the server sets their content. */
export const BASE_PATH_META = '<meta name="base-path" content="/">'
export const FORM_OF_ADDRESS_META = '<meta name="form-of-address" content="du">'

export function withBasePath(html: string, basePath: string): string {
  return html
    .replaceAll('"./assets/', `"${basePath}/assets/`)
    .replace(BASE_PATH_META, `<meta name="base-path" content="${basePath}/">`)
}

export function withFormOfAddress(html: string, formOfAddress: FormOfAddress): string {
  return html.replace(FORM_OF_ADDRESS_META, `<meta name="form-of-address" content="${formOfAddress}">`)
}

/**
 * The built page, told both. A build without the form's tag stops the
 * start: the page would say du whatever the school chose.
 */
export async function loadWebIndex(dir: string, basePath: string, formOfAddress: FormOfAddress): Promise<string> {
  const html = await readFile(path.join(dir, 'index.html'), 'utf8')
  if (!html.includes(FORM_OF_ADDRESS_META)) throw new Error(`${path.join(dir, 'index.html')} has no ${FORM_OF_ADDRESS_META}`)
  return withFormOfAddress(withBasePath(html, basePath), formOfAddress)
}

/** The page as every page path gets it: revalidated on every load, so a deploy takes effect. */
export function sendWebIndex(reply: FastifyReply, html: string): FastifyReply {
  return reply.header('cache-control', 'no-cache').type('text/html; charset=utf-8').send(html)
}
