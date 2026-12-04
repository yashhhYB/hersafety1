// Short links → the static pages (docs/ folder) hosted on Vercel or GitHub Pages.
// Supabase cannot serve HTML itself (Edge Functions and Storage both send text/html as text/plain), so we redirect.
// Published by 6-PUBLISH-PAGES.bat (Vercel project hersafety-pages).
//   /functions/v1/pages/live?t=…  → family live-location page
//   /functions/v1/pages/privacy   → privacy policy
const BASE = (Deno.env.get("PAGES_BASE") ?? "https://hersafety-pages.vercel.app").replace(/\/$/, "")
const MAP: Record<string, string> = { "": "/", "live": "/live/", "privacy": "/privacy" }
Deno.serve((req: Request) => {
  const u = new URL(req.url)
  const key = u.pathname.replace(/^\/pages\/?/, "").replace(/\/$/, "")
  const path = MAP[key]
  if (!path) return new Response("Not found", { status: 404 })
  if (!BASE) return new Response("HerSafety pages are not published yet.", { status: 503 })
  return Response.redirect(`${BASE}${path}${u.search}`, 302)
})
