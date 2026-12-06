// Original HerSafety illustrations — flat vector, app palette, no external images.
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg'
import { C } from '@/theme'

const skin = '#8D5524'
const skin2 = '#C68642'
const hair = '#2D1B4E'

type P = { size?: number }

/** A girl holding a shield, crescent moon behind — welcome / home hero. */
export function HeroShield({ size = 220 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240">
      <Circle cx="120" cy="120" r="110" fill={C.coralSoft} />
      <Circle cx="178" cy="62" r="26" fill={C.butter} />
      <Circle cx="190" cy="54" r="22" fill={C.coralSoft} />
      {[[40, 60], [62, 34], [200, 120], [36, 150]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r="3" fill={C.coral} opacity={0.5} />)}
      {/* body */}
      <Path d="M78 228 C80 170 100 150 120 150 C140 150 160 170 162 228 Z" fill={C.lilacInk} />
      {/* neck + head */}
      <Rect x="112" y="128" width="16" height="22" rx="6" fill={skin2} />
      <Path d="M86 108 C84 70 104 54 122 54 C146 54 160 74 156 110 C156 140 150 160 160 176 C140 168 132 150 132 150 L108 150 C108 150 98 168 80 176 C90 158 86 140 86 108 Z" fill={hair} />
      <Ellipse cx="120" cy="104" rx="26" ry="30" fill={skin2} />
      <Path d="M94 96 C100 74 140 70 148 96 C134 86 112 84 94 96 Z" fill={hair} />
      <Circle cx="110" cy="106" r="3" fill={C.berry} />
      <Circle cx="131" cy="106" r="3" fill={C.berry} />
      <Path d="M112 120 Q120 126 129 120" stroke={C.berry} strokeWidth="3" fill="none" strokeLinecap="round" />
      <Circle cx="104" cy="115" r="4" fill={C.coral} opacity={0.35} />
      <Circle cx="137" cy="115" r="4" fill={C.coral} opacity={0.35} />
      {/* shield */}
      <G transform="translate(126 150)">
        <Path d="M30 0 L58 10 V34 C58 54 44 66 30 72 C16 66 2 54 2 34 V10 Z" fill={C.coral} stroke="#fff" strokeWidth="4" />
        <Circle cx="31" cy="34" r="13" fill="#fff" />
        <Circle cx="37" cy="30" r="11" fill={C.coral} />
      </G>
    </Svg>
  )
}

/** Night walk with a path and moon — SafeWalk. */
export function NightWalk({ size = 200 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 240 240">
      <Rect x="0" y="0" width="240" height="240" rx="40" fill={C.berry} />
      <Circle cx="180" cy="54" r="22" fill={C.butter} />
      <Circle cx="190" cy="46" r="18" fill={C.berry} />
      {[[40, 40], [90, 28], [140, 70], [60, 90], [210, 110]].map(([x, y], i) => <Circle key={i} cx={x} cy={y} r="2.5" fill="#fff" opacity={0.7} />)}
      <Path d="M70 240 C100 190 140 170 170 140 L184 146 C160 176 130 200 118 240 Z" fill={C.lilacInk} opacity={0.7} />
      {[[150, 162], [136, 176], [122, 192]].map(([x, y], i) => <Ellipse key={i} cx={x} cy={y} rx="5" ry="3" fill={C.butter} opacity={0.8} />)}
      {/* walker */}
      <G transform="translate(78 92)">
        <Path d="M9 16 C8 -2 40 -4 40 14 C42 30 46 38 50 44 C36 42 32 32 32 32 L14 30 C12 26 10 22 9 16 Z" fill={hair} />
        <Circle cx="24" cy="17" r="12" fill={skin} />
        <Path d="M12 12 C16 2 34 2 37 12 C30 8 20 8 12 12 Z" fill={hair} />
        <Circle cx="20" cy="18" r="1.8" fill={C.berry} />
        <Circle cx="29" cy="18" r="1.8" fill={C.berry} />
        <Path d="M10 34 C12 30 36 30 38 34 L42 82 L6 82 Z" fill={C.coral} />
        <Path d="M14 82 L8 118 M34 82 L44 116" stroke={C.coralSoft} strokeWidth="8" strokeLinecap="round" />
        <Path d="M38 44 L54 64" stroke={skin} strokeWidth="7" strokeLinecap="round" />
        <Rect x="50" y="58" width="10" height="16" rx="3" fill="#fff" />
        <Circle cx="55" cy="66" r="2.5" fill={C.mintInk} />
      </G>
      {/* signal waves */}
      <Path d="M146 150 a14 14 0 0 1 0 -20 M152 156 a22 22 0 0 1 0 -32" stroke={C.mint} strokeWidth="3" fill="none" strokeLinecap="round" transform="translate(-6 -6)" />
    </Svg>
  )
}

