// @ts-nocheck — Node-only test script, bundled by esbuild (not part of the app).
// Live test of the SafeWalk safe-route engine against the real free services. Bundled by esbuild into scripts/route-check.mjs.
import { searchPlaces, planSafeRoutes, reasons, navigationLink } from "../../src/lib/route"
import { writeFileSync } from "node:fs";
let trips = [
  { name: "Pune: Shivajinagar station \u2192 FC Road", from: { lat: 18.5308, lon: 73.8475 }, to: { lat: 18.5236, lon: 73.841 } },
  { name: "Pune: Swargate \u2192 Sarasbaug", from: { lat: 18.5018, lon: 73.8636 }, to: { lat: 18.5009, lon: 73.853 } },
  { name: "Mumbai: Dadar station \u2192 Shivaji Park", from: { lat: 19.0186, lon: 72.8424 }, to: { lat: 19.0269, lon: 72.8382 } },
  { name: "Bengaluru: Indiranagar metro \u2192 12th Main (new area, cold start)", from: { lat: 12.9784, lon: 77.6408 }, to: { lat: 12.9716, lon: 77.6412 } },
  { name: "Delhi: Rajiv Chowk \u2192 Janpath market (new area, cold start)", from: { lat: 28.6328, lon: 77.2197 }, to: { lat: 28.6247, lon: 77.2186 } }
];
let lines = ["# SafeWalk safe-route \u2014 live test against free services", `Run: ${(/* @__PURE__ */ new Date()).toISOString()}`, ""];
let pass = 0;
let good = 0;
let total = 0;
let t0 = Date.now();
try {
  const hits = await searchPlaces("Sarasbaug Pune", { lat: 18.52, lon: 73.85 });
  total++;
  if (hits.length) pass++;
  lines.push(`Search "Sarasbaug Pune": ${hits.length} results \u2014 first: ${hits[0]?.name ?? "-"} (${hits[0]?.detail ?? ""}) in ${Date.now() - t0} ms`, "");
} catch (e) {
  total++;
  lines.push(`Search failed: ${e.message}`, "");
}
for (const trip of trips) for (const night of [false, true]) {
  await new Promise((r) => setTimeout(r, 4000)); // be gentle with the free Overpass servers
  total++;
  const when = new Date(2026, 11, 4, night ? 22 : 12, 0);
  const t = Date.now();
  try {
    const plan = await planSafeRoutes(trip.from, trip.to, when);
    const ms = Date.now() - t;
    const rec = plan.routes[0];
    const ok = plan.routes.length >= 1 && rec.recommended && plan.dataStatus !== "failed";
    if (plan.dataStatus === "good") good++;
    if (ok) pass++;
    lines.push(`## ${trip.name} \u2014 ${night ? "NIGHT 10 PM" : "DAY 12 PM"} (${ms} ms, ${plan.routes.length} routes, safety data ${plan.dataStatus})`);
    lines.push("| Route | Source | Time | Distance | Score | Main road | Lit | Lonely | Places/km | Late-open/km | Police | Why |", "|---|---|---|---|---|---|---|---|---|---|---|---|");
    for (const r of plan.routes) {
      const m = r.metrics;
      lines.push(`| ${r.recommended ? "\u2705 recommended" : r.fastest ? "fastest" : "other"} | ${r.source} | ${Math.round(r.seconds / 60)} min | ${(r.meters / 1e3).toFixed(2)} km | **${r.score}** | ${Math.round(m.mainFrac * 100)}% | ${Math.round(m.litFrac * 100)}% | ${Math.round(m.lonelyFrac * 100)}% | ${m.activityPerKm.toFixed(1)} | ${m.latePerKm.toFixed(1)} | ${m.police} | ${reasons(m, night).map((x) => x.key + (x.n != null ? `=${x.n}` : "")).join(", ")} |`);
    }
    lines.push("", `Navigation link: ${navigationLink(rec.line, trip.to).slice(0, 120)}\u2026`, "");
    console.log(`${trip.name} ${night ? "night" : "day"}: ${plan.routes.length} routes, recommended score ${rec.score} (${ms} ms)`);
  } catch (e) {
    lines.push(`## ${trip.name} \u2014 ${night ? "NIGHT" : "DAY"}: FAILED ${e.message}`, "");
    console.log(`${trip.name} ${night ? "night" : "day"}: FAILED ${e.message}`);
  }
}
lines.splice(2, 0, `**${pass}/${total} checks passed.** Safety data loaded fully on ${good}/${trips.length * 2} trips (failed = free server busy; the app then shows a Try again button).`, "");
writeFileSync("docs/SAFE-ROUTE-LIVE-TEST.md", lines.join("\n"));
console.log(`
${pass}/${total} passed. Saved docs/SAFE-ROUTE-LIVE-TEST.md`);
