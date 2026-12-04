---
inclusion: fileMatch
fileMatchPattern: "src/{app,components}/**/*.tsx"
---
# Design — follow the Figma file
Figma: https://www.figma.com/design/tqhdUVCvvKoq18OkMdua66 (page "HerSafety — App", 47 screens, 390×844).
If the Figma MCP is connected, call get_design_context on the matching frame before building a screen.

Colours (names from `src/theme.ts` → `C.coral` etc.):
bg `#FFF7F8` · coral `#FF5A79` (primary) · coral-dark `#B4234A` · coral-soft `#FFE3E8` · berry `#2D1B4E` (text, SOS backgrounds) · lilac/lilac-ink · mint/mint-ink · butter/butter-ink · muted `#6A5E7D`.

Type: headings Bricolage Grotesque ExtraBold; body Plus Jakarta Sans 400/600/700; Indic text in Noto Sans (Devanagari, Tamil, Bengali, Telugu).

Shapes: cards radius 24, buttons and chips fully rounded (999). Use the components in `src/components/ui.tsx`.
Icons: lucide-react-native, strokeWidth 2 — the same set everywhere (SafeWalk = Footprints, Fake call = PhoneIncoming, Share live = MapPin, SOS = Siren, Guardians = Users, Vault = Lock).
Gen-Z, friendly, never scary: short sentences, emoji allowed sparingly.
Motion: screen changes slide; SOS fades; keep animations under 300 ms and respect the phone's Reduce Motion setting.
