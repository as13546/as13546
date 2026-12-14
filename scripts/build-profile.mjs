import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");
const SANS = "'Segoe UI','Microsoft YaHei','PingFang SC','Noto Sans SC','Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace";
const HERO_OBJECT = fs
  .readFileSync(path.join(OUT, "hero-object.png"))
  .toString("base64");
const HERO_FRAME_DIR = path.join(OUT, "..", "..", "hero-render", "turntable24");
const HERO_FRAMES = fs.existsSync(HERO_FRAME_DIR)
  ? fs
      .readdirSync(HERO_FRAME_DIR)
      .filter((file) => file.endsWith(".webp"))
      .sort()
      .map((file) =>
        fs.readFileSync(path.join(HERO_FRAME_DIR, file)).toString("base64"),
      )
  : [];

const themes = {
  dark: {
    mode: "dark",
    bg: "#050607",
    bg2: "#0A0C10",
    panel: "#0B0D11",
    panel2: "#15181E",
    ink: "#F3EFE6",
    soft: "#C8C3B8",
    muted: "#79828C",
    line: "#1B2027",
    line2: "#333A43",
    copper: "#E79A63",
    copperDeep: "#7C3F24",
    cold: "#9BC3F0",
    coldDeep: "#3E5E7D",
    signal: "#C8F06A",
    planet0: "#252C33",
    planet1: "#0D1116",
    planet2: "#05070A",
    star: "#DCE6EF",
    paper: "#E9E2D3",
    paperInk: "#171A1E",
    paperLine: "#BDB3A2",
    grain: "#FFFFFF",
    grainOpacity: "0.035",
  },
  light: {
    mode: "light",
    bg: "#F1ECE2",
    bg2: "#E7E0D3",
    panel: "#FBF8F0",
    panel2: "#DDD5C7",
    ink: "#101216",
    soft: "#424850",
    muted: "#6B727C",
    line: "#D4CCBE",
    line2: "#B8AE9E",
    copper: "#B25B2E",
    copperDeep: "#7F3B1E",
    cold: "#3E6385",
    coldDeep: "#88A9C2",
    signal: "#5E7A2A",
    planet0: "#2A3037",
    planet1: "#11151A",
    planet2: "#07090C",
    star: "#4A5663",
    paper: "#FFFDF7",
    paperInk: "#171A1E",
    paperLine: "#C9BFAE",
    grain: "#000000",
    grainOpacity: "0.03",
  },
};

const escapeXml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const polar = (cx, cy, r, angleDeg) => {
  const angle = (angleDeg * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  };
};

const arcPath = (cx, cy, r, start, end) => {
  const p1 = polar(cx, cy, r, start);
  const p2 = polar(cx, cy, r, end);
  const large = Math.abs(end - start) > 180 ? 1 : 0;
  const sweep = end > start ? 1 : 0;
  return `M${p1.x.toFixed(2)} ${p1.y.toFixed(2)}A${r} ${r} 0 ${large} ${sweep} ${p2.x.toFixed(2)} ${p2.y.toFixed(2)}`;
};

const defs = (theme, width, height, prefix) => `
  <defs>
    <linearGradient id="${prefix}bg" x1="0" y1="0" x2="${width}" y2="${height}" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.bg}"/>
      <stop offset="0.62" stop-color="${theme.bg2}"/>
      <stop offset="1" stop-color="${theme.bg}"/>
    </linearGradient>
    <linearGradient id="${prefix}panel" x1="0" y1="0" x2="${width}" y2="${height}" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.panel}"/>
      <stop offset="1" stop-color="${theme.bg2}"/>
    </linearGradient>
    <linearGradient id="${prefix}title" x1="60" y1="150" x2="600" y2="360" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.ink}"/>
      <stop offset="1" stop-color="${theme.soft}"/>
    </linearGradient>
    <linearGradient id="${prefix}rim" x1="700" y1="460" x2="1120" y2="-40" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.copper}"/>
      <stop offset="0.52" stop-color="${theme.copper}"/>
      <stop offset="1" stop-color="${theme.cold}"/>
    </linearGradient>
    <linearGradient id="${prefix}rimHighlight" x1="760" y1="440" x2="1040" y2="40" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.copper}" stop-opacity="0"/>
      <stop offset="0.45" stop-color="${theme.copper}" stop-opacity="0.95"/>
      <stop offset="1" stop-color="${theme.cold}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="${prefix}ring" x1="560" y1="220" x2="1400" y2="220" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.copper}" stop-opacity="0"/>
      <stop offset="0.24" stop-color="${theme.copper}" stop-opacity="0.9"/>
      <stop offset="0.7" stop-color="${theme.cold}" stop-opacity="0.75"/>
      <stop offset="1" stop-color="${theme.cold}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="${prefix}planet" cx="34%" cy="26%" r="80%">
      <stop stop-color="${theme.planet0}"/>
      <stop offset="0.46" stop-color="${theme.planet1}"/>
      <stop offset="1" stop-color="${theme.planet2}"/>
    </radialGradient>
    <radialGradient id="${prefix}surface" cx="28%" cy="20%" r="66%">
      <stop stop-color="${theme.cold}" stop-opacity="0.16"/>
      <stop offset="0.54" stop-color="${theme.cold}" stop-opacity="0.035"/>
      <stop offset="1" stop-color="${theme.cold}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="${prefix}halo" cx="50%" cy="50%" r="50%">
      <stop stop-color="${theme.copper}" stop-opacity="0.18"/>
      <stop offset="0.56" stop-color="${theme.copperDeep}" stop-opacity="0.06"/>
      <stop offset="1" stop-color="${theme.bg}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${prefix}beam" x1="0" y1="260" x2="0" y2="30" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.copper}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${theme.copper}" stop-opacity="0.32"/>
      <stop offset="1" stop-color="${theme.cold}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="${prefix}grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M48 0H0V48" fill="none" stroke="${theme.line}" stroke-width="0.7" opacity="0.5"/>
    </pattern>
    <filter id="${prefix}blur8" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="8"/>
    </filter>
    <filter id="${prefix}blur18" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="18"/>
    </filter>
    <filter id="${prefix}shadow" x="-30%" y="-30%" width="160%" height="180%">
      <feDropShadow dx="0" dy="14" stdDeviation="16" flood-color="#000000" flood-opacity="0.28"/>
    </filter>
    <filter id="${prefix}grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.86" numOctaves="3" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
    <clipPath id="${prefix}frame">
      <rect width="${width}" height="${height}" rx="28"/>
    </clipPath>
    <clipPath id="${prefix}planet">
      <circle cx="980" cy="170" r="330"/>
    </clipPath>
    <clipPath id="${prefix}frontRing">
      <rect x="500" y="220" width="960" height="220"/>
    </clipPath>
    <style>
      @media (prefers-reduced-motion: reduce) {
        .motion { display: none; }
      }
    </style>
  </defs>`;

