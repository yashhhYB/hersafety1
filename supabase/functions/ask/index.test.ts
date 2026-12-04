// Run: npx deno test --allow-env supabase/functions/ask/index.test.ts
import { handler, limited, countSources, ATTEMPTS } from './index.ts'

function assert(c: unknown, msg: string) { if (!c) throw new Error(msg) }
const post = (body: unknown, ip = '1.1.1.1') =>
  new Request('http://x/ask', { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': ip }, body: JSON.stringify(body) })

Deno.test('answers via Adaption, never sends store:true, falls back to second model', async () => {
  Deno.env.set('ADAPTION_API_KEY', 'test-key')
  const sent: { model: string; store: boolean; input: string }[] = []
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    const b = JSON.parse(String(init.body))
    sent.push(b)
    if (b.model === 'stack/hersafety-guide') return new Response('busy', { status: 503 })
    return new Response(JSON.stringify({
      output_text: '{"answer":"Try a hot water bag. [S1]","urgent":false,"seeDoctor":false}',
      output: [{ type: 'file_search_call', results: [{}, {}, {}] }, { type: 'message', content: [{ type: 'output_text', annotations: [{ type: 'file_citation' }] }] }],
    }), { status: 200 })
  }) as typeof fetch
  const r = await handler(post({ question: 'cramps?', lifeStage: 'young' }, '9.9.9.1'))
  const d = await r.json()
  assert(r.status === 200, `status ${r.status}`)
  assert(d.answer === 'Try a hot water bag.', `answer without citation marks: ${d.answer}`)
  assert(d.sources === 3, `sources ${d.sources}`)
  assert(sent.length === 2 && sent[1].model === 'qwen3.5-397b', 'falls back from the stack to the next model')
  assert(sent.every((s) => s.store === false), 'store must be false')
  assert(JSON.stringify(sent[0]).includes('file_search') && JSON.stringify(sent[0]).includes('ee0e0119'), 'first attempt is grounded in the dataset')
})

Deno.test('rejects empty questions and non-POST', async () => {
  Deno.env.set('ADAPTION_API_KEY', 'test-key')
  assert((await handler(post({ question: '  ' }, '9.9.9.2'))).status === 400, 'empty')
  assert((await handler(new Request('http://x/ask'))).status === 405, 'GET')
})

Deno.test('rate limit: 11th question in a minute is blocked', () => {
  const ip = 'rate-test'
  let blocked = false
  for (let i = 0; i < 11; i++) blocked = limited(ip, 1000 + i)
  assert(blocked, 'should block')
  assert(!limited(ip, 1000 + 61_000), 'resets after a minute')
})

Deno.test('no key configured → 500, not a crash', async () => {
  Deno.env.delete('ADAPTION_API_KEY')
  assert((await handler(post({ question: 'hi' }, '9.9.9.3'))).status === 500, 'no key')
})

Deno.test('grounded first, plain models as backup', () => {
  assert(ATTEMPTS[0].model.startsWith('stack/') && !!ATTEMPTS[0].tools, 'stack + file_search first')
  assert(ATTEMPTS.some((a) => !a.tools), 'a plain model remains as backup')
})

Deno.test('countSources reads citations when search results are not returned', () => {
  assert(countSources({ output: [{ type: 'message', content: [{ annotations: [{ type: 'file_citation' }, { type: 'url_citation' }, { type: 'file_citation' }] }] }] }) === 2, 'two file citations')
  assert(countSources({}) === 0, 'empty')
})

import { detectLanguage, plainText } from './lang.ts'
Deno.test('answers in the language she wrote in', () => {
  const cases: [string, string][] = [
    ['Cab driver changed route at night and is not stopping', 'English'],
    ['कोई आदमी मेरा पीछा कर रहा है', 'Hindi'],
    ['कोई आदमी मेरा पीछा कर रहा है, मैं क्या करूँ?', 'Hindi'],
    ['मुझे पीरियड में बहुत दर्द होता है', 'Hindi'],
    ['कोणीतरी माझा पाठलाग करत आहे', 'Marathi'],
    ['माझी पाळी तीन महिन्यांपासून आली नाही', 'Marathi'],
    ['என்னை யாரோ பின்தொடர்கிறார்கள்', 'Tamil'],
    ['কেউ আমাকে অনুসরণ করছে', 'Bengali'],
    ['ఎవరో నన్ను వెంబడిస్తున్నారు', 'Telugu'],
    ['koi peecha kar raha hai kya karu', 'Hinglish (Hindi in English letters)'],
  ]
  for (const [q, want] of cases) assert(detectLanguage(q) === want, `${q} → ${detectLanguage(q)} (want ${want})`)
})
Deno.test('strips Markdown and citation marks', () => {
  assert(plainText('**Call 112** now [S1]\n- go to a shop') === 'Call 112 now\n• go to a shop', plainText('**Call 112** now [S1]\n- go to a shop'))
})
Deno.test('the model is told which language to use', async () => {
  Deno.env.set('ADAPTION_API_KEY', 'test-key')
  let input = ''
  globalThis.fetch = (async (_u: string, init: RequestInit) => {
    input = JSON.parse(String(init.body)).input
    return new Response(JSON.stringify({ output_text: '{"answer":"Call 112 now.","urgent":true}' }), { status: 200 })
  }) as typeof fetch
  await handler(post({ question: 'Cab driver changed route at night' }, '9.9.9.7'))
  assert(input.includes('Answer ONLY in English'), input)
})
