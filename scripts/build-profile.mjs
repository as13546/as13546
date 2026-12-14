import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");
const SANS = "'Segoe UI','Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace";

const themes = {
  dark: {
    bg: "#060706",
    bg2: "#0B0E0A",
    panel: "#0D100C",
    panel2: "#151A12",
    ink: "#F3F1E8",
    soft: "#C6CCBD",
    muted: "#778074",
    line: "#252A20",
    line2: "#3A4432",
    grid: "#14180F",
    lime: "#D9FF6A",
    lime2: "#8DBB35",
    amber: "#FF7A45",
    steel: "#9AA69D",
    star: "#D9FF6A",
    halo: "#4B681A",
    paper: "#F1EEDF",
    paperInk: "#161A12",
    paperMuted: "#6E7568",
    screen: "#070906",
    shadow: "#000000",
  },
  light: {
    bg: "#F4F2E9",
    bg2: "#EAE7DA",
    panel: "#FCFBF5",
    panel2: "#D9D5C5",
    ink: "#090B08",
    soft: "#364038",
    muted: "#747E74",
    line: "#D1CEBF",
    line2: "#A6AA97",
    grid: "#DFDCCE",
    lime: "#526E00",
    lime2: "#8AA900",
    amber: "#B84D26",
    steel: "#5B6A60",
    star: "#6D7769",
    halo: "#B7D477",
    paper: "#FFFDF4",
    paperInk: "#11150F",
    paperMuted: "#6C7467",
    screen: "#070906",
    shadow: "#394032",
  },
};

const escapeXml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const notchedPath = (width, height, cut = 18) =>
  `M${cut + 1} 1H${width - cut - 1}L${width - 1} ${cut + 1}V${height - cut - 1}L${width - cut - 1} ${height - 1}H${cut + 1}L1 ${height - cut - 1}V${cut + 1}Z`;

const sharedDefs = (theme, width, height) => `
  <defs>
    <linearGradient id="surface" x1="0" y1="0" x2="${width}" y2="${height}" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.bg}"/>
      <stop offset="1" stop-color="${theme.bg2}"/>
    </linearGradient>
    <linearGradient id="titleFill" x1="44" y1="150" x2="450" y2="310" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.ink}"/>
      <stop offset="1" stop-color="${theme.soft}"/>
    </linearGradient>
    <linearGradient id="plateFill" x1="558" y1="120" x2="802" y2="430" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.panel2}"/>
      <stop offset="1" stop-color="${theme.panel}"/>
    </linearGradient>
    <linearGradient id="beamFill" x1="680" y1="394" x2="680" y2="98" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.lime}" stop-opacity="0"/>
      <stop offset="0.42" stop-color="${theme.lime}" stop-opacity="0.42"/>
      <stop offset="1" stop-color="${theme.lime}" stop-opacity="0.06"/>
    </linearGradient>
    <radialGradient id="halo" cx="0" cy="0" r="1" gradientTransform="translate(680 258) scale(235 190)" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.halo}" stop-opacity="0.22"/>
      <stop offset="0.55" stop-color="${theme.halo}" stop-opacity="0.07"/>
      <stop offset="1" stop-color="${theme.bg2}" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
      <path d="M32 0H0V32" fill="none" stroke="${theme.grid}" stroke-width="0.8"/>
    </pattern>
    <filter id="paperShadow" x="-30%" y="-30%" width="160%" height="180%">
      <feDropShadow dx="0" dy="14" stdDeviation="15" flood-color="#000000" flood-opacity="0.28"/>
    </filter>
    <filter id="softShadow" x="-40%" y="-80%" width="180%" height="260%">
      <feGaussianBlur stdDeviation="7"/>
    </filter>
    <clipPath id="frame">
      <path d="${notchedPath(width, height, 18)}"/>
    </clipPath>
    <style>
      @keyframes drift {
        0%, 100% { transform: translateY(0); }
        52% { transform: translateY(2.4px); }
      }
      .drift {
        animation: drift 18s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      @media (prefers-reduced-motion: reduce) {
        .motion { display: none; }
        .drift { animation: none; }
      }
    </style>
  </defs>`;

