import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { sosReducer, initialSos, allSent, anyFailed, summary, phaseFor, SHARE_ID, type SosAction, type SosSession } from './sosState'

const circle = [{ name: 'Aai', phone: '+919800000001' }, { name: 'Riya', phone: '+919800000002' }, { name: 'Baba', phone: '+919800000003' }]
const run = (actions: SosAction[], from: SosSession = initialSos()) => actions.reduce(sosReducer, from)
const alerting = (contacts = circle) => run([{ type: 'start', contacts }, { type: 'located', fix: 'fresh', live: true }])

// Any action the screen (or a bug) could dispatch, in any order.
const ids = fc.array(fc.constantFrom('c0', 'c1', 'c2', 'c9', SHARE_ID), { maxLength: 3 })
const optIds = fc.option(ids, { nil: undefined })
const contactArb = fc.record({ name: fc.string({ maxLength: 8 }), phone: fc.constantFrom('', ' ', '9800000001', '+919800000002') })
const actionArb: fc.Arbitrary<SosAction> = fc.oneof(
  fc.record({ type: fc.constant('start' as const), contacts: fc.array(contactArb, { maxLength: 5 }), test: fc.boolean() }),
  fc.record({ type: fc.constant('located' as const), fix: fc.constantFrom('fresh' as const, 'approx' as const, 'none' as const), live: fc.boolean() }),
  fc.record({ type: fc.constant('opened' as const), ids: optIds }),
  fc.record({ type: fc.constant('sent' as const), ids: optIds }),
  fc.record({ type: fc.constant('failed' as const), ids: optIds }),
  fc.record({ type: fc.constant('resend' as const), id: fc.constantFrom('c0', 'c1', 'c2', 'c9', SHARE_ID) }),
  fc.constant({ type: 'called112' } as const),
  fc.constant({ type: 'end' } as const),
)

describe('SOS session — the happy path', () => {
  it('start: idle → locating with everyone queued', () => {
    const s = run([{ type: 'start', contacts: circle, test: true }])
    expect(s.phase).toBe('locating')
    expect(s.test).toBe(true)
    expect(s.recipients.map((r) => [r.name, r.status, r.kind])).toEqual([['Aai', 'queued', 'sms'], ['Riya', 'queued', 'sms'], ['Baba', 'queued', 'sms']])
  })
  it('located → alerting; composer opened then closed → delivered', () => {
    const s = run([{ type: 'opened' }, { type: 'sent' }], alerting())
    expect(s.phase).toBe('delivered')
    expect(allSent(s)).toBe(true)
    expect(anyFailed(s)).toBe(false)
    expect(s.recipients.every((r) => r.attempts === 1)).toBe(true)
  })
  it('no circle yet: one share-sheet recipient, marked sent only when she says so', () => {
    const s = run([{ type: 'opened' }], alerting([{ name: 'No phone', phone: ' ' }]))
    expect(s.recipients).toHaveLength(1)
    expect(s.recipients[0]).toMatchObject({ id: SHARE_ID, kind: 'share', status: 'opened' })
    expect(s.phase).toBe('alerting')
    expect(run([{ type: 'sent', ids: [SHARE_ID] }], s).phase).toBe('delivered')
  })
})

