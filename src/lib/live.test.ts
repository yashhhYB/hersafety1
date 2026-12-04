import { describe, it, expect, vi, beforeEach } from 'vitest'
import fc from 'fast-check'

describe('live sharing (Supabase RPC)', () => {
  beforeEach(() => { vi.resetModules(); vi.unstubAllEnvs(); vi.unstubAllGlobals() })

  it('does nothing and returns null when Supabase is not set up (app still works offline)', async () => {
    const fetchSpy = vi.fn()
    vi.stubGlobal('fetch', fetchSpy)
    const { startLiveShare, liveConfigured } = await import('./live')
    expect(liveConfigured()).toBe(false)
    expect(await startLiveShare('sos', 18.5, 73.8)).toBeNull()
    expect(fetchSpy).not.toHaveBeenCalled()
  })

  it('starts, updates and stops a share with the right RPC calls — and never sends a name or phone', async () => {
    vi.stubEnv('EXPO_PUBLIC_SUPABASE_URL', 'https://demo.supabase.co')
    vi.stubEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY', 'anon')
    vi.stubEnv('EXPO_PUBLIC_LIVE_PAGE_URL', 'https://me.github.io/hersafety/live')
    const calls: { url: string; body: Record<string, unknown> }[] = []
    vi.stubGlobal('fetch', vi.fn(async (url: string, init: { body: string }) => {
      calls.push({ url, body: JSON.parse(init.body) })
      const res = url.endsWith('start_live_share') ? [{ token: 'abc123', secret: 's3cret' }] : true
      return { ok: true, json: async () => res }
    }))
    const live = await import('./live')
    const s = await live.startLiveShare('safewalk', 18.5, 73.8, 15)
    expect(s).toEqual({ token: 'abc123', secret: 's3cret' })
    expect(live.liveLink(s!.token)).toBe('https://me.github.io/hersafety/live/?t=abc123')
    await live.updateLiveShare(s!, 18.51, 73.81, 9)
    await live.stopLiveShare(s!)
    expect(calls.map((c) => c.url.split('/').pop())).toEqual(['start_live_share', 'update_live_share', 'stop_live_share'])
    expect(calls[0].body).toEqual({ p_kind: 'safewalk', p_lat: 18.5, p_lon: 73.8, p_eta_minutes: 15 })
    const allKeys = calls.flatMap((c) => Object.keys(c.body))
    expect(allKeys.some((k) => /name|phone|contact/i.test(k))).toBe(false)
  })

  it('falls back (null) when the network fails', async () => {
    vi.stubEnv('EXPO_PUBLIC_SUPABASE_URL', 'https://demo.supabase.co')
    vi.stubEnv('EXPO_PUBLIC_SUPABASE_ANON_KEY', 'anon')
    vi.stubEnv('EXPO_PUBLIC_LIVE_PAGE_URL', 'https://x/live/')
    vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline') }))
    const { startLiveShare } = await import('./live')
    expect(await startLiveShare('sos', 1, 1)).toBeNull()
  })

  it('live links always carry the token safely encoded', async () => {
    const { liveLink } = await import('./live')
    fc.assert(fc.property(fc.string({ minLength: 1 }), (tok) => {
      const u = new URL(liveLink(tok, 'https://me.github.io/hersafety/live'))
      return u.searchParams.get('t') === tok
    }))
  })
})

describe('liveLink with a file URL (Supabase Storage hosting)', () => {
  it('does not add a slash after index.html', async () => {
    const { liveLink } = await import('./live')
    expect(liveLink('abc', 'https://x.supabase.co/storage/v1/object/public/site/live/index.html')).toBe('https://x.supabase.co/storage/v1/object/public/site/live/index.html?t=abc')
  })
})
