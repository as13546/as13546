import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");
const SANS = "'Segoe UI',Inter,Arial,sans-serif";
const MONO = "ui-monospace,'SFMono-Regular',Consolas,'Liberation Mono',monospace";

const themes = {
  dark: {
    bg: "#040A12",
    bg2: "#081725",
    panel: "#07111C",
    panel2: "#0A1A28",
    ink: "#E7F3FA",
    soft: "#B9CFDD",
    muted: "#6D879A",
    line: "#163246",
    line2: "#24506B",
    grid: "#102534",
    cyan: "#78E7FF",
    blue: "#4D8DFF",
    amber: "#FFB36B",
    green: "#7DFFC4",
    star: "#A8E8F7",
    halo: "#0D6E91",
  },
  light: {
    bg: "#F1F7FA",
    bg2: "#E5EFF5",
    panel: "#FFFFFF",
    panel2: "#F7FBFC",
    ink: "#071723",
    soft: "#2F4859",
    muted: "#6B8191",
    line: "#C5D7E2",
    line2: "#A8C2D2",
    grid: "#DCE8EF",
    cyan: "#087F9F",
    blue: "#255FC8",
    amber: "#B96628",
    green: "#087C54",
    star: "#6E9DB4",
    halo: "#A7E5F2",
  },
};

const escapeXml = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

const notchedPath = (width, height, cut = 20) =>
  `M${cut + 1} 1H${width - cut - 1}L${width - 1} ${cut + 1}V${height - cut - 1}L${width - cut - 1} ${height - 1}H${cut + 1}L1 ${height - cut - 1}V${cut + 1}Z`;

const starField = (theme, width, height) => {
  let seed = 47;
  const next = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const circles = [];
  for (let index = 0; index < 56; index += 1) {
    const x = Math.round(next() * width);
    const y = Math.round(next() * height);
    const radius = next() > 0.87 ? 1.6 : next() > 0.55 ? 1 : 0.7;
    const opacity = 0.12 + next() * 0.34;
    circles.push(
      `<circle cx="${x}" cy="${y}" r="${radius}" fill="${theme.star}" opacity="${opacity.toFixed(2)}"/>`,
    );
  }
  return circles.join("\n");
};

const sharedDefs = (theme, width, height) => `
  <defs>
    <linearGradient id="surface" x1="0" y1="0" x2="${width}" y2="${height}" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.bg}"/>
      <stop offset="1" stop-color="${theme.bg2}"/>
    </linearGradient>
    <radialGradient id="halo" cx="0" cy="0" r="1" gradientTransform="translate(950 214) rotate(90) scale(245)" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.cyan}" stop-opacity="0.18"/>
      <stop offset="0.48" stop-color="${theme.blue}" stop-opacity="0.07"/>
      <stop offset="1" stop-color="${theme.bg2}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="arc" x1="780" y1="348" x2="1108" y2="86" gradientUnits="userSpaceOnUse">
      <stop stop-color="${theme.cyan}" stop-opacity="0"/>
      <stop offset="0.38" stop-color="${theme.cyan}" stop-opacity="0.9"/>
      <stop offset="0.78" stop-color="${theme.blue}" stop-opacity="0.75"/>
      <stop offset="1" stop-color="${theme.blue}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
      <path d="M40 0H0V40" fill="none" stroke="${theme.grid}" stroke-width="1"/>
    </pattern>
    <filter id="glow" x="-80%" y="-80%" width="260%" height="260%">
      <feGaussianBlur stdDeviation="7" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
    <clipPath id="frame">
      <path d="${notchedPath(width, height, 22)}"/>
    </clipPath>
    <style>
      @media (prefers-reduced-motion: reduce) {
        .motion { display: none; }
      }
    </style>
  </defs>`;

