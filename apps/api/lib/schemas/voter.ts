// Request and response schemas of the voter routes. Every id travels in a
// body or a cookie, never in a path; the one path parameter names a
// picture by its content. Responses are allow-lists: a voter learns the
// election's title, their own contests with the candidates, the round
// their card is for (printed on it as well), and nothing of anyone else.

import { Type } from 'typebox'
import { KEY_LENGTH, RULESET_IDS } from '@school-election/election-core'
import { Literals, StrictObject, Uuid } from './common.ts'

/** What was typed or scanned: the key, with whatever spacing and case the person used. */
export const SessionBody = StrictObject({
  key: Type.String({ minLength: 1, maxLength: KEY_LENGTH * 3 }),
})

export const VoterCandidate = StrictObject({
  id: Type.String(),
  surname: Type.String(),
  givenName: Type.String(),
  /** The content hash of its picture, for the voter's picture route, or null. */
  picture: Type.Union([Type.String(), Type.Null()]),
})

export const VoterContest = StrictObject({
  id: Type.String(),
  /** The ballot box the key's ballot goes into. */
  roundContestId: Type.String(),
  title: Type.String(),
  rulesetId: Literals(RULESET_IDS),
  activeSlots: Type.Integer(),
  /** The key has voted here already. */
  done: Type.Boolean(),
  candidates: Type.Array(VoterCandidate),
})

/** The session a page speaks for (voterMarker, plugins/voter-session.ts): an HMAC-SHA256 as base64url. */
const Marker = Type.String({ pattern: '^[A-Za-z0-9_-]{43}$' })

export const VoterElection = StrictObject({
  /** The session's marker, which the page sends with every ballot and with the session's end. */
  marker: Marker,
  title: Type.String(),
  /** The round the key votes in: the election, or the teacher's test. */
  round: Literals(['open', 'testing'] as const),
  /** The kind of that round: the regular round or the runoff. */
  roundKind: Literals(['regular', 'runoff'] as const),
  contests: Type.Array(VoterContest),
  /** Contests the key has not voted in yet. */
  remaining: Type.Integer(),
})

const Ranking = StrictObject({
  kind: Type.Literal('ranking'),
  /** The ballot's slots from the top, a candidate or empty each. */
  ranking: Type.Array(Type.Union([Uuid, Type.Null()]), { maxItems: 6 }),
  /** The voter's say that an incomplete ranking is meant as an invalid vote. */
  confirmInvalid: Type.Optional(Type.Literal(true)),
})

const No = StrictObject({
  kind: Type.Literal('no'),
})

export const BallotBody = StrictObject({
  /** The session the ballot was filled in in, as redeeming answered it. */
  marker: Marker,
  roundContestId: Uuid,
  ballot: Type.Union([Ranking, No]),
})

/** The session a page ends: its own, never one another tab redeemed since. */
export const EndBody = StrictObject({
  marker: Marker,
})

export const BallotCast = StrictObject({
  done: Type.Boolean(),
  remaining: Type.Integer(),
})

/** A refusal, with election-core's say about a ballot where that is the reason: positions and counts, never a candidate. */
export const VoterRefusal = StrictObject({
  error: Type.String(),
  message: Type.Optional(Type.String()),
  problem: Type.Optional(Type.Unknown()),
  /** With round_planned and round_closed on redeeming: the round the key's card is for. */
  round: Type.Optional(Literals(['regular', 'runoff'] as const)),
})