/** Women holding hands in a circle — Safety Circle / Guardians. */
export function CircleOfWomen({ size = 200 }: P) {
  const people = [
    { x: 60, c: C.coral, s: skin2 },
    { x: 120, c: C.lilacInk, s: skin },
    { x: 180, c: C.mintInk, s: skin2 },
  ]
  return (
    <Svg width={size} height={size * 0.8} viewBox="0 0 240 192">
      <Ellipse cx="120" cy="170" rx="110" ry="16" fill={C.coralSoft} />
      <Path d="M70 110 Q95 130 110 112 M130 112 Q145 130 170 110" stroke={skin2} strokeWidth="8" fill="none" strokeLinecap="round" />
      {people.map((p, i) => (
        <G key={i} transform={`translate(${p.x - 30} ${i === 1 ? 26 : 40})`}>
          <Circle cx="30" cy="26" r="20" fill={p.s} />
          <Path d={i === 1 ? 'M10 24 C10 2 50 2 50 24 L50 48 C44 40 42 30 42 30 L18 30 C18 30 16 40 10 48 Z' : 'M10 22 C12 4 48 4 50 22 C42 14 20 14 10 22 Z'} fill={hair} />
          <Circle cx="23" cy="28" r="2.5" fill={C.berry} />
          <Circle cx="37" cy="28" r="2.5" fill={C.berry} />
          <Path d="M24 36 Q30 41 36 36" stroke={C.berry} strokeWidth="2.5" fill="none" strokeLinecap="round" />
          <Path d="M4 112 C4 66 14 50 30 50 C46 50 56 66 56 112 Z" fill={p.c} />
        </G>
      ))}
      <Path d="M120 6 C112 -2 98 4 104 16 L120 30 L136 16 C142 4 128 -2 120 6 Z" fill={C.coral} />
    </Svg>
  )
}

/** Calendar with a drop and flower — period care. */
export function CycleCare({ size = 180 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.lilac} />
      <Rect x="44" y="54" width="112" height="100" rx="18" fill="#fff" />
      <Rect x="44" y="54" width="112" height="28" rx="14" fill={C.coral} />
      <Rect x="44" y="70" width="112" height="12" fill={C.coral} />
      <Rect x="68" y="44" width="8" height="22" rx="4" fill={C.berry} />
      <Rect x="124" y="44" width="8" height="22" rx="4" fill={C.berry} />
      {Array.from({ length: 12 }).map((_, i) => (
        <Circle key={i} cx={64 + (i % 4) * 24} cy={98 + Math.floor(i / 4) * 18} r="6" fill={i === 5 || i === 6 ? C.coral : i === 9 ? C.mintInk : C.coralSoft} />
      ))}
      <Path d="M160 120 C160 120 140 142 140 156 C140 168 150 176 160 176 C170 176 180 168 180 156 C180 142 160 120 160 120 Z" fill={C.coral} stroke="#fff" strokeWidth="4" />
      <G transform="translate(30 132)">
        {[0, 72, 144, 216, 288].map((r) => <Ellipse key={r} cx="14" cy="6" rx="6" ry="10" fill={C.butter} transform={`rotate(${r} 14 16)`} />)}
        <Circle cx="14" cy="16" r="5" fill={C.butterInk} />
      </G>
    </Svg>
  )
}