const frame = (theme, width, height, cut = 18) => `
  <path d="${notchedPath(width, height, cut)}" fill="none" stroke="${theme.line2}" stroke-width="1.1"/>
  <path d="M${cut + 16} 12H${width - cut - 16}" stroke="${theme.line}" stroke-width="0.8"/>
  <path d="M${cut + 16} ${height - 12}H${width - cut - 16}" stroke="${theme.line}" stroke-width="0.8"/>`;

const starField = (theme, width, height) => {
  let seed = 83;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const dots = [];
  for (let index = 0; index < 28; index += 1) {
    const x = Math.round(next() * width);
    const y = Math.round(next() * (height - 110));
    const radius = next() > 0.9 ? 1.4 : 0.7;
    const opacity = 0.08 + next() * 0.22;
    dots.push(
      `<circle cx="${x}" cy="${y}" r="${radius}" fill="${theme.star}" opacity="${opacity.toFixed(2)}"/>`,
    );
  }
  return dots.join("\n");
};

const plate = (theme, y, label, glowTimes) => {
  const top = `M680 ${y - 46}L802 ${y}L680 ${y + 46}L558 ${y}Z`;
  const inner = `M680 ${y - 30}L762 ${y}L680 ${y + 30}L598 ${y}Z`;
  const leftFace = `M558 ${y}L680 ${y + 46}L680 ${y + 58}L558 ${y + 12}Z`;
  const rightFace = `M802 ${y}L680 ${y + 46}L680 ${y + 58}L802 ${y + 12}Z`;
  return `<g>
    <ellipse cx="680" cy="${y + 50}" rx="100" ry="13" fill="${theme.shadow}" opacity="0.2" filter="url(#softShadow)"/>
    <path d="${leftFace}" fill="${theme.panel2}" stroke="${theme.line}" stroke-width="0.9"/>
    <path d="${rightFace}" fill="${theme.bg2}" stroke="${theme.line}" stroke-width="0.9"/>
    <path d="${top}" fill="url(#plateFill)" fill-opacity="0.94" stroke="${theme.line2}" stroke-width="1.15"/>
    <path d="${inner}" stroke="${theme.line}" stroke-width="0.8"/>
    <path d="M680 ${y - 46}V${y + 46}M558 ${y}H802" stroke="${theme.line}" stroke-width="0.7" opacity="0.7"/>
    <circle cx="680" cy="${y}" r="4.2" fill="${theme.panel}" stroke="${theme.lime2}" stroke-width="1"/>
    <circle cx="680" cy="${y}" r="1.8" fill="${theme.lime}" fill-opacity="0.82"/>
    <text x="824" y="${y + 3}" fill="${theme.muted}" font-family="${MONO}" font-size="8.5" letter-spacing="1.8">${escapeXml(label)}</text>
    <path d="${top}" class="motion" stroke="${theme.lime}" stroke-width="1.2" opacity="0">
      <animate attributeName="opacity" values="0;0;0.62;0;0" keyTimes="${glowTimes}" dur="18s" repeatCount="indefinite"/>
    </path>
  </g>`;
};

