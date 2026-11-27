// Original line-art covers for the committee folders (no outside images).
// Swap any of these for your own artwork by putting an <img> here instead.

const G = "#45d9ff"; // cyan glow
const P = "#8fb4d9"; // steel blue
const W = "#dfe6ee"; // silver

function Frame({ id, children, hue = "#1b2a9a" }) {
  return (
    <svg viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={`bg-${id}`} cx="50%" cy="38%" r="75%">
          <stop offset="0" stopColor={hue} stopOpacity=".75" />
          <stop offset=".6" stopColor="#0a0d24" />
          <stop offset="1" stopColor="#05060d" />
        </radialGradient>
        <pattern id={`grain-${id}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="5" stroke="#cfe8ff" strokeWidth=".6" opacity=".06" />
        </pattern>
        <filter id={`glow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="400" height="500" fill={`url(#bg-${id})`} />
      <rect width="400" height="500" fill={`url(#grain-${id})`} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round" filter={`url(#glow-${id})`}>{children}</g>
    </svg>
  );
}

function Laurel({ x, y, flip = false, color = G }) {
  const leaves = Array.from({ length: 7 }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} stroke={color} strokeWidth="2">
      <path d="M0 0 C -40 -40 -50 -110 -20 -170" />
      {leaves.map((i) => (
        <path key={i} d={`M${-8 - i * 4} ${-20 - i * 22} q -22 -4 -30 -20 q 20 0 30 20z`} fill={color} fillOpacity=".18" />
      ))}
    </g>
  );
}

export default function FolderArt({ kind }) {
  if (kind === "unw")
    return (
      <Frame id="unw" hue="#123a7a">
        <circle cx="200" cy="190" r="72" stroke={G} strokeWidth="6" />
        <path d="M200 262 v110 M150 322 h100" stroke={G} strokeWidth="6" />
        <circle cx="200" cy="190" r="96" stroke={P} strokeWidth="1.5" strokeDasharray="4 8" />
        <Laurel x={160} y={430} />
        <Laurel x={240} y={430} flip />
        <path d="M60 470 C 140 380 220 330 330 70" stroke={W} strokeWidth="2" opacity=".5" />
        <path d="M330 70 l-14 40 l22 -12z" fill={W} opacity=".5" />
      </Frame>
    );
  if (kind === "unsc")
    return (
      <Frame id="unsc" hue="#0f2f6e">
        <circle cx="200" cy="210" r="120" stroke={W} strokeWidth="3" />
        {[-80, -40, 0, 40, 80].map((d) => (
          <ellipse key={d} cx="200" cy="210" rx={Math.abs(d) === 80 ? 40 : Math.abs(d) === 40 ? 85 : 120} ry="120" stroke={W} strokeWidth="1.2" opacity=".55" />
        ))}
        {[-80, -40, 0, 40, 80].map((d) => (
          <path key={"l" + d} d={`M${200 - Math.sqrt(120 * 120 - d * d)} ${210 + d} H${200 + Math.sqrt(120 * 120 - d * d)}`} stroke={W} strokeWidth="1.2" opacity=".55" />
        ))}
        <path d="M150 150 q 30 -20 60 0 q 10 30 -20 50 q -30 10 -40 -50z M220 230 q 30 -10 40 20 q -10 40 -40 30z" fill={P} fillOpacity=".55" stroke={P} />
        <path d="M200 70 A 150 150 0 0 1 200 350" stroke={G} strokeWidth="4" />
        <path d="M200 350 v40 M150 410 h100 M170 390 h60" stroke={G} strokeWidth="5" />
        <circle cx="200" cy="62" r="8" stroke={G} strokeWidth="3" />
      </Frame>
    );
  if (kind === "pna")
    return (
      <Frame id="pna" hue="#0d3b5c">
        <path d="M110 110 q 30 -40 90 -40 q 60 0 90 40" stroke={W} strokeWidth="3" />
        <circle cx="128" cy="122" r="22" stroke={W} strokeWidth="3" />
        <circle cx="272" cy="122" r="22" stroke={W} strokeWidth="3" />
        <path d="M128 122 m-10 0 a10 10 0 1 0 10 -10" stroke={W} strokeWidth="2" />
        <path d="M272 122 m10 0 a10 10 0 1 1 -10 -10" stroke={W} strokeWidth="2" />
        <path d="M100 150 h200 M115 165 h170" stroke={W} strokeWidth="3" />
        <path d="M140 165 v280 M260 165 v280" stroke={W} strokeWidth="3" />
        {[160, 180, 200, 220, 240].map((x) => (
          <path key={x} d={`M${x} 175 v260`} stroke={W} strokeWidth="1.5" opacity=".6" />
        ))}
        <path d="M110 445 h180 M95 465 h210" stroke={W} strokeWidth="4" />
        <path d="M290 160 C 340 220 300 320 340 460" stroke={P} strokeWidth="14" opacity=".55" />
        <path d="M300 160 C 360 230 320 330 370 470" stroke={P} strokeWidth="6" opacity=".35" />
        <path d="M200 40 l8 16 l18 2 l-13 12 l3 18 l-16 -9 l-16 9 l3 -18 l-13 -12 l18 -2z" fill={G} />
        <Laurel x={80} y={470} />
      </Frame>
    );
  if (kind === "unhrc")
    return (
      <Frame id="unhrc" hue="#1a3d80">
        <path d="M200 70 v330 M130 420 h140 M160 400 h80" stroke={G} strokeWidth="5" />
        <path d="M90 130 h220" stroke={G} strokeWidth="5" />
        <circle cx="200" cy="62" r="10" stroke={G} strokeWidth="4" />
        <path d="M110 130 l-40 110 M110 130 l40 110 M290 130 l-40 110 M290 130 l40 110" stroke={W} strokeWidth="2" />
        <path d="M60 240 q 50 50 100 0z M240 240 q 50 50 100 0z" stroke={W} strokeWidth="3" fill={W} fillOpacity=".12" />
        <path d="M150 320 q 30 -30 60 -10 q 30 -40 70 -30 q -20 10 -30 30 q 30 0 40 20 q -40 10 -70 0 q -30 20 -70 -10z" fill={P} fillOpacity=".45" stroke={P} strokeWidth="2" />
        <path d="M30 40 L370 470" stroke={P} strokeWidth="1.5" opacity=".6" />
      </Frame>
    );
  return (
    <Frame id="special" hue="#1a3d80">
      <path d="M200 60 l40 120 h-30 l20 160 l-80 -190 h40z" fill={G} fillOpacity=".25" stroke={G} strokeWidth="4" />
    </Frame>
  );
}
