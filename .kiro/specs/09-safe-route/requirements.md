# SafeWalk safe route — pick the safest walking road for the time of day

She tells SafeWalk where she is going. The app finds walking routes, scores each one with free OpenStreetMap
safety signals, and at night recommends the busy, lit main road even if it is a little longer.
Requirements in EARS format.

## R1 Destination search
- WHEN she types 3 or more letters THE SYSTEM SHALL search places (Photon, falling back to Nominatim, biased to her location and India) after a 500 ms pause.
- IF no place is found THEN THE SYSTEM SHALL say so and keep the timer-only option available.

## R2 Several real walking routes
- WHEN she picks a destination THE SYSTEM SHALL request walking routes from two free routers (OSRM foot with alternatives, Valhalla pedestrian with alternates) and drop routes that are ≥ 85 % the same path.
- AT night (19:00–05:59 device time) THE SYSTEM SHALL ask Valhalla to strongly prefer lit streets and avoid alleys and tracks.

## R3 Time-aware safety score (0–100)
- THE SYSTEM SHALL measure, along each route: share on main roads, share street-lit (lit=yes or near street lamps), share on unlit tracks/paths, shops & places per km, places usually open late per km, police stations within ~300 m.
- AT night THE SYSTEM SHALL weight light, main roads and late-open places most and subtract for lonely paths; BY day it SHALL weight shops/people and main roads most.
- THE SYSTEM SHALL recommend exactly one route: the best score after a time penalty, only among routes up to 1.5× the fastest time at night (1.3× by day).
- THE SYSTEM SHALL show plain reasons for each route ("100% street-lit", "10 open late", "66% on lonely paths").

## R4 Honest about data
- IF the free safety-data servers fail after trying every mirror twice THEN THE SYSTEM SHALL hide scores, show routes by time only, and offer "Try again".
- IF the area has little map data THEN THE SYSTEM SHALL say "Little map data here — use your judgement".
- THE SYSTEM SHALL always show: "Based on OpenStreetMap data — not crime data. Trust your instincts."

## R5 Map
- THE SYSTEM SHALL draw all routes on a free OSM map (MapLibre in the installed app, tile images + SVG in Expo Go/web), the chosen route bold coral, the recommended one green, others grey dashed, with start and destination markers.

## R6 Walking the route
- WHEN she starts THE SYSTEM SHALL default the check-in timer to route time × 1.25 + 5 min (rounded up to 5, 10–120), SMS her circle the destination and live link, and send the planned route (≤ 300 points) and destination to the live page.
- WHILE walking THE SYSTEM SHALL show her dot on the route, km left, timer, and an "Open directions in Maps" link that follows the chosen route via waypoints.
- WHEN she is more than 120 m (+ GPS accuracy, max 80) from the route for 45 s THE SYSTEM SHALL vibrate, ask "Are you OK?" once, and show a warning to her family; WHEN she is back on the route it SHALL clear the warning.
- WHEN she is within ~50 m of the destination THE SYSTEM SHALL offer "I've arrived safely".
- The existing check-in timer, backup notifications and automatic SOS SHALL keep working unchanged.

## R7 Family live page
- THE SYSTEM SHALL draw the planned route, the destination name and pin, her live dot, and a yellow "She has left her planned route" banner when flagged.