const hero = (theme) => {
  const width = 900;
  const height = 500;
  const floor = Array.from({ length: 10 }, (_, index) => {
    const x = 430 + index * 54;
    return `<path d="M${x} 492L${680 + (x - 680) * 0.52} 394" stroke="${theme.grid}" stroke-width="0.8"/>`;
  }).join("\n");

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title description">
  <title id="title">Coding agent execution stack</title>
  <desc id="description">An isometric four-layer execution stack. A single signal rises from intent through context, tools and runtime into the harness.</desc>
  ${sharedDefs(theme, width, height)}
  <g clip-path="url(#frame)">
    <rect width="${width}" height="${height}" fill="url(#surface)"/>
    <rect width="${width}" height="${height}" fill="url(#grid)" opacity="0.5"/>
    <rect x="360" width="540" height="${height}" fill="url(#halo)"/>
    ${starField(theme, width, height)}
    <g opacity="0.42">
      ${floor}
      <ellipse cx="680" cy="432" rx="176" ry="30" stroke="${theme.grid}"/>
      <ellipse cx="680" cy="432" rx="132" ry="22" stroke="${theme.grid}"/>
      <ellipse cx="680" cy="430" rx="150" ry="24" fill="${theme.shadow}" opacity="0.2" filter="url(#softShadow)"/>
    </g>

    <path d="M44 48H286" stroke="${theme.line2}" stroke-width="0.8"/>
    <path d="M44 48V38M286 48V38" stroke="${theme.line2}" stroke-width="0.8"/>
    <text x="44" y="33" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="2.6">AGENT SYSTEMS / EXECUTION LAYER</text>
    <circle cx="726" cy="43" r="2.8" fill="${theme.lime}"/>
    <text x="856" y="47" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="2">LOCAL-FIRST / GZ</text>

    <path d="M28 128V308" stroke="${theme.lime}" stroke-width="1.4"/>
    <text x="44" y="138" fill="${theme.lime}" font-family="${MONO}" font-size="10" letter-spacing="2.8">SYSTEM / EXECUTION CORE</text>
    <text x="44" y="218" fill="url(#titleFill)" font-family="${SANS}" font-size="68" font-weight="800" letter-spacing="0.5">EXECUTION</text>
    <text x="44" y="292" fill="url(#titleFill)" font-family="${SANS}" font-size="68" font-weight="800" letter-spacing="0.5">LAYER</text>
    <text x="45" y="330" fill="${theme.soft}" font-family="${MONO}" font-size="12.5" letter-spacing="3.2">FOR CODING AGENTS</text>
    <path d="M44 356H430" stroke="${theme.line2}"/>
    <text x="44" y="382" fill="${theme.muted}" font-family="${MONO}" font-size="8.8" letter-spacing="1.7">RUNTIME / OBSERVABILITY / CONTEXT / HARNESS</text>
    <text x="44" y="468" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1.7">23.1291 N / 113.2644 E</text>
    <text x="856" y="468" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1.7">STACK / FOUR LAYERS</text>

    <g class="drift">
      <path d="M680 104V410" stroke="url(#beamFill)"/>
      <path d="M680 104V410" stroke="${theme.line2}" stroke-width="0.7" stroke-dasharray="1 8"/>
      <circle cx="680" cy="104" r="25" stroke="${theme.line2}" stroke-dasharray="2 5"/>
      <path d="M680 88L695 104L680 120L665 104Z" fill="${theme.bg2}" stroke="${theme.lime}" stroke-width="1.2"/>
      <circle cx="680" cy="104" r="3.1" fill="${theme.lime}"/>
      <text x="680" y="70" text-anchor="middle" fill="${theme.muted}" font-family="${MONO}" font-size="8.5" letter-spacing="2">HARNESS</text>
      ${plate(theme, 386, "INTENT", "0;0.03;0.05;0.12;1")}
      ${plate(theme, 314, "CONTEXT", "0;0.11;0.14;0.18;1")}
      ${plate(theme, 242, "TOOLS", "0;0.22;0.25;0.29;1")}
      ${plate(theme, 170, "RUNTIME", "0;0.33;0.36;0.40;1")}

      <g class="motion">
        <g>
          <circle r="11" fill="${theme.lime}" fill-opacity="0.08"/>
          <circle r="4.1" fill="${theme.lime}"/>
          <circle r="1.6" fill="${theme.ink}"/>
          <animateMotion path="M680 386V104" dur="18s" repeatCount="indefinite" keyPoints="0;0;0.2553;0.2553;0.5106;0.5106;0.7660;0.7660;1;1" keyTimes="0;0.03;0.11;0.14;0.22;0.25;0.33;0.36;0.45;1" calcMode="spline" keySplines="0 0 1 1;0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1;0 0 1 1;0.4 0 0.2 1;0 0 1 1;0.45 0 0.15 1;0 0 1 1"/>
          <animate attributeName="opacity" values="0;0;1;1;0;0" keyTimes="0;0.02;0.04;0.44;0.47;1" dur="18s" repeatCount="indefinite"/>
        </g>
      </g>
      <circle cx="680" cy="104" r="9" class="motion" fill="${theme.amber}" opacity="0">
        <animate attributeName="opacity" values="0;0;0.82;0;0" keyTimes="0;0.44;0.47;0.54;1" dur="18s" repeatCount="indefinite"/>
      </circle>
    </g>
  </g>
  ${frame(theme, width, height)}
</svg>
`;
};

const sectionBand = (theme, index, title, note) => {
  const width = 900;
  const height = 66;
  const lineStart = 40 + title.length * 21;
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
  <text x="1" y="43" fill="${theme.lime}" font-family="${MONO}" font-size="9.5" letter-spacing="1.8">${escapeXml(index)}</text>
  <text x="38" y="46" fill="${theme.ink}" font-family="${MONO}" font-size="27" font-weight="700" letter-spacing="3.7">${escapeXml(title)}</text>
  <path d="M${lineStart} 29H770" stroke="${theme.line2}"/>
  <path d="M770 29L759 21M770 29L759 37" stroke="${theme.line2}"/>
  <text x="896" y="43" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="8" letter-spacing="1.3">${escapeXml(note)}</text>
</svg>
`;
};

