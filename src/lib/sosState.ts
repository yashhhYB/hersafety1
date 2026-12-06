// SOS delivery state machine — one SOS session, pure and testable (no React, no native imports).
//
//   idle → locating → alerting → delivered | partial | failed → ended
//
// Honest by design: a phone app cannot read SMS delivery reports (and we never ask for SEND_SMS /
// READ_SMS). So a recipient is 'sent' when the user comes back from the SMS composer or taps
// "Sent" herself — it means "handed to her SMS app", never "delivered to their phone".
import type { Contact } from './storage'

export type SosPhase = 'idle' | 'locating' | 'alerting' | 'delivered' | 'partial' | 'failed' | 'ended'
export type RecipientStatus = 'queued' | 'opened' | 'sent' | 'failed'
export type LocationFix = 'fresh' | 'approx' | 'none'

export interface Recipient {
  id: string
  /** Empty for the share-sheet fallback. */
  name: string
  phone: string
  /** 'sms' = a Safety Circle contact; 'share' = no circle yet, message goes through the share sheet. */
  kind: 'sms' | 'share'
  status: RecipientStatus
  /** How many times the composer / share sheet was opened for this person. */
  attempts: number
}

export interface SosSession {
  phase: SosPhase
  /** Practice run — every message is marked TEST. */
  test: boolean
  recipients: Recipient[]
  /** null until the locating step finishes. */
  fix: LocationFix | null
  /** A live tracking link was created and is inside the message. */
  liveLink: boolean
  /** She tapped Call 112 (the dialer opened — we cannot know if the call connected). */
  called112: boolean
}

export type SosAction =
  | { type: 'start'; contacts: Contact[]; test?: boolean }
  | { type: 'located'; fix: LocationFix; live: boolean }
  /** Composer / share sheet opened. No ids = everyone still queued. */
  | { type: 'opened'; ids?: string[] }
  /** Back from the composer, or she tapped "Sent". No ids = everyone currently opened. */
  | { type: 'sent'; ids?: string[] }
  /** Composer cancelled, SMS unavailable, or the app could not be opened. No ids = everyone queued or opened. */
  | { type: 'failed'; ids?: string[] }
  /** "Resend to X": put one person back in the queue. */
  | { type: 'resend'; id: string }
  | { type: 'called112' }
  | { type: 'end' }

export const SHARE_ID = 'share'

export const initialSos = (): SosSession => ({ phase: 'idle', test: false, recipients: [], fix: null, liveLink: false, called112: false })

function toRecipients(contacts: Contact[]): Recipient[] {
  const list: Recipient[] = contacts
    .filter((c) => !!c && typeof c.phone === 'string' && c.phone.trim().length > 0)
    .map((c, i) => ({ id: `c${i}`, name: (c.name ?? '').trim(), phone: c.phone.trim(), kind: 'sms', status: 'queued', attempts: 0 }))
  // No circle yet: the message still goes out, through the share sheet (WhatsApp etc.).
  return list.length ? list : [{ id: SHARE_ID, name: '', phone: '', kind: 'share', status: 'queued', attempts: 0 }]
}

/** Phase that follows from the recipient list once alerting has begun. */
export function phaseFor(recipients: Recipient[]): 'alerting' | 'delivered' | 'partial' | 'failed' {
  if (recipients.some((r) => r.status === 'queued' || r.status === 'opened')) return 'alerting'
  const sent = recipients.filter((r) => r.status === 'sent').length
  if (sent === recipients.length && sent > 0) return 'delivered'
  return sent === 0 ? 'failed' : 'partial'
}

const ACTIVE: readonly SosPhase[] = ['alerting', 'delivered', 'partial', 'failed']

function mark(s: SosSession, ids: string[] | undefined, from: readonly RecipientStatus[], to: RecipientStatus): SosSession {
  if (!ACTIVE.includes(s.phase)) return s
  let changed = false
  const recipients = s.recipients.map((r) => {
    if (!from.includes(r.status) || (ids && !ids.includes(r.id))) return r
    changed = true
    return { ...r, status: to, attempts: to === 'opened' ? r.attempts + 1 : r.attempts }
  })
  return changed ? { ...s, recipients, phase: phaseFor(recipients) } : s
}

/** Pure reducer: same state + action → same result; never mutates its input. */
export function sosReducer(s: SosSession, a: SosAction): SosSession {
  if (s.phase === 'ended') return s // final — a new SOS is a new session
  switch (a.type) {
    case 'start':
      return s.phase === 'idle' ? { ...initialSos(), phase: 'locating', test: !!a.test, recipients: toRecipients(a.contacts) } : s
    case 'located':
      return s.phase === 'locating' ? { ...s, phase: 'alerting', fix: a.fix, liveLink: a.live } : s
    case 'opened':
      return mark(s, a.ids, ['queued'], 'opened')
    case 'sent':
      return mark(s, a.ids, ['opened'], 'sent')
    case 'failed':
      return mark(s, a.ids, ['queued', 'opened'], 'failed')
    case 'resend':
      return mark(s, [a.id], ['opened', 'sent', 'failed'], 'queued')
    case 'called112':
      return s.phase === 'idle' || s.called112 ? s : { ...s, called112: true }
    case 'end':
      return { ...s, phase: 'ended' }
    default:
      return s
  }
}

// ---- selectors ----

/** Everyone in the session has the message in their SMS app's hands. */
export const allSent = (s: SosSession): boolean => s.recipients.length > 0 && s.recipients.every((r) => r.status === 'sent')
export const anyFailed = (s: SosSession): boolean => s.recipients.some((r) => r.status === 'failed')

export interface SosSummary {
  total: number
  sent: number
  failed: number
  /** Still queued or sitting in the composer. */
  pending: number
  /** Checklist line 1 — everyone messaged. */
  circleMessaged: boolean
  /** Checklist line 2. */
  called112: boolean
  /** Checklist line 3 — a live link exists and at least one message carrying it went out. */
  liveShared: boolean
  /** All three done. */
  complete: boolean
}

export function summary(s: SosSession): SosSummary {
  const total = s.recipients.length
  const sent = s.recipients.filter((r) => r.status === 'sent').length
  const failed = s.recipients.filter((r) => r.status === 'failed').length
  const circleMessaged = allSent(s)
  const liveShared = s.liveLink && sent > 0
  return { total, sent, failed, pending: total - sent - failed, circleMessaged, called112: s.called112, liveShared, complete: circleMessaged && s.called112 && liveShared }
}