const frame = (theme, width, height, cut = 22) => `
  <path d="${notchedPath(width, height, cut)}" fill="none" stroke="${theme.line2}" stroke-width="1.2"/>
  <path d="M${cut + 18} 14H${width - cut - 18}" stroke="${theme.line}" stroke-width="1"/>
  <path d="M${cut + 18} ${height - 14}H${width - cut - 18}" stroke="${theme.line}" stroke-width="1"/>`;

const nodeLabel = (theme, x, y, label, anchor = "middle") => `
  <text x="${x}" y="${y}" text-anchor="${anchor}" fill="${theme.soft}" font-family="${MONO}" font-size="13" letter-spacing="3">${escapeXml(label)}</text>`;

const orbitalNode = (theme, x, y, delay) => `
  <g>
    <circle cx="${x}" cy="${y}" r="9" fill="none" stroke="${theme.cyan}" stroke-opacity="0.5"/>
    <circle cx="${x}" cy="${y}" r="3.6" fill="${theme.cyan}">
      <animate attributeName="opacity" values="0.35;1;0.35" dur="4.6s" begin="${delay}s" repeatCount="indefinite"/>
    </circle>
  </g>`;

const hero = (theme) => {
  const width = 1200;
  const height = 430;
  const ticks = Array.from({ length: 24 }, (_, index) => {
    const angle = (index / 24) * Math.PI * 2;
    const x1 = (946 + Math.cos(angle) * 166).toFixed(2);
    const y1 = (215 + Math.sin(angle) * 166).toFixed(2);
    const x2 = (946 + Math.cos(angle) * (index % 3 === 0 ? 174 : 170)).toFixed(2);
    const y2 = (215 + Math.sin(angle) * (index % 3 === 0 ? 174 : 170)).toFixed(2);
    return `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${theme.line2}" stroke-width="0.9" opacity="0.65"/>`;
  }).join("\n");

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title description">
  <title id="title">Execution layer for coding agents</title>
  <desc id="description">A deep-space control surface with an orbital map for runtime, tools, trace and context.</desc>
  ${sharedDefs(theme, width, height)}
  <g clip-path="url(#frame)">
    <rect width="${width}" height="${height}" fill="url(#surface)"/>
    <rect width="${width}" height="${height}" fill="url(#grid)" opacity="0.58"/>
    <rect x="720" width="480" height="${height}" fill="url(#halo)"/>
    ${starField(theme, width, height)}

    <path d="M52 58H422" stroke="${theme.line2}"/>
    <path d="M52 58V48M422 58V48" stroke="${theme.line2}"/>
    <text x="52" y="43" fill="${theme.muted}" font-family="${MONO}" font-size="12.5" letter-spacing="3.4">CODING AGENT INFRASTRUCTURE</text>

    <circle cx="496" cy="42" r="3.5" fill="${theme.green}">
      <animate attributeName="opacity" values="1;0.35;1" dur="3.2s" repeatCount="indefinite"/>
    </circle>
    <text x="700" y="47" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="12.5" letter-spacing="2.5">ONLINE / GZ / UTC+8</text>

    <path d="M52 126V292" stroke="${theme.amber}" stroke-width="2"/>
    <text x="70" y="144" fill="${theme.amber}" font-family="${MONO}" font-size="13" letter-spacing="3.2">01 / EXECUTION CORE</text>
    <text x="52" y="205" fill="${theme.ink}" font-family="${SANS}" font-size="78" font-weight="700" letter-spacing="1.5">EXECUTION</text>
    <text x="52" y="285" fill="${theme.ink}" font-family="${SANS}" font-size="78" font-weight="700" letter-spacing="1.5">LAYER</text>
    <path d="M52 314H672" stroke="${theme.line2}"/>
    <text x="52" y="347" fill="${theme.soft}" font-family="${MONO}" font-size="15.5" letter-spacing="2.8">RUNTIME  ·  TOOLS  ·  TRACE  ·  CONTEXT</text>
    <text x="52" y="408" fill="${theme.muted}" font-family="${MONO}" font-size="12.5" letter-spacing="2.2">23.1291 N  /  113.2644 E</text>
    <text x="1148" y="408" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="12.5" letter-spacing="2.2">FRONTIER AGENT SYSTEMS</text>

    <g>
      <circle cx="946" cy="215" r="166" stroke="${theme.line}" stroke-dasharray="2 10"/>
      <circle cx="946" cy="215" r="132" stroke="${theme.line2}"/>
      <circle cx="946" cy="215" r="92" stroke="${theme.line}" stroke-dasharray="1 7"/>
      <circle cx="946" cy="215" r="54" stroke="${theme.line2}"/>
      ${ticks}
      <path d="M946 49V83M946 347V381M780 215H814M1078 215H1112" stroke="${theme.line2}"/>
      <path d="M946 83A132 132 0 0 1 1078 215" stroke="url(#arc)" stroke-width="2.4" filter="url(#glow)"/>
      <path d="M814 215A132 132 0 0 1 946 83" stroke="${theme.blue}" stroke-opacity="0.32" stroke-width="1.2"/>
      <g class="motion">
        <path d="M880 121A92 92 0 0 1 1038 215" stroke="${theme.cyan}" stroke-width="2" stroke-linecap="round" opacity="0.8">
          <animateTransform attributeName="transform" type="rotate" from="0 946 215" to="360 946 215" dur="18s" repeatCount="indefinite"/>
        </path>
        <circle cx="946" cy="49" r="2.2" fill="${theme.cyan}">
          <animateTransform attributeName="transform" type="rotate" from="0 946 215" to="360 946 215" dur="26s" repeatCount="indefinite"/>
        </circle>
      </g>
      <path d="M946 188L970 202V228L946 242L922 228V202Z" fill="none" stroke="${theme.cyan}" stroke-width="1.4"/>
      <path d="M946 200L959 215L946 230L933 215Z" fill="${theme.amber}" fill-opacity="0.92"/>
      <circle cx="946" cy="215" r="38" stroke="${theme.cyan}" stroke-opacity="0.28"/>
      ${orbitalNode(theme, 946, 83, 0)}
      ${orbitalNode(theme, 1078, 215, 0.7)}
      ${orbitalNode(theme, 946, 347, 1.4)}
      ${orbitalNode(theme, 814, 215, 2.1)}
      ${nodeLabel(theme, 946, 39, "RUN")}
      ${nodeLabel(theme, 1094, 220, "TOOL", "start")}
      ${nodeLabel(theme, 946, 387, "TRACE")}
      ${nodeLabel(theme, 798, 220, "CTX", "end")}
    </g>
  </g>
  ${frame(theme, width, height)}
</svg>
`;
};

const sectionBand = (theme, index, title, note) => {
  const width = 900;
  const height = 74;
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(title)}">
  <text x="2" y="47" fill="${theme.amber}" font-family="${MONO}" font-size="14" letter-spacing="2.4">${escapeXml(index)}</text>
  <text x="44" y="48" fill="${theme.ink}" font-family="${MONO}" font-size="28" font-weight="600" letter-spacing="4.2">${escapeXml(title)}</text>
  <path d="M${44 + title.length * 22.8} 35H808" stroke="${theme.line2}"/>
  <path d="M858 35H896M896 35L886 25M896 35L886 45" stroke="${theme.line}"/>
  <text x="896" y="48" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="10.5" letter-spacing="1.8">${escapeXml(note)}</text>
</svg>
`;
};

