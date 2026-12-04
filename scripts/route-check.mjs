// src/lib/route.ts
var R = 6371e3;
var rad = (d) => d * Math.PI / 180;
function dist(a, b) {
  const dLat = rad(b[0] - a[0]), dLon = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
function lengthOf(line) {
  let m = 0;
  for (let i = 1; i < line.length; i++) m += dist(line[i - 1], line[i]);
  return m;
}
function samplesAlong(line, step = 40) {
  if (line.length === 0) return [];
  const out = [line[0]];
  let carry = 0;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i];
    const seg = dist(a, b);
    if (seg === 0) continue;
    let t = step - carry;
    while (t <= seg) {
      const f = t / seg;
      out.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]);
      t += step;
    }
    carry = seg - (t - step);
  }
  const last = line[line.length - 1];
  if (dist(out[out.length - 1], last) > 1) out.push(last);
  return out;
}
function distanceToLine(p, line) {
  if (line.length === 0) return Infinity;
  if (line.length === 1) return dist(p, line[0]);
  const kx = Math.cos(rad(p[0])) * 111320, ky = 110540;
  let best = Infinity;
  for (let i = 1; i < line.length; i++) {
    const ax = (line[i - 1][1] - p[1]) * kx, ay = (line[i - 1][0] - p[0]) * ky;
    const bx = (line[i][1] - p[1]) * kx, by = (line[i][0] - p[0]) * ky;
    const dx = bx - ax, dy = by - ay;
    const len2 = dx * dx + dy * dy;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / len2));
    const x = ax + t * dx, y = ay + t * dy;
    best = Math.min(best, Math.sqrt(x * x + y * y));
  }
  return best;
}
function bboxOf(lines2, padM = 150) {
  let s = 90, w = 180, n = -90, e = -180;
  for (const l of lines2) for (const [la, lo] of l) {
    s = Math.min(s, la);
    n = Math.max(n, la);
    w = Math.min(w, lo);
    e = Math.max(e, lo);
  }
  const dLat = padM / 110540, dLon = padM / (111320 * Math.cos(rad((s + n) / 2)));
  return [s - dLat, w - dLon, n + dLat, e + dLon];
}
function decodePolyline6(str) {
  const out = [];
  let i = 0, lat = 0, lon = 0;
  while (i < str.length) {
    for (const which of [0, 1]) {
      let shift = 0, result = 0, b;
      do {
        b = str.charCodeAt(i++) - 63;
        result |= (b & 31) << shift;
        shift += 5;
      } while (b >= 32);
      const d = result & 1 ? ~(result >> 1) : result >> 1;
      if (which === 0) lat += d;
      else lon += d;
    }
    out.push([lat / 1e6, lon / 1e6]);
  }
  return out;
}
function overlap(a, b) {
  const s = samplesAlong(a, 60);
  return s.filter((p) => distanceToLine(p, b) < 25).length / Math.max(1, s.length);
}
function overpassSafetyQuery([s, w, n, e]) {
  const b = `${s.toFixed(5)},${w.toFixed(5)},${n.toFixed(5)},${e.toFixed(5)}`;
  return `[out:json][timeout:40];
(
  way["highway"~"^(primary|primary_link|secondary|secondary_link|tertiary|tertiary_link|trunk|trunk_link)$"](${b});
  way["highway"]["lit"="yes"](${b});
  way["highway"~"^(track|path|bridleway)$"](${b});
);
out tags geom;
(
  node["shop"](${b});
  node["amenity"~"^(restaurant|cafe|fast_food|fuel|pharmacy|hospital|clinic|police|atm|bank|bus_station|marketplace)$"](${b});
  node["highway"~"^(bus_stop|street_lamp)$"](${b});
  node["public_transport"="platform"](${b});
  way["amenity"~"^(police|hospital|fuel)$"](${b});
);
out center tags;`;
}
function classify(elements) {
  const f = { main: [], lit: [], lonely: [], pois: [] };
  for (const el of elements) {
    const t = el.tags ?? {};
    if (el.type === "way" && el.geometry && t.highway) {
      const line = el.geometry.map((g) => [g.lat, g.lon]);
      if (/^(primary|secondary|tertiary|trunk)(_link)?$/.test(t.highway)) f.main.push(line);
      if (t.lit === "yes") f.lit.push(line);
      if (/^(track|path|bridleway)$/.test(t.highway) && t.lit !== "yes") f.lonely.push(line);
      continue;
    }
    const lat = el.lat ?? el.center?.lat, lon = el.lon ?? el.center?.lon;
    if (lat == null || lon == null) continue;
    const kinds = [];
    const a = t.amenity;
    if (t.highway === "street_lamp") kinds.push("lamp");
    if (a === "police") kinds.push("police", "late");
    if (a === "hospital" || a === "clinic") kinds.push("hospital", "late");
    if (a === "fuel" || a === "fast_food" || a === "pharmacy" || a === "atm") kinds.push("late");
    if (t.shop || a === "restaurant" || a === "cafe" || a === "fast_food" || a === "marketplace" || a === "bank" || a === "bus_station" || a === "fuel" || a === "pharmacy" || t.highway === "bus_stop" || t.public_transport === "platform") kinds.push("activity");
    if (kinds.length) f.pois.push({ p: [lat, lon], kinds });
  }
  return f;
}
function grid(points, cell = 6e-4) {
  const g = /* @__PURE__ */ new Map();
  for (const x of points) {
    const k = `${Math.floor(x.p[0] / cell)},${Math.floor(x.p[1] / cell)}`;
    if (!g.has(k)) g.set(k, []);
    g.get(k).push(x);
  }
  return (p, r = 1) => {
    const cx = Math.floor(p[0] / cell), cy = Math.floor(p[1] / cell);
    const out = [];
    for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) out.push(...g.get(`${cx + dx},${cy + dy}`) ?? []);
    return out;
  };
}
function measure(route, f) {
  const samples = samplesAlong(route, 40);
  const n = Math.max(1, samples.length);
  const lineNear = (lines2, radius) => {
    const pts = [];
    lines2.forEach((l, i) => samplesAlong(l, 15).forEach((p) => pts.push({ p, i })));
    const q = grid(pts);
    return samples.filter((s) => q(s).some((x) => dist(s, x.p) <= radius)).length / n;
  };
  const lamps = grid(f.pois.filter((x) => x.kinds.includes("lamp")).map((x, i) => ({ p: x.p, i })));
  const poiIdx = grid(f.pois.map((x, i) => ({ p: x.p, i })), 3e-3);
  const near = (kind, radius) => {
    const hit = /* @__PURE__ */ new Set();
    for (const s of samples) for (const x of poiIdx(s)) if (f.pois[x.i].kinds.includes(kind) && dist(s, x.p) <= radius) hit.add(x.i);
    return hit.size;
  };
  const mainFrac = lineNear(f.main, 20);
  const litWays = lineNear(f.lit, 20);
  const lampFrac = samples.filter((s) => lamps(s).some((x) => dist(s, x.p) <= 35)).length / n;
  const lonelyFrac = Math.max(0, lineNear(f.lonely, 12) - mainFrac * 0.5);
  const meters = lengthOf(route);
  const km = Math.max(0.2, meters / 1e3);
  return {
    meters,
    mainFrac,
    litFrac: Math.max(litWays, lampFrac),
    lonelyFrac: Math.min(1, lonelyFrac),
    activityPerKm: near("activity", 50) / km,
    latePerKm: near("late", 80) / km,
    police: near("police", 300),
    hospitals: near("hospital", 400),
    dataPoints: f.main.length + f.lit.length + f.lonely.length + f.pois.length
  };
}
var cap = (x, c) => Math.max(0, Math.min(1, x / c));
function safetyScore(m, night) {
  const s = night ? 0.3 * m.litFrac + 0.25 * m.mainFrac + 0.2 * cap(m.latePerKm, 6) + 0.1 * cap(m.activityPerKm, 25) + 0.1 * cap(m.police, 2) + 0.05 * (1 - m.lonelyFrac) - 0.25 * m.lonelyFrac : 0.35 * cap(m.activityPerKm, 25) + 0.3 * m.mainFrac + 0.15 * cap(m.police, 2) + 0.1 * m.litFrac + 0.1 * (1 - m.lonelyFrac);
  return Math.round(Math.max(0, Math.min(1, s)) * 100);
}
var isNight = (d) => d.getHours() >= 19 || d.getHours() < 6;
function chooseSafest(routes, night) {
  if (routes.length === 0) return [];
  const fastest = Math.min(...routes.map((r) => r.seconds));
  const limit = fastest * (night ? 1.5 : 1.3);
  const value = (r) => r.score - 30 * (r.seconds / fastest - 1);
  const allowed = routes.filter((r) => r.seconds <= limit);
  const best = (allowed.length ? allowed : routes).reduce((a, b) => value(b) > value(a) ? b : a);
  return routes.map((r) => ({ ...r, recommended: r.id === best.id, fastest: r.seconds === fastest })).sort((a, b) => Number(b.recommended) - Number(a.recommended) || b.score - a.score);
}
function reasons(m, night) {
  const out = [];
  if (m.mainFrac >= 0.5) out.push({ key: "rt_main", n: Math.round(m.mainFrac * 100) });
  if (m.litFrac >= 0.3) out.push({ key: "rt_lit", n: Math.round(m.litFrac * 100) });
  const places = Math.round(m.activityPerKm * (m.meters / 1e3));
  if (places >= 3) out.push({ key: "rt_places", n: places });
  if (night && m.latePerKm * (m.meters / 1e3) >= 1) out.push({ key: "rt_late", n: Math.round(m.latePerKm * (m.meters / 1e3)) });
  if (m.police > 0) out.push({ key: "rt_police", n: m.police });
  if (m.lonelyFrac >= 0.15) out.push({ key: "rt_lonely", n: Math.round(m.lonelyFrac * 100) });
  if (m.dataPoints < 15) out.push({ key: "rt_thin_data" });
  return out;
}
var UA = { "User-Agent": "HerSafety/1.0 (women-safety hackathon app)" };
async function getJson(url, init = {}, ms = 12e3) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { ...init, headers: { ...UA, ...init.headers ?? {} }, signal: ctl.signal });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}
async function searchPlaces(q, near) {
  if (q.trim().length < 3) return [];
  const bias = near ? `&lat=${near.lat}&lon=${near.lon}` : "";
  try {
    const d2 = await getJson(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=7${bias}`, {}, 8e3);
    const hits = (d2.features ?? []).map((f) => ({
      name: f.properties.name ?? f.properties.street ?? q,
      detail: [f.properties.street, f.properties.district ?? f.properties.locality, f.properties.city, f.properties.state].filter(Boolean).join(", "),
      lat: f.geometry.coordinates[1],
      lon: f.geometry.coordinates[0]
    }));
    if (hits.length) return hits;
  } catch {
  }
  const vb = near ? `&viewbox=${near.lon - 0.3},${near.lat + 0.3},${near.lon + 0.3},${near.lat - 0.3}` : "";
  const d = await getJson(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=7&countrycodes=in&q=${encodeURIComponent(q)}${vb}`, {}, 8e3);
  return (d ?? []).map((x) => ({
    name: x.name || x.display_name.split(",")[0],
    detail: x.display_name.split(",").slice(1, 4).join(",").trim(),
    lat: Number(x.lat),
    lon: Number(x.lon)
  }));
}
async function osrmRoutes(a, b) {
  const d = await getJson(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${a.lon},${a.lat};${b.lon},${b.lat}?overview=full&geometries=geojson&alternatives=3`);
  return (d.routes ?? []).map((r, i) => ({
    id: `osrm-${i}`,
    source: "osrm",
    line: r.geometry.coordinates.map(([lo, la]) => [la, lo]),
    meters: r.distance,
    seconds: r.duration
  }));
}
async function valhallaRoutes(a, b, night) {
  const body = {
    locations: [{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }],
    costing: "pedestrian",
    // At night: strongly prefer lit streets, avoid alleys and tracks.
    costing_options: { pedestrian: night ? { use_lit: 1, alley_factor: 5, use_tracks: 0, walkway_factor: 1.2 } : { use_lit: 0.5 } },
    alternates: 2,
    units: "kilometers"
  };
  const d = await getJson("https://valhalla1.openstreetmap.de/route", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const trips2 = [d.trip, ...(d.alternates ?? []).map((x) => x.trip)].filter(Boolean);
  return trips2.map((t, i) => ({
    id: `valhalla-${i}`,
    source: "valhalla",
    line: decodePolyline6(t.legs[0].shape),
    meters: t.summary.length * 1e3,
    seconds: t.summary.time
  }));
}
var OVERPASS = ["https://maps.mail.ru/osm/tools/overpass/api/interpreter", "https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://overpass.private.coffee/api/interpreter"];
var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
var areaCache = null;
var boxInside = (a, b) => a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3];
async function safetyFeatures(lines2, budgetMs = 75e3) {
  const need = bboxOf(lines2);
  if (areaCache && Date.now() - areaCache.at < 30 * 6e4 && boxInside(need, areaCache.box)) return { features: areaCache.features, ok: true };
  const box = bboxOf(lines2, 550);
  const body = new URLSearchParams({ data: overpassSafetyQuery(box) }).toString();
  const until = Date.now() + budgetMs;
  for (let round = 0; round < 2; round++) {
    for (const url of OVERPASS) {
      const left = until - Date.now();
      if (left < 5e3) break;
      try {
        const d = await getJson(url, { method: "POST", body, headers: { "Content-Type": "application/x-www-form-urlencoded" } }, Math.min(45e3, left));
        if (Array.isArray(d.elements)) {
          const features = classify(d.elements);
          areaCache = { box, features, at: Date.now() };
          return { features, ok: true };
        }
      } catch {
      }
    }
    if (round === 0 && until - Date.now() > 1e4) await sleep(2e3);
  }
  return { features: { main: [], lit: [], lonely: [], pois: [] }, ok: false };
}
function dedupe(c) {
  const kept = [];
  for (const r of c) if (!kept.some((k) => overlap(r.line, k.line) > 0.85 && overlap(k.line, r.line) > 0.85)) kept.push(r);
  return kept;
}
async function planSafeRoutes(from, to, when = /* @__PURE__ */ new Date()) {
  const night = isNight(when);
  const results = await Promise.allSettled([osrmRoutes(from, to), valhallaRoutes(from, to, night)]);
  const all = results.flatMap((r) => r.status === "fulfilled" ? r.value : []).filter((c) => c.line.length > 1);
  all.sort((a, b) => a.source === b.source ? 0 : a.source === "valhalla" ? -1 : 1);
  const candidates = dedupe(all).slice(0, 5);
  if (!candidates.length) throw new Error("No walking route found");
  const { features, ok } = await safetyFeatures(candidates.map((c) => c.line));
  const scored = candidates.map((c) => {
    const metrics = measure(c.line, features);
    return { ...c, metrics, score: safetyScore(metrics, night) };
  });
  const dataOk = ok && scored.some((s) => s.metrics.dataPoints >= 15);
  const dataStatus = !ok ? "failed" : dataOk ? "good" : "thin";
  return { routes: chooseSafest(scored, night), night, dataOk, dataStatus };
}
function navigationLink(route, to) {
  const pts = samplesAlong(route, Math.max(100, lengthOf(route) / 4)).slice(1, -1).slice(0, 3);
  const wp = pts.map(([la, lo]) => `${la.toFixed(5)},${lo.toFixed(5)}`).join("|");
  return `https://www.google.com/maps/dir/?api=1&destination=${to.lat},${to.lon}&travelmode=walking${wp ? `&waypoints=${encodeURIComponent(wp)}` : ""}`;
}

// scripts/src/route-check.ts
import { writeFileSync } from "node:fs";
var trips = [
  { name: "Pune: Shivajinagar station \u2192 FC Road", from: { lat: 18.5308, lon: 73.8475 }, to: { lat: 18.5236, lon: 73.841 } },
  { name: "Pune: Swargate \u2192 Sarasbaug", from: { lat: 18.5018, lon: 73.8636 }, to: { lat: 18.5009, lon: 73.853 } },
  { name: "Mumbai: Dadar station \u2192 Shivaji Park", from: { lat: 19.0186, lon: 72.8424 }, to: { lat: 19.0269, lon: 72.8382 } },
  { name: "Bengaluru: Indiranagar metro \u2192 12th Main (new area, cold start)", from: { lat: 12.9784, lon: 77.6408 }, to: { lat: 12.9716, lon: 77.6412 } },
  { name: "Delhi: Rajiv Chowk \u2192 Janpath market (new area, cold start)", from: { lat: 28.6328, lon: 77.2197 }, to: { lat: 28.6247, lon: 77.2186 } }
];
var lines = ["# SafeWalk safe-route \u2014 live test against free services", `Run: ${(/* @__PURE__ */ new Date()).toISOString()}`, ""];
var pass = 0;
var good = 0;
var total = 0;
var t0 = Date.now();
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
  await new Promise((r) => setTimeout(r, 4e3));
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