const stars = (theme) => {
  const points = [
    [704, 84, 1.2, 0.2, "11s", "0s"],
    [1118, 86, 1.5, 0.16, "14s", "-4s"],
    [756, 366, 0.9, 0.16, "9s", "-2s"],
    [884, 50, 0.8, 0.12, "13s", "-7s"],
    [1146, 330, 1.1, 0.14, "16s", "-5s"],
    [650, 250, 0.8, 0.1, "12s", "-9s"],
    [1058, 442, 0.9, 0.12, "15s", "-3s"],
  ];
  return points
    .map(
      ([x, y, radius, opacity, duration, begin]) => `<circle cx="${x}" cy="${y}" r="${radius}" fill="${theme.star}" opacity="${opacity}">
        <animate attributeName="opacity" values="${opacity};${Math.min(opacity * 2.8, 0.48)};${opacity}" dur="${duration}" begin="${begin}" repeatCount="indefinite"/>
      </circle>`,
    )
    .join("\n");
};

const legacyHero = (theme) => {
  const width = 1200;
  const height = 520;
  const cx = 980;
  const cy = 170;
  const r = 330;

  const bands = [
    [930, 44, 300, 92, 0.055],
    [950, 116, 330, 106, 0.04],
    [900, 198, 280, 74, 0.035],
    [1010, 274, 260, 68, 0.03],
  ]
    .map(
      ([bandCx, bandCy, bandRx, bandRy, opacity]) =>
        `<ellipse cx="${bandCx}" cy="${bandCy}" rx="${bandRx}" ry="${bandRy}" stroke="${theme.cold}" stroke-width="18" opacity="${opacity}" filter="url(#heroblur8)"/>`,
    )
    .join("\n");

  const contours = [
    "M700 200C820 170 1000 160 1140 190",
    "M720 260C850 230 1010 220 1150 250",
    "M760 320C880 290 1010 280 1140 310",
    "M800 380C900 350 1000 345 1100 370",
  ]
    .map(
      (d) =>
        `<path d="${d}" stroke="${theme.cold}" stroke-width="0.9" opacity="0.08"/>`,
    )
    .join("\n");

  const constellationPoints = [
    [858, 244],
    [918, 212],
    [978, 248],
    [1032, 292],
    [958, 318],
    [898, 300],
  ];
  const constellationLinks = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 5],
    [5, 0],
    [2, 4],
  ];
  const constellation = `${constellationLinks
    .map(([from, to]) => {
      const a = constellationPoints[from];
      const b = constellationPoints[to];
      return `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${theme.copper}" stroke-width="0.7" opacity="0.2"/>`;
    })
    .join("\n")}
    ${constellationPoints
      .map(
        ([x, y], index) =>
          `<circle cx="${x}" cy="${y}" r="${index === 2 ? 3.2 : 2.2}" fill="${theme.copper}" opacity="${index === 2 ? 0.65 : 0.34}"/>`,
      )
      .join("\n")}`;

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title description">
  <title id="title">Event Horizon — coding agent execution layer</title>
  <desc id="description">A dark planet with a copper and cold-blue rim, a glass orbital ring, and a slowly moving specular highlight. Large type reads EVENT HORIZON.</desc>
  ${defs(theme, width, height, "hero")}
  <g clip-path="url(#heroframe)">
    <rect width="${width}" height="${height}" fill="url(#herobg)"/>
    <rect width="${width}" height="${height}" fill="url(#herogrid)" opacity="0.28"/>
    <ellipse cx="980" cy="230" rx="500" ry="330" fill="url(#herohalo)" class="motion">
      <animate attributeName="opacity" values="0.62;0.9;0.62" dur="16s" repeatCount="indefinite"/>
    </ellipse>
    ${stars(theme)}
    <g transform="rotate(-18 980 220)">
      <ellipse cx="980" cy="220" rx="430" ry="105" stroke="url(#heroring)" stroke-width="1.2" opacity="0.3"/>
      <ellipse cx="980" cy="220" rx="468" ry="118" stroke="${theme.line2}" stroke-width="0.7" opacity="0.18" stroke-dasharray="2 12"/>
    </g>
    <circle cx="980" cy="170" r="330" fill="url(#heroplanet)"/>
    <g clip-path="url(#heroplanet)">
      <circle cx="980" cy="170" r="330" fill="url(#herosurface)"/>
      ${bands}
      <circle cx="1050" cy="130" r="330" fill="${theme.planet2}" opacity="0.34"/>
      <ellipse cx="842" cy="112" rx="170" ry="86" fill="${theme.cold}" opacity="0.04" filter="url(#heroblur18)"/>
      ${contours}
      ${constellation}
    </g>
    <circle cx="980" cy="170" r="330" stroke="url(#herorim)" stroke-width="2.4" opacity="0.92"/>
    <circle cx="980" cy="170" r="330" stroke="url(#herorim)" stroke-width="11" opacity="0.14" filter="url(#heroblur8)"/>
    <g class="motion">
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0 ${cx} ${cy}" to="360 ${cx} ${cy}" dur="90s" repeatCount="indefinite"/>
        <path d="${arcPath(cx, cy, r, -72, 52)}" stroke="url(#herorimHighlight)" stroke-width="5" opacity="0.72" filter="url(#heroblur8)"/>
        <path d="${arcPath(cx, cy, r, -72, 52)}" stroke="url(#herorimHighlight)" stroke-width="1.7" opacity="0.95"/>
      </g>
      <g>
        <animateTransform attributeName="transform" type="rotate" from="360 ${cx} ${cy}" to="0 ${cx} ${cy}" dur="132s" repeatCount="indefinite"/>
        <path d="${arcPath(cx, cy, r, 118, 218)}" stroke="${theme.cold}" stroke-width="4" opacity="0.18" filter="url(#heroblur8)"/>
        <path d="${arcPath(cx, cy, r, 118, 218)}" stroke="${theme.cold}" stroke-width="1.2" opacity="0.38"/>
      </g>
    </g>
    <g transform="rotate(-18 980 220)">
      <g clip-path="url(#herofrontRing)">
        <ellipse cx="980" cy="220" rx="430" ry="105" stroke="url(#heroring)" stroke-width="1.9" opacity="0.9"/>
        <ellipse cx="980" cy="220" rx="430" ry="105" stroke="url(#heroring)" stroke-width="8" opacity="0.2" filter="url(#heroblur8)"/>
      </g>
    </g>
    <circle cx="1098" cy="306" r="4.2" fill="${theme.copper}"/>
    <circle cx="1098" cy="306" r="14" fill="${theme.copper}" opacity="0.16" filter="url(#heroblur8)"/>
    <path d="M64 392H1136" stroke="${theme.line2}" stroke-width="0.8" opacity="0.5"/>
    <rect x="64" y="44" width="8" height="8" fill="${theme.copper}"/>
    <text x="84" y="58" fill="${theme.copper}" font-family="${MONO}" font-size="11" letter-spacing="2.2">EXECUTION LAYER / AGENT SYSTEMS</text>
    <text x="1136" y="58" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.5">RUNTIME / OBSERVABILITY / CONTEXT / HARNESS</text>
    <text x="60" y="246" fill="url(#herotitle)" font-family="${SANS}" font-size="112" font-weight="700" letter-spacing="-5">EVENT</text>
    <text x="60" y="354" fill="url(#herotitle)" font-family="${SANS}" font-size="112" font-weight="700" letter-spacing="-5">HORIZON</text>
    <path d="M64 384H196" stroke="${theme.copper}" stroke-width="1.3"/>
    <text x="64" y="418" fill="${theme.soft}" font-family="${SANS}" font-size="16" letter-spacing="0.4">把一次运行变成可解释、可回放的事件流</text>
    <text x="64" y="482" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.5">GUANGZHOU / CN</text>
    <text x="236" y="482" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.5">23.1291°N 113.2644°E</text>
    <text x="1136" y="482" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.5">LOCAL-FIRST / LONG-RUNNING</text>
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="28" stroke="${theme.line}" stroke-width="1"/>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="28" fill="${theme.grain}" filter="url(#herograin)" opacity="${theme.grainOpacity}"/>
</svg>`;
};