const eventTimeline = (theme) => {
  const events = [
    { x: 582, height: 34, label: "RUN" },
    { x: 636, height: 52, label: "TOOL" },
    { x: 690, height: 26, label: "TRACE" },
    { x: 744, height: 62, label: "CTX" },
  ];
  const bars = events
    .map(
      (event, index) => `
    <path d="M${event.x} 108V${108 - event.height}" stroke="${index === 1 ? theme.cyan : theme.line2}" stroke-width="${index === 1 ? 2.2 : 1.2}"/>
    <circle cx="${event.x}" cy="108" r="3.4" fill="${index === 1 ? theme.cyan : theme.soft}"/>
    <text x="${event.x}" y="126" text-anchor="middle" fill="${theme.muted}" font-family="${MONO}" font-size="8.5" letter-spacing="1">${event.label}</text>`,
    )
    .join("");

  return `
  <g>
    <path d="M548 108H864" stroke="${theme.line2}"/>
    <path d="M548 89V127M864 89V127" stroke="${theme.line}"/>
    <path d="M568 67H606M568 73H594M828 67H848M828 73H856" stroke="${theme.line}" stroke-width="0.8"/>
    ${bars}
    <g class="motion">
      <circle r="3.2" fill="${theme.amber}">
        <animateMotion path="M548 108H864" dur="7.5s" repeatCount="indefinite"/>
      </circle>
    </g>
    <text x="864" y="157" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1.8">EVENT TRACE / 04 NODES</text>
  </g>`;
};