/** Book with a heart — learn hub / AI. */
export function LearnBook({ size = 120 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Circle cx="60" cy="60" r="56" fill={C.mint} />
      <Path d="M22 36 C38 30 50 32 60 40 C70 32 82 30 98 36 V88 C82 82 70 84 60 92 C50 84 38 82 22 88 Z" fill="#fff" stroke={C.mintInk} strokeWidth="3" />
      <Path d="M60 40 V92" stroke={C.mintInk} strokeWidth="3" />
      <Path d="M78 54 C74 48 66 52 70 58 L78 66 L86 58 C90 52 82 48 78 54 Z" fill={C.coral} />
      <Path d="M32 52 H50 M32 62 H50 M32 72 H46" stroke={C.mintInk} strokeWidth="3" strokeLinecap="round" />
    </Svg>
  )
}

/** Phone with the side power button pressed twice — SOS trigger setup. */
export function PowerPress({ size = 160 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.coralSoft} />
      <Rect x="62" y="34" width="76" height="140" rx="16" fill={C.berry} />
      <Rect x="70" y="46" width="60" height="116" rx="10" fill="#FFF7F8" />
      <Rect x="138" y="72" width="6" height="26" rx="3" fill={C.coral} />
      <Path d="M152 70 a20 20 0 0 1 0 30 M160 62 a30 30 0 0 1 0 46" stroke={C.coral} strokeWidth="4" fill="none" strokeLinecap="round" />
      <Circle cx="100" cy="104" r="22" fill={C.coral} />
      <Path d="M100 92 v14 M100 112 v3" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      <Rect x="88" y="150" width="24" height="4" rx="2" fill={C.berry} opacity={0.3} />
      <G transform="translate(150 118)">
        <Rect x="0" y="0" width="22" height="22" rx="7" fill={C.white} />
        <Path d="M6 11 l4 4 l7 -8" stroke={C.mintInk} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </G>
    </Svg>
  )
}

/** Expecting mother with a heart — Expecting mode. */
export function ExpectingMom({ size = 150 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.lilac} />
      <Path d="M62 196 C64 140 74 124 100 124 C126 124 136 140 138 196 Z" fill={C.lilacInk} />
      <Ellipse cx="104" cy="156" rx="22" ry="20" fill={C.lilacInk} />
      <Ellipse cx="106" cy="156" rx="18" ry="16" fill="#7A66D9" />
      <Rect x="92" y="104" width="16" height="22" rx="6" fill={skin2} />
      <Path d="M68 84 C66 48 86 34 102 34 C124 34 138 52 134 86 C134 112 128 126 136 140 C118 132 112 120 112 120 L90 120 C90 120 84 134 66 140 C74 124 70 110 68 84 Z" fill={hair} />
      <Ellipse cx="100" cy="82" rx="24" ry="28" fill={skin2} />
      <Path d="M76 74 C82 54 120 50 126 74 C112 66 92 64 76 74 Z" fill={hair} />
      <Circle cx="91" cy="84" r="2.8" fill={C.berry} />
      <Circle cx="110" cy="84" r="2.8" fill={C.berry} />
      <Path d="M92 97 Q100 103 109 97" stroke={C.berry} strokeWidth="3" fill="none" strokeLinecap="round" />
      <Path d="M140 100 C136 92 124 96 128 106 L140 118 L152 106 C156 96 144 92 140 100 Z" fill={C.coral} />
      <Circle cx="48" cy="60" r="4" fill={C.coral} opacity={0.5} />
      <Circle cx="160" cy="150" r="3" fill={C.coral} opacity={0.5} />
    </Svg>
  )
}