const hero = (theme) => {
  const width = 1200;
  const height = 640;
  const ease = "0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1";
  const glowMin = theme.mode === "dark" ? 0.52 : 0.36;
  const glowMax = theme.mode === "dark" ? 0.82 : 0.6;
  const particles = [
    [690, 124, 1.5, theme.cold, 0.28, 37, "-4s", 4, -6],
    [748, 82, 1.1, theme.copper, 0.32, 43, "-13s", -3, 5],
    [1052, 74, 1.3, theme.cold, 0.3, 41, "-21s", 5, 4],
    [1150, 152, 1.0, theme.copper, 0.3, 47, "-7s", -4, -5],
    [1174, 330, 1.6, theme.cold, 0.24, 53, "-29s", -5, 3],
    [1096, 468, 1.1, theme.copper, 0.32, 39, "-11s", 3, -4],
    [892, 512, 1.3, theme.cold, 0.26, 45, "-17s", -4, -3],
    [760, 430, 0.9, theme.copper, 0.3, 35, "-23s", 4, 4],
    [648, 292, 1.1, theme.cold, 0.22, 49, "-9s", 3, -5],
  ];

  const particleMarks = particles
    .map(
      ([x, y, radius, color, opacity, duration, begin, dx, dy]) => `<g>
        <circle cx="${x}" cy="${y}" r="${radius}" fill="${color}" opacity="${opacity}">
          <animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${dy};0 0;${-dx} ${-dy};0 0" keyTimes="0;0.31;0.54;0.79;1" dur="${duration}s" begin="${begin}" calcMode="spline" keySplines="${ease}" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="${opacity};${Math.min(opacity * 1.8, 0.62)};${opacity * 0.7};${opacity * 1.35};${opacity}" keyTimes="0;0.31;0.54;0.79;1" dur="${duration}s" begin="${begin}" calcMode="spline" keySplines="${ease}" repeatCount="indefinite"/>
        </circle>
      </g>`,
    )
    .join("\n");

  const stars = [
    [704, 186, 0.7, 0.18],
    [806, 116, 0.6, 0.14],
    [862, 236, 0.5, 0.12],
    [968, 92, 0.7, 0.16],
    [1084, 206, 0.6, 0.14],
    [1142, 284, 0.5, 0.12],
    [1042, 402, 0.6, 0.13],
    [956, 476, 0.5, 0.1],
    [820, 358, 0.5, 0.1],
    [744, 246, 0.6, 0.12],
    [630, 196, 0.5, 0.1],
    [1118, 110, 0.5, 0.1],
  ]
    .map(
      ([x, y, radius, opacity]) =>
        `<circle cx="${x}" cy="${y}" r="${radius}" fill="${theme.star}" opacity="${opacity}"/>`,
    )
    .join("\n");

  const crossMarks = [
    [812, 154],
    [1118, 238],
    [978, 500],
  ]
    .map(
      ([x, y]) => `<g stroke="${theme.muted}" stroke-width="0.8" opacity="0.3">
        <path d="M${x - 5} ${y}H${x + 5}M${x} ${y - 5}V${y + 5}"/>
      </g>`,
    )
    .join("\n");

  const cycle = 60;
  const fade = 1.2;
  const count = HERO_FRAMES.length;
  const slot = cycle / Math.max(count, 1);
  const frameImages = HERO_FRAMES.map((data, index) => {
    const start = index * slot;
    const end = start + slot;
    let keyTimes;
    let values;
    if (index === 0) {
      keyTimes = [
        0,
        fade / 2 / cycle,
        (end - fade / 2) / cycle,
        (end + fade / 2) / cycle,
        1,
      ];
      values = ["0.5", "1", "1", "0", "0"];
    } else if (index === count - 1) {
      keyTimes = [
        0,
        fade / 2 / cycle,
        (start - fade / 2) / cycle,
        (start + fade / 2) / cycle,
        1,
      ];
      values = ["0.5", "0", "0", "1", "1"];
    } else {
      keyTimes = [
        0,
        (start - fade / 2) / cycle,
        (start + fade / 2) / cycle,
        (end - fade / 2) / cycle,
        (end + fade / 2) / cycle,
        1,
      ];
      values = ["0", "0", "1", "1", "0", "0"];
    }
    return `<image x="560" y="10" width="680" height="680" href="data:image/webp;base64,${data}" opacity="0">
      <animate attributeName="opacity" values="${values.join(";")}" keyTimes="${keyTimes.map((value) => value.toFixed(5)).join(";")}" dur="${cycle}s" repeatCount="indefinite"/>
    </image>`;
  }).join("\n");

  const staticImage = HERO_FRAMES.length
    ? `<image x="560" y="10" width="680" height="680" href="data:image/webp;base64,${HERO_FRAMES[0]}" class="turntable-static"/>`
    : `<image x="500" y="-40" width="900" height="643" href="data:image/png;base64,${HERO_OBJECT}" class="turntable-static"/>`;

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title description">
  <title id="title">Event Horizon — coding agent execution layer</title>
  <desc id="description">A black glass torus knot turning slowly under copper and ice-blue rim light, with orbital signal paths and large type reading EVENT HORIZON.</desc>
  ${defs(theme, width, height, "hero")}
  <defs>
    <radialGradient id="heronabula" cx="50%" cy="50%" r="50%">
      <stop stop-color="${theme.copper}" stop-opacity="${theme.mode === "dark" ? "0.06" : "0.09"}"/>
      <stop offset="0.48" stop-color="${theme.copperDeep}" stop-opacity="${theme.mode === "dark" ? "0.03" : "0.05"}"/>
      <stop offset="1" stop-color="${theme.bg}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="herocoolglow" cx="50%" cy="50%" r="50%">
      <stop stop-color="${theme.cold}" stop-opacity="${theme.mode === "dark" ? "0.05" : "0.08"}"/>
      <stop offset="1" stop-color="${theme.cold}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="heroobjectglow" cx="50%" cy="50%" r="50%">
      <stop stop-color="${theme.copper}" stop-opacity="${theme.mode === "dark" ? "0.16" : "0.2"}"/>
      <stop offset="0.56" stop-color="${theme.cold}" stop-opacity="${theme.mode === "dark" ? "0.05" : "0.08"}"/>
      <stop offset="1" stop-color="${theme.bg}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="heroorbit" x1="500" y1="300" x2="1380" y2="300" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.copper}" stop-opacity="0"/>
      <stop offset="0.2" stop-color="${theme.copper}" stop-opacity="0.8"/>
      <stop offset="0.72" stop-color="${theme.cold}" stop-opacity="0.72"/>
      <stop offset="1" stop-color="${theme.cold}" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="heroleftfade" x1="0" y1="0" x2="760" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.bg}" stop-opacity="0.97"/>
      <stop offset="0.46" stop-color="${theme.bg}" stop-opacity="0.66"/>
      <stop offset="1" stop-color="${theme.bg}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="herovignette" cx="50%" cy="44%" r="76%">
      <stop stop-color="${theme.bg}" stop-opacity="0"/>
      <stop offset="0.66" stop-color="${theme.bg}" stop-opacity="0.08"/>
      <stop offset="1" stop-color="${theme.bg}" stop-opacity="0.58"/>
    </radialGradient>
    <linearGradient id="herohorizon" x1="64" y1="0" x2="1136" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.copper}" stop-opacity="0.6"/>
      <stop offset="0.38" stop-color="${theme.line2}" stop-opacity="0.55"/>
      <stop offset="0.74" stop-color="${theme.cold}" stop-opacity="0.42"/>
      <stop offset="1" stop-color="${theme.cold}" stop-opacity="0"/>
    </linearGradient>
    <style>
      .turntable-static { display: none; }
      @media (prefers-reduced-motion: reduce) {
        .motion, .turntable-frames { display: none; }
        .turntable-static { display: inline; }
      }
    </style>
  </defs>
  <g clip-path="url(#heroframe)">
    <rect width="${width}" height="${height}" fill="url(#herobg)"/>
    <rect width="${width}" height="${height}" fill="url(#herogrid)" opacity="${theme.mode === "dark" ? "0.16" : "0.22"}"/>
    <ellipse cx="1010" cy="220" rx="540" ry="430" fill="url(#heronabula)"/>
    <ellipse cx="1110" cy="330" rx="330" ry="280" fill="url(#herocoolglow)" opacity="0.7"/>
    <rect x="870" y="0" width="150" height="${height}" fill="url(#herobeam)" opacity="${theme.mode === "dark" ? "0.1" : "0.04"}"/>
    ${stars}
    <ellipse cx="940" cy="316" rx="430" ry="350" fill="url(#heroobjectglow)" class="motion">
      <animate attributeName="opacity" values="${glowMin};${glowMax};${glowMin + 0.05};${glowMax - 0.05};${glowMin}" keyTimes="0;0.27;0.51;0.76;1" dur="19s" calcMode="spline" keySplines="${ease}" repeatCount="indefinite"/>
    </ellipse>
    <ellipse cx="1040" cy="250" rx="300" ry="260" fill="url(#herocoolglow)" class="motion">
      <animate attributeName="opacity" values="0.55;0.86;0.64;0.8;0.55" keyTimes="0;0.31;0.57;0.82;1" dur="29s" calcMode="spline" keySplines="${ease}" repeatCount="indefinite"/>
    </ellipse>
    <g class="motion">
      <g transform="rotate(-16 930 320)">
        <ellipse cx="930" cy="320" rx="420" ry="112" stroke="url(#heroorbit)" stroke-width="1.05" opacity="0.36"/>
        <ellipse cx="930" cy="320" rx="466" ry="132" stroke="${theme.line2}" stroke-width="0.65" opacity="0.18" stroke-dasharray="2 13"/>
        <circle r="2.1" fill="${theme.copper}">
          <animateMotion path="M930 208A420 112 0 1 1 929.9 432A420 112 0 1 1 930 208" dur="47s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0;0.85;0.85;0" keyTimes="0;0.1;0.88;1" dur="47s" repeatCount="indefinite"/>
        </circle>
        <circle r="1.5" fill="${theme.cold}">
          <animateMotion path="M930 188A466 132 0 1 0 929.9 452A466 132 0 1 0 930 188" dur="59s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0;0.62;0.62;0" keyTimes="0;0.12;0.86;1" dur="59s" repeatCount="indefinite"/>
        </circle>
      </g>
    </g>
    <g class="motion">
      <ellipse cx="930" cy="320" rx="286" ry="286" stroke="${theme.copper}" stroke-width="0.7" opacity="0">
        <animate attributeName="rx" values="270;430;430" keyTimes="0;0.82;1" dur="27s" repeatCount="indefinite"/>
        <animate attributeName="ry" values="270;430;430" keyTimes="0;0.82;1" dur="27s" repeatCount="indefinite"/>
        <animate attributeName="opacity" values="0;0.14;0" keyTimes="0;0.42;0.88" dur="27s" repeatCount="indefinite"/>
      </ellipse>
    </g>
    <g class="motion">
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;-4 -3;0 0;3 2;0 0" keyTimes="0;0.29;0.53;0.78;1" dur="43s" calcMode="spline" keySplines="${ease}" repeatCount="indefinite"/>
        <g class="turntable-frames">${frameImages}</g>
        ${staticImage}
      </g>
    </g>
    <g class="motion">${particleMarks}</g>
    ${crossMarks}
    <rect width="760" height="${height}" fill="url(#heroleftfade)"/>
    <rect width="${width}" height="${height}" fill="url(#herovignette)"/>
    <rect x="64" y="46" width="8" height="8" fill="${theme.copper}"/>
    <text x="84" y="60" fill="${theme.copper}" font-family="${MONO}" font-size="11" letter-spacing="2.2">EXECUTION LAYER / AGENT SYSTEMS</text>
    <text x="84" y="84" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="1.4">SIGNAL / 01 · 2026 Q4</text>
    <rect x="680" y="40" width="456" height="30" rx="15" fill="${theme.bg}" opacity="${theme.mode === "dark" ? "0.62" : "0.72"}" stroke="${theme.line}" stroke-width="0.6"/>
    <text x="1136" y="59" text-anchor="end" fill="${theme.soft}" font-family="${MONO}" font-size="10.5" letter-spacing="1.5">RUNTIME / OBSERVABILITY / CONTEXT / HARNESS</text>
    <text x="60" y="272" fill="url(#herotitle)" font-family="${SANS}" font-size="124" font-weight="700" letter-spacing="-5.8">EVENT</text>
    <text x="60" y="392" fill="url(#herotitle)" font-family="${SANS}" font-size="124" font-weight="700" letter-spacing="-5.8">HORIZON</text>
    <path d="M64 424H196" stroke="${theme.copper}" stroke-width="1.3"/>
    <text x="64" y="460" fill="${theme.soft}" font-family="${SANS}" font-size="18" letter-spacing="0.3">构建编码智能体的执行层</text>
    <text x="64" y="488" fill="${theme.muted}" font-family="${SANS}" font-size="14" letter-spacing="0.2">把请求、上下文、工具调用、权限、会话状态与执行成本</text>
    <text x="64" y="510" fill="${theme.muted}" font-family="${SANS}" font-size="14" letter-spacing="0.2">放进同一条可追踪、可回放的事件流</text>
    <path d="M64 552H1136" stroke="url(#herohorizon)" stroke-width="0.9"/>
    <path d="M64 548V556M214 548V556M364 548V556M514 548V556M664 548V556M814 548V556M964 548V556M1114 548V556" stroke="${theme.line2}" stroke-width="0.7" opacity="0.6"/>
    <text x="64" y="600" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.5">GUANGZHOU / CN</text>
    <text x="236" y="600" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.5">23.1291°N 113.2644°E</text>
    <text x="1136" y="600" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.5">LOCAL-FIRST / LONG-RUNNING</text>
    <text x="64" y="620" fill="${theme.muted}" font-family="${MONO}" font-size="8.5" letter-spacing="1.3">TRACE / REPLAY / EVAL</text>
    <text x="1136" y="620" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="8.5" letter-spacing="1.3">OBSERVE / CONSTRAIN / RECOVER</text>
  </g>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="28" stroke="${theme.line}" stroke-width="1"/>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="28" fill="${theme.grain}" filter="url(#herograin)" opacity="${theme.grainOpacity}"/>