const notesArchive = (theme) => `
  <g>
    <path d="M548 58H864" stroke="${theme.line2}"/>
    <path d="M576 74H834M576 86H816M576 130H858M576 142H842" stroke="${theme.line}" stroke-width="0.9"/>
    <rect x="616" y="98" width="94" height="12" stroke="${theme.line2}"/>
    <rect x="722" y="98" width="56" height="12" stroke="${theme.line2}"/>
    <circle cx="810" cy="78" r="24" stroke="${theme.cyan}" stroke-opacity="0.55"/>
    <path d="M810 54A24 24 0 0 1 834 78" stroke="${theme.cyan}" stroke-width="1.6"/>
    <circle cx="810" cy="78" r="3.4" fill="${theme.amber}"/>
    <g class="motion">
      <circle r="2.4" fill="${theme.cyan}">
        <animateMotion path="M810 54A24 24 0 0 1 834 78" dur="8s" repeatCount="indefinite"/>
      </circle>
    </g>
    <text x="864" y="157" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9" letter-spacing="1.8">ARCHIVE / FIELD RECORDS</text>
  </g>`;

const projectCard = (theme, { index, title, code, visual }) => {
  const width = 900;
  const height = 196;
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title-${index}">
  <title id="title-${index}">${escapeXml(title)}</title>
  <desc>Project interface card for ${escapeXml(title)}.</desc>
  ${sharedDefs(theme, width, height)}
  <g clip-path="url(#frame)">
    <rect width="${width}" height="${height}" fill="${theme.panel}"/>
    <rect width="${width}" height="${height}" fill="url(#grid)" opacity="0.38"/>
    <path d="M40 45V151" stroke="${theme.amber}" stroke-width="1.6"/>
    <text x="58" y="49" fill="${theme.amber}" font-family="${MONO}" font-size="12" letter-spacing="2.4">${escapeXml(index)}</text>
    <text x="40" y="112" fill="${theme.ink}" font-family="${SANS}" font-size="44" font-weight="700" letter-spacing="1.1">${escapeXml(title)}</text>
    <text x="40" y="145" fill="${theme.muted}" font-family="${MONO}" font-size="11" letter-spacing="2.2">${escapeXml(code)}</text>
    <path d="M40 169H860" stroke="${theme.line}"/>
    ${visual(theme)}
    <path d="M842 28L858 44M858 44H846M858 44V32" stroke="${theme.cyan}" stroke-width="1.2"/>
  </g>
  ${frame(theme, width, height)}
</svg>
`;
};

const systemMap = (theme) => {
  const width = 900;
  const height = 274;
  const nodes = [
    { x: 156, index: "01", title: "RUNTIME" },
    { x: 450, index: "02", title: "OBSERVABILITY" },
    { x: 744, index: "03", title: "CONTEXT" },
  ];

  const nodeMarkup = nodes
    .map(
      (node, index) => `
    <g>
      <circle cx="${node.x}" cy="126" r="48" stroke="${theme.line2}"/>
      <circle cx="${node.x}" cy="126" r="35" stroke="${index === 1 ? theme.cyan : theme.line}" stroke-dasharray="${index === 1 ? "0" : "2 5"}"/>
      <circle cx="${node.x}" cy="126" r="9" fill="${theme.panel}" stroke="${theme.cyan}"/>
      <circle cx="${node.x}" cy="126" r="3.2" fill="${index === 1 ? theme.amber : theme.cyan}">
        <animate attributeName="opacity" values="0.35;1;0.35" dur="4s" begin="${index * 0.7}s" repeatCount="indefinite"/>
      </circle>
      <text x="${node.x}" y="61" text-anchor="middle" fill="${theme.amber}" font-family="${MONO}" font-size="11" letter-spacing="2">${node.index}</text>
      <text x="${node.x}" y="221" text-anchor="middle" fill="${theme.ink}" font-family="${MONO}" font-size="25" font-weight="600" letter-spacing="2.4">${node.title}</text>
    </g>`,
    )
    .join("");

  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title description">
  <title id="title">Agent execution loop</title>
  <desc>Runtime, observability and context connected as one execution loop.</desc>
  ${sharedDefs(theme, width, height)}
  <g clip-path="url(#frame)">
    <rect width="${width}" height="${height}" fill="${theme.panel}"/>
    <rect width="${width}" height="${height}" fill="url(#grid)" opacity="0.34"/>
    <path d="M76 126H824" stroke="${theme.line2}"/>
    <path d="M302 126L316 118V134ZM596 126L610 118V134Z" fill="${theme.line}"/>
    <path d="M74 88H108M74 164H108M792 88H826M792 164H826" stroke="${theme.line}" stroke-width="0.8"/>
    <text x="40" y="34" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="2">EXECUTION GRAPH / LIVE</text>
    <text x="860" y="34" text-anchor="end" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="2">SIGNAL PATH 03</text>
    <g class="motion">
      <circle r="3" fill="${theme.cyan}">
        <animateMotion path="M204 126H696" dur="6.5s" repeatCount="indefinite"/>
      </circle>
      <circle r="2.2" fill="${theme.amber}">
        <animateMotion path="M696 126H204" dur="9s" begin="1.5s" repeatCount="indefinite"/>
      </circle>
    </g>
    ${nodeMarkup}
    <text x="450" y="254" text-anchor="middle" fill="${theme.muted}" font-family="${MONO}" font-size="9.5" letter-spacing="2.4">ONE LOOP / THREE SURFACES</text>
  </g>
  ${frame(theme, width, height)}
</svg>
`;
};

const files = {};

for (const [name, theme] of Object.entries(themes)) {
  files[`hero-${name}.svg`] = hero(theme);
  files[`section-active-${name}.svg`] = sectionBand(theme, "01", "ACTIVE SYSTEMS", "02 ENTRIES");
  files[`section-loop-${name}.svg`] = sectionBand(theme, "02", "CORE LOOP", "03 SURFACES");
  files[`section-signal-${name}.svg`] = sectionBand(theme, "03", "SIGNAL", "OPEN CHANNEL");
  files[`workbench-${name}.svg`] = projectCard(theme, {
    index: "01",
    title: "AGENT WORKBENCH",
    code: "OBSERVABILITY SURFACE",
    visual: eventTimeline,
  });
  files[`field-notes-${name}.svg`] = projectCard(theme, {
    index: "02",
    title: "FIELD NOTES",
    code: "ENGINEERING ARCHIVE",
    visual: notesArchive,
  });
  files[`system-map-${name}.svg`] = systemMap(theme);
}

fs.mkdirSync(OUT, { recursive: true });

for (const [file, svg] of Object.entries(files)) {
  fs.writeFileSync(path.join(OUT, file), svg);
  console.log(`${file} ${svg.length}`);
}
