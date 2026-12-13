import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets");
const SERIF = "'Didot','Bodoni MT','Bodoni 72','Playfair Display','Times New Roman',Georgia,serif";
const SANS = "'Helvetica Neue',Helvetica,Arial,'Segoe UI',sans-serif";

const themes = {
  dark: { bg: "#0F0F0E", ink: "#F2EFE9", muted: "#A39D93", hair: "#34312C", accent: "#C8A46A" },
  light: { bg: "#FAF9F6", ink: "#161616", muted: "#6B665E", hair: "#D6D2C8", accent: "#9A7432" },
};

const labelWidth = (text) => text.length * (13 * 0.72 + 8) + 28;

function label(t, text, offset = 0) {
  return `  <text x="0" y="${31 + offset}" fill="${t.ink}" font-family="${SANS}" font-size="13" letter-spacing="8">${text}</text>
  <path d="M${labelWidth(text).toFixed(1)} ${25.5 + offset}H900" stroke="${t.hair}"/>`;
}

function masthead(t) {
  return `<svg width="900" height="300" viewBox="0 0 900 300" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title description">
  <title id="title">Leo Smith — AI agent systems</title>
  <desc id="description">An editorial masthead with the name Leo Smith set in large serif capitals.</desc>
  <rect width="900" height="300" fill="${t.bg}"/>
  <rect x="14.5" y="14.5" width="871" height="271" stroke="${t.hair}"/>
  <text x="450" y="66" dx="3.5" text-anchor="middle" fill="${t.muted}" font-family="${SANS}" font-size="12" letter-spacing="7">PORTFOLIO 2026</text>
  <text x="450" y="170" dx="7" text-anchor="middle" fill="${t.ink}" font-family="${SERIF}" font-size="84" letter-spacing="14">LEO SMITH</text>
  <path d="M424 201.5H476" stroke="${t.accent}" stroke-width="1.5"/>
  <text x="450" y="234" dx="3.5" text-anchor="middle" fill="${t.ink}" font-family="${SANS}" font-size="13" letter-spacing="7" word-spacing="9">AI AGENT SYSTEMS</text>
  <text x="450" y="266" dx="2" text-anchor="middle" fill="${t.muted}" font-family="${SANS}" font-size="11" letter-spacing="4">GUANGZHOU — CHINA</text>
</svg>
`;
}

function intro(t) {
  return `<svg width="900" height="124" viewBox="0 0 900 124" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title description">
  <title id="title">I build the execution layer for coding agents.</title>
  <desc id="description">Session runtime, tool invocation, permission control, context management.</desc>
  <text x="450" y="50" text-anchor="middle" fill="${t.ink}" font-family="${SERIF}" font-size="27">I build the execution layer for coding agents.</text>
  <text x="450" y="88" dx="1" text-anchor="middle" fill="${t.muted}" font-family="${SANS}" font-size="14.5" letter-spacing="1.6">Session runtime, tool invocation, permission control, context management.</text>
</svg>
`;
}

function row(t, { index, title, lines, stack }, withLabel = false) {
  const offset = withLabel ? 48 : 0;
  const height = 132 + offset;
  const descriptor = lines
    .map((line, i) => `  <text x="470" y="${54 + offset + i * 24}" fill="${t.ink}" font-family="${SANS}" font-size="15.5">${line}</text>`)
    .join("\n");
  const header = withLabel ? label(t, "SELECTED WORK") + "\n" : "";
  return `<svg width="900" height="${height}" viewBox="0 0 900 ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title-${index}">
  <title id="title-${index}">${title} — ${lines.join(" ")} ${stack}</title>
${header}  <text x="0" y="${32 + offset}" fill="${t.accent}" font-family="${SANS}" font-size="12.5" letter-spacing="3">${index}</text>
  <text x="0" y="${96 + offset}" fill="${t.ink}" font-family="${SERIF}" font-size="39">${title}</text>
${descriptor}
  <text x="470" y="${114 + offset}" fill="${t.muted}" font-family="${SANS}" font-size="12.5" letter-spacing="2.5">${stack}</text>
  <path d="M874 ${38 + offset}L890 ${22 + offset}M890 ${22 + offset}H879M890 ${22 + offset}V${33 + offset}" stroke="${t.ink}" stroke-width="1.2"/>
  <path d="M0 ${height - 0.5}H900" stroke="${t.hair}"/>
</svg>
`;
}