const eventTrace = (theme) => `
  <g>
    <path d="M506 66L858 44L840 164L486 188Z" fill="${theme.screen}" stroke="${theme.line2}" stroke-width="1.1"/>
    <path d="M516 74L848 53L832 154L498 178Z" fill="${theme.screen}" stroke="${theme.line}"/>
    <path d="M518 89L846 68" stroke="${theme.line}"/>
    <circle cx="527" cy="87" r="2.1" fill="${theme.amber}"/>
    <circle cx="537" cy="86" r="2.1" fill="${theme.muted}"/>
    <circle cx="547" cy="85" r="2.1" fill="${theme.lime2}"/>
    <text x="558" y="88" fill="${theme.steel}" font-family="${MONO}" font-size="8.5" letter-spacing="1.2">TRACE / EVENT OPS</text>
    <path d="M533 101L525 168" stroke="${theme.line2}"/>
    <circle cx="531" cy="116" r="2.6" fill="${theme.lime}"/>
    <circle cx="529" cy="137" r="2.6" fill="${theme.muted}"/>
    <circle cx="527" cy="158" r="2.6" fill="${theme.muted}"/>
    <path d="M590 123L816 101" stroke="${theme.line2}"/>
    <path d="M590 123L816 101" stroke="${theme.lime}" stroke-width="1.1" stroke-dasharray="42 12 92 16"/>
    <circle cx="618" cy="120" r="3" fill="${theme.lime}"/>
    <circle cx="678" cy="115" r="3" fill="${theme.steel}"/>
    <circle cx="738" cy="109" r="3" fill="${theme.amber}"/>
    <circle cx="798" cy="103" r="3" fill="${theme.lime}"/>
    <path d="M678 115V96M738 109V88M798 103V82" stroke="${theme.line2}"/>
    <text x="590" y="142" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="0.8">PROMPT</text>
    <text x="665" y="142" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="0.8">TOOL</text>
    <text x="726" y="142" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="0.8">RESULT</text>
    <text x="790" y="142" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="0.8">COST</text>
    <text x="816" y="168" text-anchor="end" fill="${theme.steel}" font-family="${MONO}" font-size="8" letter-spacing="1.1">SESSION REPLAY / INCREMENTAL OPS</text>
  </g>`;

