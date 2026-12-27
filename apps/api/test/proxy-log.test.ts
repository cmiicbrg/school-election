// The access log of the nginx example (deploy/nginx.example.conf) serves two
// ends: CrowdSec bans attackers by it, and it must not say who voted when.
// These tests hold the example to both, on a host of its own and under a
// path of an existing site.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const conf = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../deploy/nginx.example.conf'), 'utf8')
const [ownHost = '', underPath = ''] = conf.split(/^# Under a path of an existing site instead/m)

const LOG = 'access_log /var/log/nginx/school-election.access.log school_election'

/** The directives of each `location` itself, by what follows the keyword; the path variant is commented out, and one location holds the others. */
function locations(text: string): Map<string, string> {
  const code = text.replaceAll(/^#(?: {5})?/gm, '')
  return new Map([...code.matchAll(/^ *location (.+) \{\n((?:(?! *location )[^}\n]*\n)*)/gm)].map(([, match = '', body = '']) => [match, body]))
}

const VARIANTS = [
  { name: 'on a host of its own', at: locations(ownHost.slice(ownHost.indexOf('listen 443 ssl'))), base: '', unlogged: ['/v', '/v/', '/assets/index-abc.js', '/favicon.ico', '/apple-touch-icon-120x120-precomposed.png'] },
  { name: 'under a path', at: locations(underPath), base: '/wahl', unlogged: ['/wahl/v', '/wahl/v/', '/wahl/assets/index-abc.js'] },
]

test('a line of the access log has the shape CrowdSec reads, and carries no query string, cookie or referrer', () => {
  const format = /^log_format school_election '(.+)';$/m.exec(conf)?.[1] ?? ''
  // crowdsecurity/nginx-logs: address, user, time, request, status, bytes, referrer, user agent.
  assert.match(format, /^\$remote_addr - - \[\$time_local\] "\$request_method \$uri \$server_protocol" \$status \$body_bytes_sent "-" "\$http_user_agent"/)
  assert.doesNotMatch(format, /\$(request|request_uri|args|query_string|is_args|http_referer|http_cookie|cookie_\w+|arg_\w+|request_body)\b/)
})

for (const { name, at, base, unlogged } of VARIANTS) {
  test(`nginx ${name} logs no voter, only refused key guessing`, () => {
    const pages = [...at].find(([match]) => match.includes('assets/'))
    assert.ok(pages, 'the location of the voting page')
    assert.match(pages[1], /access_log off;/)
    assert.match(pages[1], /error_log \S+ crit;/)
    const pattern = new RegExp(pages[0].replace(/^~ /, ''))
    for (const path of unlogged) assert.match(path, pattern)
    for (const path of ['/', '/voll', '/v.php', '/.env', '/wp-login.php', '/wahlen', '/api/auth/me']) assert.doesNotMatch(`${base}${path}`, pattern)

    const voter = at.get(`${base}/api/voter/`) ?? ''
    assert.ok(voter.includes(`${LOG} if=$school_election_keys_refused;`))
    assert.match(voter, /error_log \S+ crit;/)
    assert.match(conf, /^map \$status \$school_election_keys_refused \{\n {4}default 0;\n {4}429 1;\n\}$/m)
  })
}

test('under a path, one location keeps the site\'s regex locations out and logs in the example\'s format', () => {
  const [outer, ...inner] = [...locations(underPath)]
  assert.equal(outer?.[0], '^~ /wahl/')
  assert.ok(outer[1].includes(`${LOG};`))
  // The voter API and the voting page have rules of their own (above); the others inherit the log.
  assert.deepEqual(inner.filter(([, body]) => body.includes('access_log')).map(([match]) => match), ['/wahl/api/voter/', '~ ^/wahl/(v/?$|assets/)'])
  assert.equal(inner.length, 4)
})