/** Verified-guardian badge — shield with a check and a small heart. */
export function GuardianBadge({ size = 64 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Path d="M32 4 L56 13 V32 C56 46 44 56 32 60 C20 56 8 46 8 32 V13 Z" fill={C.lilacInk} />
      <Path d="M32 10 L50 17 V32 C50 42 41 50 32 53 C23 50 14 42 14 32 V17 Z" fill="#fff" opacity={0.15} />
      <Path d="M21 32 l8 8 l15 -16" stroke="#fff" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <Circle cx="50" cy="12" r="9" fill={C.coral} />
      <Path d="M50 9 C48.5 6.5 45 8 46.5 11 L50 15 L53.5 11 C55 8 51.5 6.5 50 9 Z" fill="#fff" />
    </Svg>
  )
}

/** Child's pose — relief routines (stretch). */
export function StretchPose({ size = 140 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.coralSoft} />
      <Rect x="30" y="140" width="140" height="10" rx="5" fill={C.coral} opacity={0.35} />
      <Path d="M58 136 C60 112 78 100 104 100 C130 100 146 112 148 136 Z" fill={C.coral} />
      <Ellipse cx="146" cy="128" rx="18" ry="14" fill={skin2} />
      <Path d="M126 122 C130 104 148 100 158 112 C162 120 156 128 148 126 Z" fill={hair} />
      <Path d="M64 136 L36 128 C32 126 32 120 38 120 L66 126 Z" fill={skin2} />
      <Path d="M70 136 L44 136 C40 136 40 130 44 130 L72 130 Z" fill={skin2} />
      <Circle cx="150" cy="128" r="2.2" fill={C.berry} />
      <Path d="M144 134 Q149 137 154 134" stroke={C.berry} strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <Circle cx="58" cy="60" r="5" fill={C.coral} opacity={0.5} />
      <Circle cx="150" cy="52" r="4" fill={C.lilacInk} opacity={0.4} />
    </Svg>
  )
}

/** Meditating with breathing rings — mood / breathing routines. */
export function BreatheCalm({ size = 140 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.sky} />
      <Circle cx="100" cy="96" r="70" stroke={C.skyInk} strokeWidth="2" fill="none" opacity={0.25} />
      <Circle cx="100" cy="96" r="56" stroke={C.skyInk} strokeWidth="2" fill="none" opacity={0.4} />
      <Path d="M56 150 C58 128 70 122 82 122 L118 122 C130 122 142 128 144 150 Z" fill={C.skyInk} />
      <Path d="M48 150 C60 136 76 134 100 136 C124 134 140 136 152 150 Z" fill="#2D7BD1" />
      <Rect x="92" y="98" width="16" height="22" rx="6" fill={skin2} />
      <Path d="M72 82 C70 50 88 36 100 36 C118 36 130 50 128 82 C128 104 124 112 128 122 C116 116 112 108 112 108 L88 108 C88 108 84 116 72 122 C76 112 72 104 72 82 Z" fill={hair} />
      <Ellipse cx="100" cy="78" rx="22" ry="26" fill={skin2} />
      <Path d="M78 70 C84 52 118 50 122 70 C110 62 92 62 78 70 Z" fill={hair} />
      <Path d="M90 80 Q93 78 96 80 M104 80 Q107 78 110 80" stroke={C.berry} strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <Path d="M93 92 Q100 97 107 92" stroke={C.berry} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <Circle cx="62" cy="128" r="9" fill={skin2} />
      <Circle cx="138" cy="128" r="9" fill={skin2} />
    </Svg>
  )
}