const paperStack = () => `
  <g filter="url(#paperShadow)">
    <g transform="translate(530 76) rotate(-7 155 60)">
      <rect width="226" height="112" rx="4" fill="#C8CDBC"/>
      <path d="M18 24H198M18 36H170M18 48H188" stroke="#8D9584" stroke-width="2"/>
    </g>
    <g transform="translate(548 65) rotate(-2 155 60)">
      <rect width="226" height="112" rx="4" fill="#DDE0D3"/>
      <path d="M18 24H198M18 36H162M18 48H182" stroke="#9CA393" stroke-width="2"/>
    </g>
    <g transform="translate(565 54) rotate(3 155 60)">
      <rect width="226" height="112" rx="4" fill="#F1EEDF"/>
      <text x="18" y="21" fill="#6E7568" font-family="${MONO}" font-size="6.5" letter-spacing="1.5">FIELD LOG / 03</text>
      <path d="M18 32H205M18 47H188M18 59H199M18 71H162M18 83H192" stroke="#B8BDAD" stroke-width="2"/>
      <path d="M174 43H204V86H174Z" stroke="#8F9788"/>
      <path d="M174 64H204M189 43V86" stroke="#C0C5B5"/>
      <circle cx="189" cy="64" r="5" fill="#D9FF6A"/>
      <text x="18" y="101" fill="#6E7568" font-family="${MONO}" font-size="5.5" letter-spacing="1.1">SYSTEMS / WEB / EXPERIMENTS</text>
    </g>
  </g>`;

const projectCard = (theme, { index, title, code, note, visual }) => {
  const width = 900;
  const height = 242;
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title-${index}">
  <title id="title-${index}">${escapeXml(title)}</title>
  <desc>Project panel for ${escapeXml(title)}.</desc>
  ${sharedDefs(theme, width, height)}
  <g clip-path="url(#frame)">
    <rect width="${width}" height="${height}" fill="${theme.panel}"/>
    <rect width="${width}" height="${height}" fill="url(#grid)" opacity="0.34"/>
    <path d="M32 41V154" stroke="${theme.lime}" stroke-width="1.2"/>
    <text x="46" y="44" fill="${theme.lime}" font-family="${MONO}" font-size="9" letter-spacing="1.8">${escapeXml(index)}</text>
    <text x="32" y="106" fill="${theme.ink}" font-family="${SANS}" font-size="39" font-weight="800" letter-spacing="0.2">${escapeXml(title)}</text>
    <text x="32" y="132" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1.8">${escapeXml(code)}</text>
    <path d="M32 196H868" stroke="${theme.line}"/>
    <text x="32" y="219" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1.4">${escapeXml(note)}</text>
    <path d="M838 34L858 54M858 54H846M858 54V42" stroke="${theme.lime}" stroke-width="1.1"/>
    ${visual(theme)}
  </g>
  ${frame(theme, width, height)}
</svg>
`;
};

const files = {};

for (const [name, theme] of Object.entries(themes)) {
  files[`hero-${name}.svg`] = hero(theme);
  files[`section-brief-${name}.svg`] = sectionBand(theme, "01", "SYSTEM BRIEF", "POSITION / METHOD");
  files[`section-core-${name}.svg`] = sectionBand(theme, "02", "CORE SURFACES", "FOUR LAYERS");
  files[`section-active-${name}.svg`] = sectionBand(theme, "03", "ACTIVE SYSTEMS", "SELECTED WORK");
  files[`section-principles-${name}.svg`] = sectionBand(theme, "04", "WORKING PRINCIPLES", "DEFAULTS / TRADE-OFFS");
  files[`section-orbit-${name}.svg`] = sectionBand(theme, "05", "CURRENT ORBIT", "OPEN QUESTIONS");
  files[`section-signal-${name}.svg`] = sectionBand(theme, "06", "SIGNAL", "OPEN CHANNELS");
  files[`workbench-${name}.svg`] = projectCard(theme, {
    index: "01",
    title: "AGENT WORKBENCH",
    code: "OBSERVABILITY SURFACE",
    note: "LIVE TRACE / TOOL CALLS / SESSION REPLAY / COST",
    visual: eventTrace,
  });
  files[`field-notes-${name}.svg`] = projectCard(theme, {
    index: "02",
    title: "FIELD NOTES",
    code: "ENGINEERING ARCHIVE",
    note: "SYSTEM DESIGN / WEB ENGINEERING / EXPERIMENTS",
    visual: paperStack,
  });
}

fs.mkdirSync(OUT, { recursive: true });

for (const [file, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, file), svg);
  console.log(`${file} ${svg.length}`);
}