</svg>`;
};

const legacyFlow = (theme) => {
  const width = 1200;
  const height = 260;
  const nodes = [
    { x: 100, label: "REQUEST", detail: "prompt / cwd", color: theme.copper },
    { x: 266, label: "RUNTIME", detail: "stream-json", color: theme.muted },
    { x: 433, label: "CONTEXT", detail: "budget", color: theme.muted },
    { x: 600, label: "MODEL / TOOLS", detail: "tool_use", color: theme.copper },
    { x: 766, label: "PERMISSION", detail: "scope", color: theme.muted },
    { x: 933, label: "TRACE", detail: "ops / replay", color: theme.cold },
    { x: 1100, label: "EVAL", detail: "score", color: theme.cold },
  ];
  const arrivals = [0.02, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72];
  const keyPoints = "0;0;0.166;0.166;0.333;0.333;0.5;0.5;0.666;0.666;0.833;0.833;1;1";
  const keyTimes = "0;0.02;0.12;0.14;0.24;0.26;0.36;0.38;0.48;0.5;0.6;0.62;0.72;1";
  const keySplines = Array.from({ length: 13 }, (_, index) =>
    index % 2 === 0 ? "0 0 1 1" : "0.4 0 0.2 1",
  ).join(";");

  const nodeMarks = nodes
    .map(
      (node, index) => `<g>
        <circle cx="${node.x}" cy="120" r="22" fill="${node.color}" opacity="0" filter="url(#flowblur8)">
          <animate attributeName="opacity" values="0;0;0.28;0;0" keyTimes="0;${Math.max(arrivals[index] - 0.01, 0)};${arrivals[index]};${Math.min(arrivals[index] + 0.05, 0.99)};1" dur="20s" repeatCount="indefinite"/>
        </circle>
        <circle cx="${node.x}" cy="120" r="14" fill="${theme.panel}" stroke="${theme.line2}" stroke-width="1"/>
        <circle cx="${node.x}" cy="120" r="4" fill="${node.color}"/>
        <path d="M${node.x} 134V151" stroke="${theme.line2}" stroke-width="0.8"/>
        <text x="${node.x}" y="170" text-anchor="middle" fill="${theme.ink}" font-family="${MONO}" font-size="14" letter-spacing="1.1">${escapeXml(node.label)}</text>
        <text x="${node.x}" y="189" text-anchor="middle" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="0.7">${escapeXml(node.detail)}</text>
      </g>`,
    )
    .join("\n");

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Seven-stage execution path from request to evaluation">
  ${defs(theme, width, height, "flow")}
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="24" fill="url(#flowpanel)" stroke="${theme.line}"/>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="24" fill="url(#flowgrid)" opacity="0.2"/>
  <text x="48" y="43" fill="${theme.copper}" font-family="${MONO}" font-size="11" letter-spacing="2">ONE RUN / EVENT PATH</text>
  <text x="1152" y="43" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="1.3">07 STAGES / ONE TRACE</text>
  <path d="M100 120H1100" stroke="${theme.line2}" stroke-width="1"/>
  <path d="M100 120H1100" stroke="url(#flowring)" stroke-width="1.2" opacity="0.5"/>
  ${nodeMarks}
  <g class="motion">
    <circle r="12" fill="${theme.copper}" opacity="0.12" filter="url(#flowblur8)"/>
    <circle r="3.4" fill="${theme.copper}"/>
    <animateMotion path="M100 120H1100" dur="20s" repeatCount="indefinite" keyPoints="${keyPoints}" keyTimes="${keyTimes}" calcMode="spline" keySplines="${keySplines}"/>
    <animate attributeName="opacity" values="0;0.95;0.95;0;0" keyTimes="0;0.03;0.72;0.78;1" dur="20s" repeatCount="indefinite"/>
  </g>
  <text x="48" y="232" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="1.2">REQUEST → RUNTIME → CONTEXT → MODEL / TOOLS → PERMISSION → TRACE → EVAL</text>
  <text x="1152" y="232" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="1.2">STATE / COST / FAILURE / REPLAY</text>
</svg>`;
};

