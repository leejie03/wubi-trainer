// Builds public/icon.svg from the vendored strokes of 五, then
// `npx pwa-assets-generator` rasterizes it into the PNG icons.
import fs from "node:fs";
import path from "node:path";

const root = path.dirname(new URL(import.meta.url).pathname) + "/..";
const { s } = JSON.parse(fs.readFileSync(path.join(root, "public/strokes/五.json"), "utf8"));

// glyph scaled to 70% and centred: stays inside the maskable-icon safe zone
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">
<rect width="1024" height="1024" fill="#ffffff"/>
<g transform="translate(154 154) scale(0.7) translate(0 900) scale(1 -1)" fill="#2563eb">
${s.map((d) => `<path d="${d}"/>`).join("\n")}
</g>
</svg>
`;
fs.writeFileSync(path.join(root, "public/icon.svg"), svg);
console.log("public/icon.svg written");