function grid(t, items) {
  const offset = 48;
  const height = 132 + offset;
  const columns = items
    .map((item, column) => {
      const x = column * 300;
      const rule = column === 0 ? "" : `\n  <path d="M${x - 0.5} ${offset + 12}V${offset + 120}" stroke="${t.hair}"/>`;
      const lines = item.lines
        .map((line, i) => `  <text x="${x}" y="${offset + 100 + i * 22}" fill="${t.ink}" font-family="${SANS}" font-size="14.5">${line}</text>`)
        .join("\n");
      return `${rule}
  <text x="${x}" y="${offset + 32}" fill="${t.accent}" font-family="${SANS}" font-size="12.5" letter-spacing="3">${item.index}</text>
  <text x="${x}" y="${offset + 76}" fill="${t.ink}" font-family="${SERIF}" font-size="29">${item.title}</text>
${lines}`;
    })
    .join("\n");
  return `<svg width="900" height="${height}" viewBox="0 0 900 ${height}" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Focus: ${items.map((item) => `${item.title}, ${item.lines.join(" ")}`).join(" ")}">
${label(t, "FOCUS")}
${columns}
  <path d="M0 ${height - 0.5}H900" stroke="${t.hair}"/>
</svg>
`;
}

function toolbox(t, tools) {
  return `<svg width="900" height="108" viewBox="0 0 900 108" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Toolbox: ${tools}">
${label(t, "TOOLBOX")}
  <text x="0" y="92" fill="${t.muted}" font-family="${SANS}" font-size="13.5" letter-spacing="3">${tools}</text>
</svg>
`;
}

function connect(t) {
  return `<svg width="900" height="48" viewBox="0 0 900 48" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Connect">
${label(t, "CONNECT")}
</svg>
`;
}

const rows = {
  workbench: {
    index: "01",
    title: "Agent Workbench",
    lines: ["Real-time observability for coding agents:", "event traces, tool calls, session replay, cost."],
    stack: "TYPESCRIPT · BUN · WEBSOCKET",
  },
  notes: {
    index: "02",
    title: "Graycat Notes",
    lines: ["Working notes on agent systems,", "web engineering and experiments."],
    stack: "GMEEK · GITHUB PAGES",
  },
};

const focus = [
  { index: "01", title: "Runtime", lines: ["Session execution, tool calls,", "permission control."] },
  { index: "02", title: "Observability", lines: ["Traces, sub-agent trees,", "replay, cost."] },
  { index: "03", title: "Context", lines: ["Retrieval, memory,", "evaluation."] },
];

const tools = "TYPESCRIPT · BUN · PYTHON · SQLITE · WEBSOCKET · GITHUB ACTIONS";

for (const [name, theme] of Object.entries(themes)) {
  const files = {
    [`hero-${name}.svg`]: masthead(theme),
    [`intro-${name}.svg`]: intro(theme),
    [`workbench-${name}.svg`]: row(theme, rows.workbench, true),
    [`notes-${name}.svg`]: row(theme, rows.notes),
    [`focus-${name}.svg`]: grid(theme, focus),
    [`toolbox-${name}.svg`]: toolbox(theme, tools),
    [`connect-${name}.svg`]: connect(theme),
  };
  for (const [file, svg] of Object.entries(files)) {
    fs.writeFileSync(path.join(OUT, file), svg);
    console.log(`${file} ${svg.length}`);
  }
}