const tracePanel = (theme, { x, y, width, height, rotate, fill, stroke, highlight }) => {
  const centerX = x + width / 2;
  const centerY = y + height / 2;
  const dots = [x + 34, x + width * 0.3, x + width * 0.56, x + width * 0.78, x + width - 34]
    .map(
      (dotX, index) =>
        `<circle cx="${dotX}" cy="${y + height / 2}" r="${index === 3 ? 3.2 : 2.2}" fill="${index === 3 ? theme.copper : theme.muted}" opacity="${index === 3 ? 0.95 : 0.55}"/>`,
    )
    .join("\n");
  return `<g transform="rotate(${rotate} ${centerX} ${centerY})">
    <rect x="${x}" y="${y}" width="${width}" height="${height}" rx="18" fill="${fill}" stroke="${stroke}" stroke-width="1"/>
    <line x1="${x + 26}" y1="${y + height / 2}" x2="${x + width - 26}" y2="${y + height / 2}" stroke="${theme.line2}" stroke-width="0.9"/>
    ${dots}
    <text x="${x + 18}" y="${y + 18}" fill="${theme.muted}" font-family="${MONO}" font-size="7.5" letter-spacing="1">TRACE / ${highlight}</text>
  </g>`;
};

const flow = (theme) => {
  const width = 1200;
  const height = 300;
  const stages = [
    { label: "REQUEST", detail: "prompt / cwd", color: theme.copper },
    { label: "RUNTIME", detail: "stream-json", color: theme.muted },
    { label: "CONTEXT", detail: "budget", color: theme.muted },
    { label: "MODEL / TOOLS", detail: "tool_use", color: theme.copper },
    { label: "PERMISSION", detail: "scope", color: theme.muted },
    { label: "TRACE", detail: "ops / replay", color: theme.cold },
    { label: "EVAL", detail: "score", color: theme.cold },
  ];
  const wave = [0, 16, 4, -12, 2, 14, 0];
  const points = stages.map((_, index) => ({
    x: 90 + index * 170,
    y: 158 + wave[index],
  }));

  const smoothPath = (nodes) => {
    let d = `M${nodes[0].x} ${nodes[0].y}`;
    for (let index = 0; index < nodes.length - 1; index += 1) {
      const p0 = nodes[index - 1] || nodes[index];
      const p1 = nodes[index];
      const p2 = nodes[index + 1];
      const p3 = nodes[index + 2] || p2;
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += `C${cp1x.toFixed(2)} ${cp1y.toFixed(2)} ${cp2x.toFixed(2)} ${cp2y.toFixed(2)} ${p2.x} ${p2.y}`;
    }
    return d;
  };

  const path = smoothPath(points);
  const nodes = points
    .map((point, index) => {
      const above = index % 2 === 0;
      const labelY = above ? point.y - 36 : point.y + 42;
      const detailY = above ? point.y - 20 : point.y + 58;
      const indexY = above ? point.y + 34 : point.y - 28;
      const begin = (index / (points.length - 1)) * 24;
      return `<g>
        <circle cx="${point.x}" cy="${point.y}" r="19" fill="${stages[index].color}" opacity="0">
          <animate attributeName="opacity" values="0;0.18;0.04;0" keyTimes="0;0.015;0.08;1" dur="24s" begin="${begin}s" repeatCount="indefinite"/>
        </circle>
        <circle cx="${point.x}" cy="${point.y}" r="10" fill="${theme.panel}" stroke="${theme.line2}" stroke-width="1"/>
        <circle cx="${point.x}" cy="${point.y}" r="3.3" fill="${stages[index].color}"/>
        <text x="${point.x}" y="${labelY}" text-anchor="middle" fill="${theme.ink}" font-family="${MONO}" font-size="12.5" letter-spacing="1.1">${escapeXml(stages[index].label)}</text>
        <text x="${point.x}" y="${detailY}" text-anchor="middle" fill="${theme.muted}" font-family="${MONO}" font-size="10" letter-spacing="0.6">${escapeXml(stages[index].detail)}</text>
        <text x="${point.x}" y="${indexY}" text-anchor="middle" fill="${theme.muted}" font-family="${MONO}" font-size="8.5" letter-spacing="1">0${index + 1}</text>
      </g>`;
    })
    .join("\n");

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Seven-stage execution path from request to evaluation">
  ${defs(theme, width, height, "flow")}
  <defs>
    <linearGradient id="flowtrail" x1="0" y1="0" x2="1200" y2="0" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${theme.copper}" stop-opacity="0.05"/>
      <stop offset="0.2" stop-color="${theme.copper}" stop-opacity="0.7"/>
      <stop offset="0.55" stop-color="${theme.copper}" stop-opacity="0.32"/>
      <stop offset="0.82" stop-color="${theme.cold}" stop-opacity="0.5"/>
      <stop offset="1" stop-color="${theme.cold}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="24" fill="url(#flowpanel)" stroke="${theme.line}"/>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="24" fill="url(#flowgrid)" opacity="0.2"/>
  <ellipse cx="600" cy="158" rx="520" ry="86" fill="${theme.copper}" opacity="0.035">
    <animate attributeName="opacity" values="0.03;0.055;0.038;0.05;0.03" keyTimes="0;0.28;0.53;0.79;1" dur="21s" repeatCount="indefinite"/>
  </ellipse>
  <text x="48" y="43" fill="${theme.copper}" font-family="${MONO}" font-size="11" letter-spacing="2">ONE RUN / EVENT PATH</text>
  <text x="1152" y="43" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="1.3">07 STAGES / ONE TRACE</text>
  <path d="${path}" stroke="${theme.line2}" stroke-width="1" opacity="0.35"/>
  <path d="${path}" stroke="${theme.line2}" stroke-width="0.8" stroke-dasharray="1 9" opacity="0.22"/>
  <path d="${path}" stroke="url(#flowtrail)" stroke-width="1.7" opacity="0.92"/>
  ${nodes}
  <g>
    <circle r="14" fill="${theme.copper}" opacity="0.16" filter="url(#flowblur8)">
      <animateMotion path="${path}" dur="24s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.1667;0.3333;0.5;0.6667;0.8333;1" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1"/>
      <animate attributeName="opacity" values="0;0.2;0.2;0" keyTimes="0;0.03;0.92;1" dur="24s" repeatCount="indefinite"/>
    </circle>
    <circle r="3.2" fill="${theme.copper}">
      <animateMotion path="${path}" dur="24s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.1667;0.3333;0.5;0.6667;0.8333;1" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1"/>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.03;0.92;1" dur="24s" repeatCount="indefinite"/>
    </circle>
  </g>
  <path d="M48 248H1152" stroke="${theme.line2}" stroke-width="0.8" opacity="0.35"/>
  <text x="48" y="272" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="1.2">REQUEST → RUNTIME → CONTEXT → MODEL / TOOLS → PERMISSION → TRACE → EVAL</text>
  <text x="1152" y="272" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="1.2">STATE / COST / FAILURE / REPLAY</text>
</svg>`;
};

const workbench = (theme) => {
  const width = 1200;
  const height = 300;
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Agent Workbench project">
  ${defs(theme, width, height, "work")}
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="28" fill="url(#workpanel)" stroke="${theme.line}"/>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="28" fill="url(#workgrid)" opacity="0.2"/>
  <ellipse cx="930" cy="160" rx="240" ry="110" fill="${theme.copper}" opacity="0.08" filter="url(#workblur18)">
    <animate attributeName="opacity" values="0.06;0.09;0.07;0.085;0.06" keyTimes="0;0.29;0.55;0.81;1" dur="25s" repeatCount="indefinite"/>
  </ellipse>
  <rect x="930" y="38" width="1" height="224" fill="url(#workbeam)" opacity="0.55"/>
  <text x="56" y="54" fill="${theme.copper}" font-family="${MONO}" font-size="10.5" letter-spacing="2">01 / SELECTED SYSTEM</text>
  <text x="56" y="116" fill="${theme.ink}" font-family="${SANS}" font-size="52" font-weight="700" letter-spacing="-1.8">AGENT WORKBENCH</text>
  <text x="56" y="148" fill="${theme.soft}" font-family="${SANS}" font-size="14">把三种运行数据源归约为同一条可回放事件轨迹</text>
  <text x="56" y="204" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.1">TYPESCRIPT / BUN / WEBSOCKET / STREAM-JSON</text>
  <circle cx="60" cy="238" r="3" fill="${theme.copper}"/>
  <text x="72" y="242" fill="${theme.soft}" font-family="${MONO}" font-size="10" letter-spacing="1">84 TESTS</text>
  <circle cx="160" cy="238" r="3" fill="${theme.cold}"/>
  <text x="172" y="242" fill="${theme.soft}" font-family="${MONO}" font-size="10" letter-spacing="1">REPLAY</text>
  <circle cx="246" cy="238" r="3" fill="${theme.copper}"/>
  <text x="258" y="242" fill="${theme.soft}" font-family="${MONO}" font-size="10" letter-spacing="1">AUTH / 403</text>
  <text x="56" y="276" fill="${theme.copper}" font-family="${MONO}" font-size="10" letter-spacing="1.2">OPEN REPOSITORY ↗</text>
  <text x="1136" y="58" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1.2">LIVE / TRACE / COST</text>
  <g class="motion">
    <animateTransform attributeName="transform" type="rotate" values="-0.25 920 160;0.15 920 160;-0.15 920 160;0 920 160" keyTimes="0;0.31;0.66;1" dur="38s" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1" repeatCount="indefinite"/>
    ${tracePanel(theme, { x: 760, y: 168, width: 360, height: 58, rotate: -6, fill: theme.panel2, stroke: theme.line2, highlight: "03" })}
    ${tracePanel(theme, { x: 740, y: 124, width: 380, height: 60, rotate: -6, fill: theme.panel, stroke: theme.line2, highlight: "02" })}
    ${tracePanel(theme, { x: 720, y: 80, width: 400, height: 62, rotate: -6, fill: theme.panel, stroke: theme.copper, highlight: "01" })}
  </g>
  <g transform="rotate(-6 920 111)">
    <g class="motion">
      <circle r="5" fill="${theme.copper}" opacity="0.2" filter="url(#workblur8)"/>
      <circle r="2.4" fill="${theme.copper}"/>
      <animateMotion path="M760 111H1080" dur="18s" repeatCount="indefinite" keyPoints="0;0.92;1;1" keyTimes="0;0.72;0.78;1" calcMode="spline" keySplines="0.4 0 0.2 1;0 0 1 1;0 0 1 1"/>
      <animate attributeName="opacity" values="0;0.9;0.9;0;0" keyTimes="0;0.06;0.72;0.78;1" dur="18s" repeatCount="indefinite"/>
    </g>
  </g>
  <g transform="rotate(-6 920 154)">
    <g class="motion">
      <circle r="4.5" fill="${theme.cold}" opacity="0.16" filter="url(#workblur8)"/>
      <circle r="2.1" fill="${theme.cold}"/>
      <animateMotion path="M780 154H1060" dur="23s" repeatCount="indefinite" keyPoints="0;0.9;1;1" keyTimes="0;0.78;0.84;1" calcMode="spline" keySplines="0.4 0 0.2 1;0 0 1 1;0 0 1 1"/>
      <animate attributeName="opacity" values="0;0.8;0.8;0;0" keyTimes="0;0.07;0.78;0.84;1" dur="23s" repeatCount="indefinite"/>
    </g>
  </g>
  <circle cx="1122" cy="248" r="3" fill="${theme.cold}"/>
  <text x="1108" y="252" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1">SESSION / REPLAY</text>
</svg>`;
};

const notes = (theme) => {
  const width = 1200;
  const height = 220;
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Field Notes engineering archive">
  ${defs(theme, width, height, "notes")}
  <defs>
    <linearGradient id="notesglare" x1="0" y1="0" x2="1" y2="0">
      <stop stop-color="#FFFFFF" stop-opacity="0"/>
      <stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.16"/>
      <stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="24" fill="url(#notespanel)" stroke="${theme.line}"/>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="24" fill="url(#notesgrid)" opacity="0.16"/>
  <text x="56" y="50" fill="${theme.copper}" font-family="${MONO}" font-size="10.5" letter-spacing="2">02 / ENGINEERING ARCHIVE</text>
  <text x="56" y="106" fill="${theme.ink}" font-family="${SANS}" font-size="44" font-weight="700" letter-spacing="-1.2">FIELD NOTES</text>
  <text x="56" y="136" fill="${theme.soft}" font-family="${SANS}" font-size="14">工程判断、失败路径与可复用结论</text>
  <text x="56" y="184" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.1">GMEEK / GITHUB PAGES / MARKDOWN</text>
  <text x="1136" y="30" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1.2">ARCHIVE / 02</text>
  <ellipse cx="930" cy="110" rx="210" ry="96" fill="${theme.copper}" opacity="0.03">
    <animate attributeName="opacity" values="0.02;0.034;0.024;0.03;0.02" keyTimes="0;0.27;0.54;0.8;1" dur="23s" repeatCount="indefinite"/>
  </ellipse>
  <g class="motion">
    <g>
      <animateTransform attributeName="transform" type="rotate" values="-0.12 930 110;0.1 930 110;-0.08 930 110;0 930 110" keyTimes="0;0.33;0.68;1" dur="38s" calcMode="spline" keySplines="0.4 0 0.2 1;0.4 0 0.2 1;0.4 0 0.2 1" repeatCount="indefinite"/>
      <g transform="rotate(-8 920 110)">
        <rect x="806" y="46" width="270" height="132" rx="12" fill="${theme.paper}" opacity="0.48" stroke="${theme.paperLine}"/>
      </g>
      <g transform="rotate(4 940 108)">
        <rect x="824" y="38" width="270" height="134" rx="12" fill="${theme.paper}" opacity="0.72" stroke="${theme.paperLine}"/>
      </g>
      <g transform="rotate(-3 930 110)" filter="url(#notesshadow)">
        <rect x="812" y="42" width="280" height="138" rx="12" fill="${theme.paper}" stroke="${theme.paperLine}"/>
        <rect x="812" y="42" width="46" height="138" fill="url(#notesglare)" opacity="0">
          <animate attributeName="x" values="812;1046" dur="27s" repeatCount="indefinite" calcMode="spline" keyTimes="0;0.55;1" keySplines="0.4 0 0.2 1;0.4 0 0.2 1"/>
          <animate attributeName="opacity" values="0;0.14;0" keyTimes="0;0.5;1" dur="27s" repeatCount="indefinite"/>
        </rect>
        <circle cx="982" cy="92" r="28" fill="${theme.planet2}" stroke="${theme.copper}" stroke-width="1.8"/>
        <path d="M958 104A28 28 0 0 1 976 65" stroke="${theme.cold}" stroke-width="1.1" opacity="0.8"/>
        <path d="M842 142H1012M842 154H968M842 166H988" stroke="${theme.paperLine}" stroke-width="2"/>
        <rect x="1052" y="42" width="12" height="48" fill="${theme.copper}"/>
        <text x="836" y="66" fill="${theme.paperInk}" font-family="${MONO}" font-size="8" letter-spacing="1.2">NOTE / 02</text>
      </g>
    </g>
  </g>
  <circle cx="1124" cy="160" r="3" fill="${theme.cold}">
    <animate attributeName="opacity" values="0.35;0.66;0.4;0.58;0.35" keyTimes="0;0.28;0.52;0.78;1" dur="15s" repeatCount="indefinite"/>
  </circle>
  <text x="1136" y="204" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1">METHOD / FAILURE / DECISION</text>
</svg>`;
};

const files = {};

for (const [name, theme] of Object.entries(themes)) {
  files[`hero-${name}.svg`] = hero(theme);
  files[`flow-${name}.svg`] = flow(theme);
  files[`workbench-${name}.svg`] = workbench(theme);
  files[`notes-${name}.svg`] = notes(theme);
}

fs.mkdirSync(OUT, { recursive: true });

for (const [file, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, file), svg);
  console.log(`${file} ${svg.length}`);
}