describe('SOS session — things going wrong', () => {
  it('some sent, some failed → partial', () => {
    const s = run([{ type: 'opened' }, { type: 'sent', ids: ['c0', 'c1'] }, { type: 'failed', ids: ['c2'] }], alerting())
    expect(s.phase).toBe('partial')
    expect(allSent(s)).toBe(false)
    expect(anyFailed(s)).toBe(true)
    expect(summary(s)).toMatchObject({ total: 3, sent: 2, failed: 1, pending: 0, circleMessaged: false })
  })
  it('composer cancelled for everyone → failed', () => {
    const s = run([{ type: 'opened' }, { type: 'failed' }], alerting())
    expect(s.phase).toBe('failed')
    expect(summary(s).sent).toBe(0)
  })
  it('resend to one person: back to alerting, then delivered, and the attempt is counted', () => {
    const partial = run([{ type: 'opened' }, { type: 'sent', ids: ['c0', 'c1'] }, { type: 'failed', ids: ['c2'] }], alerting())
    const again = run([{ type: 'resend', id: 'c2' }], partial)
    expect(again.phase).toBe('alerting')
    expect(again.recipients[2].status).toBe('queued')
    const done = run([{ type: 'opened', ids: ['c2'] }, { type: 'sent', ids: ['c2'] }], again)
    expect(done.phase).toBe('delivered')
    expect(done.recipients.map((r) => r.attempts)).toEqual([1, 1, 2])
  })
  it('ignores out-of-order and unknown actions', () => {
    const idle = initialSos()
    expect(run([{ type: 'located', fix: 'fresh', live: true }, { type: 'opened' }, { type: 'sent' }, { type: 'called112' }], idle)).toEqual(idle)
    const a = alerting()
    expect(run([{ type: 'sent' }], a)).toBe(a) // nothing was opened yet
    expect(run([{ type: 'opened', ids: ['nobody'] }, { type: 'resend', id: 'nobody' }], a)).toBe(a)
    expect(run([{ type: 'start', contacts: [] }], a)).toBe(a) // cannot restart a running session
  })
})

describe('SOS session — the final checklist', () => {
  it('circle messaged / 112 called / live link shared are each driven by the session', () => {
    let s = alerting()
    expect(summary(s)).toMatchObject({ circleMessaged: false, called112: false, liveShared: false, complete: false })
    s = run([{ type: 'called112' }], s)
    expect(summary(s)).toMatchObject({ called112: true, liveShared: false })
    s = run([{ type: 'opened' }, { type: 'sent' }], s)
    expect(summary(s)).toMatchObject({ circleMessaged: true, called112: true, liveShared: true, complete: true })
  })
  it('never claims a live link was shared when there was none (offline SOS)', () => {
    const s = run([{ type: 'start', contacts: circle }, { type: 'located', fix: 'approx', live: false }, { type: 'opened' }, { type: 'sent' }, { type: 'called112' }])
    expect(s.fix).toBe('approx')
    expect(summary(s)).toMatchObject({ circleMessaged: true, liveShared: false, complete: false })
  })
})

describe('SOS session — properties', () => {
  it('once ended, it stays ended and nothing else changes', () => {
    fc.assert(fc.property(fc.array(actionArb, { maxLength: 30 }), fc.array(actionArb, { maxLength: 30 }), (before, after) => {
      const ended = sosReducer(run(before), { type: 'end' })
      const later = run(after, ended)
      return ended.phase === 'ended' && later === ended
    }))
  })
  it('the phase always agrees with the recipient list, and counts add up', () => {
    fc.assert(fc.property(fc.array(actionArb, { maxLength: 40 }), (actions) => {
      const s = run(actions)
      const sum = summary(s)
      if (sum.sent + sum.failed + sum.pending !== sum.total) return false
      if (sum.liveShared && !(s.liveLink && sum.sent > 0)) return false
      if (allSent(s) && anyFailed(s)) return false
      if (s.phase === 'idle') return s.recipients.length === 0
      if (s.phase === 'ended') return true
      if (s.recipients.length === 0) return false // an SOS always has someone (or the share sheet) to tell
      return s.phase === 'locating' ? s.recipients.every((r) => r.status === 'queued') : s.phase === phaseFor(s.recipients)
    }))
  })
  it('never mutates the state it was given', () => {
    fc.assert(fc.property(fc.array(actionArb, { maxLength: 30 }), actionArb, (actions, next) => {
      const s = run(actions)
      const copy = JSON.stringify(s)
      sosReducer(s, next)
      return JSON.stringify(s) === copy
    }))
  })
})