/** Walking in daylight — walk routines. */
export function WalkSun({ size = 140 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.butter} />
      <Circle cx="146" cy="56" r="20" fill="#FFC95C" />
      <Path d="M20 160 Q100 140 180 160" stroke={C.butterInk} strokeWidth="4" fill="none" opacity={0.4} />
      <Path d="M90 92 C86 108 86 118 90 134 L84 160 L94 160 L100 136 L108 160 L118 160 L112 130 C116 116 116 104 112 92 Z" fill={C.butterInk} />
      <Rect x="94" y="72" width="14" height="22" rx="6" fill={skin2} />
      <Circle cx="101" cy="60" r="18" fill={skin2} />
      <Path d="M83 58 C84 40 96 34 102 34 C116 34 122 46 120 62 C118 70 114 74 116 82 C108 76 106 72 106 72 L96 72 C96 72 94 78 86 82 C88 74 84 68 83 58 Z" fill={hair} />
      <Path d="M86 100 L70 118 M114 100 L132 110" stroke={skin2} strokeWidth="9" strokeLinecap="round" />
      <Circle cx="98" cy="60" r="2" fill={C.berry} /><Circle cx="106" cy="60" r="2" fill={C.berry} />
      <Path d="M97 67 Q102 71 107 67" stroke={C.berry} strokeWidth="2" fill="none" strokeLinecap="round" />
      <Path d="M40 120 l6 -10 l6 10 M150 128 l5 -9 l5 9" stroke={C.mintInk} strokeWidth="3" fill="none" strokeLinecap="round" />
    </Svg>
  )
}

/** Hot-water bag + cup — heat routine. */
export function HeatComfort({ size = 140 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.peach} />
      <Rect x="48" y="78" width="84" height="70" rx="26" fill={C.coral} />
      <Rect x="78" y="62" width="24" height="20" rx="6" fill={C.coralDark} />
      <Rect x="74" y="56" width="32" height="10" rx="5" fill={C.coralDark} />
      <Path d="M62 106 Q90 96 118 106" stroke="#fff" strokeWidth="4" fill="none" opacity={0.6} strokeLinecap="round" />
      <Path d="M138 110 h28 v26 a14 14 0 0 1 -28 0 Z" fill="#fff" />
      <Path d="M166 116 a9 9 0 0 1 0 18" stroke="#fff" strokeWidth="4" fill="none" />
      <Path d="M146 100 q4 -6 0 -12 M156 100 q4 -6 0 -12" stroke={C.peachInk} strokeWidth="2.5" fill="none" strokeLinecap="round" opacity={0.7} />
    </Svg>
  )
}

/** Strength — squat with confident pose. */
export function StrengthPose({ size = 140 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.mint} />
      <Rect x="40" y="156" width="120" height="8" rx="4" fill={C.mintInk} opacity={0.3} />
      <Path d="M86 90 C80 104 80 116 86 128 L70 150 L80 156 L98 134 L102 134 L120 156 L130 150 L114 128 C120 116 120 104 114 90 Z" fill={C.mintInk} />
      <Rect x="93" y="70" width="14" height="22" rx="6" fill={skin2} />
      <Circle cx="100" cy="58" r="18" fill={skin2} />
      <Path d="M82 56 C83 38 95 32 101 32 C115 32 121 44 119 60 C118 66 112 70 116 80 C108 74 106 70 106 70 L94 70 C94 70 92 76 84 80 C88 70 82 66 82 56 Z" fill={hair} />
      <Path d="M86 96 L60 80 M114 96 L140 80" stroke={skin2} strokeWidth="9" strokeLinecap="round" />
      <Rect x="48" y="70" width="18" height="18" rx="4" fill={C.berry} /><Rect x="134" y="70" width="18" height="18" rx="4" fill={C.berry} />
      <Circle cx="97" cy="58" r="2" fill={C.berry} /><Circle cx="105" cy="58" r="2" fill={C.berry} />
      <Path d="M96 65 Q101 69 106 65" stroke={C.berry} strokeWidth="2" fill="none" strokeLinecap="round" />
    </Svg>
  )
}

/** Guardian alert: map with an approximate-area circle, a pin and a shield. */
export function GuardianMap({ size = 160 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Rect x="14" y="14" width="172" height="172" rx="28" fill={C.lilac} />
      <Path d="M14 70 H186 M14 126 H186 M70 14 V186 M126 14 V186" stroke="#fff" strokeWidth="10" />
      <Path d="M40 40 L92 92 M130 150 L170 170" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <Circle cx="100" cy="100" r="40" fill={C.coral} opacity={0.18} />
      <Circle cx="100" cy="100" r="40" stroke={C.coral} strokeWidth="2" strokeDasharray="6 5" fill="none" />
      <Path d="M100 76 C89 76 82 84 82 94 C82 108 100 124 100 124 C100 124 118 108 118 94 C118 84 111 76 100 76 Z" fill={C.coral} />
      <Circle cx="100" cy="94" r="6" fill="#fff" />
      <G transform="translate(132 40)">
        <Path d="M20 2 L36 8 V22 C36 32 28 39 20 42 C12 39 4 32 4 22 V8 Z" fill={C.lilacInk} />
        <Path d="M12 22 l6 6 l10 -11" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </G>
      <Circle cx="44" cy="150" r="12" fill={C.mintInk} />
      <Circle cx="44" cy="150" r="5" fill="#fff" />
    </Svg>
  )
}

/** Two hands meeting — guardian response / community. */
export function HelpingHands({ size = 140 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 200 200">
      <Circle cx="100" cy="100" r="92" fill={C.mint} />
      <Path d="M24 120 C40 100 70 96 92 108 L104 116 C110 120 108 130 100 130 L72 126" fill={skin2} />
      <Path d="M176 84 C160 100 132 104 110 96 L98 90 C92 86 94 76 102 76 L130 80" fill={skin} />
      <Path d="M92 108 L130 80" stroke={skin2} strokeWidth="14" strokeLinecap="round" />
      <Path d="M140 130 C136 122 124 126 128 136 L140 148 L152 136 C156 126 144 122 140 130 Z" fill={C.coral} />
      <Circle cx="52" cy="60" r="4" fill={C.mintInk} opacity={0.5} /><Circle cx="156" cy="160" r="4" fill={C.mintInk} opacity={0.5} />
    </Svg>
  )
}

/** Guardian radar — concentric rings, coral centre, mint/yellow dots (dark card on the Guardians tab). */
export function GuardianRadar({ size = 130 }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 130 130">
      <Circle cx="65" cy="65" r="64" stroke="rgba(184,164,255,0.35)" strokeWidth="1.5" fill="none" />
      <Circle cx="65" cy="65" r="41" stroke="rgba(184,164,255,0.5)" strokeWidth="1.5" fill="none" />
      <Circle cx="65" cy="65" r="17" fill={C.coral} stroke={C.berry} strokeWidth="4" />
      <Circle cx="25" cy="37" r="7" fill="#7BE0C3" />
      <Circle cx="105" cy="29" r="7" fill="#7BE0C3" />
      <Circle cx="111" cy="99" r="7" fill="#7BE0C3" />
      <Circle cx="37" cy="107" r="7" fill="#FFD66B" />
      <Circle cx="73" cy="13" r="7" fill="#7BE0C3" />
    </Svg>
  )
}

/** Stylised map block (streets on mint) used by Guardian responding / Nearby headers. */
export function MapBlock({ width = 390, height = 300 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 390 300" preserveAspectRatio="xMidYMid slice">
      <Rect width="390" height="300" fill="#E6F2EA" />
      <Rect x="0" y="70" width="390" height="14" fill="#fff" />
      <Rect x="0" y="190" width="390" height="18" fill="#fff" />
      <Rect x="110" y="0" width="14" height="300" fill="#fff" />
      <Rect x="260" y="0" width="12" height="300" fill="#fff" />
      <Rect x="140" y="96" width="100" height="80" rx="12" fill="#CFE7D6" />
      <Rect x="20" y="100" width="70" height="70" rx="12" fill="#F2E5CC" />
      <Rect x="290" y="220" width="80" height="60" rx="12" fill="#CFE7D6" />
    </Svg>
  )
}
