// Draws receipt.svg (desktop) and receipt-phone.svg, the README's animated header.
// A new project: add a line to `projects`, then run: node assets/receipt.mjs
import { readFileSync, writeFileSync } from "node:fs";

// Newest first, as printed.
const projects = [
  ["Little Ark website", 2026],
  ["Donor App", 2026],
  ["BloodNetwork.net", 2026],
  ["Portfolio v1", 2026],
  ["Smart POS", 2025],
  ["Car Rental", 2025],
  ["School Queueing", 2025],
  ["TSIS Enrollment", 2024],
  ["Big Brew POS", 2024],
];
const headline = ["I worked", "the counter", "before I wrote", "the code."];
const pitch = ["Full-stack software engineer in Manila.", "I design and build responsive web and", "mobile apps, from the UI/UX to the database."];
const alt = "I worked the counter before I wrote the code. A counter printer prints a receipt with the projects of Cornelio A. Gatbonton Jr, full-stack software engineer in Manila.";

// GitHub blocks outside files in an SVG, so the fonts travel inside it (basic Latin letters only).
const font = (file, name) => `@font-face{font-family:${name};src:url(data:font/woff2;base64,${readFileSync(new URL(`fonts/${file}.woff2`, import.meta.url)).toString("base64")})}`;

const W = 440, H = 406 + projects.length * 30; // the paper
const ink = "#1b1a18";
const lines = (arr, x, y, step, attrs) => arr.map((t, i) => `<text x="${x}" y="${y + i * step}" ${attrs}>${t}</text>`).join("");

// The portfolio's logo (src/components/logo.tsx there).
const logo = `<g transform="translate(192 30) scale(.875)"><path d="M50.5 6.5C39 0 22 1.5 11.5 12.5C-1 25.5 .5 45 13 55.5C25.5 65.5 45 64 61 49.5C48 55.5 34 56 25.5 48.5C16.5 40.5 16 28 23.5 21C31 14 42 14.5 51 20.5C54.5 17 55 10 50.5 6.5Z"/><path d="M24 53.6C32 58.4 43 57.8 53 53M16.5 50.5C24 58.5 32 60.6 42 59.6" fill="none" stroke="#fbfaf6" stroke-width="1.5" stroke-linecap="round"/></g>`;

// Code 39: nine bars and gaps per letter, 1 is a wide one.
const code39 = { J: "000011100", A: "100001001", Y: "110010000", "-": "010000101", S: "001000110", C: "101001000", R: "100000110", I: "001001100", P: "001010010", T: "000010110", "*": "010010100" };
const barcode = (y) => {
  const parts = [..."*JAY-SCRIPTS*"].flatMap((ch) => [...[...code39[ch]].map((wide, i) => [wide === "1" ? 2.6 : 1, i % 2 === 0]), [1, false]]);
  const unit = 380 / parts.reduce((sum, [n]) => sum + n, 0);
  let x = 30;
  return parts.map(([n, bar]) => {
    const r = bar ? `<rect x="${x.toFixed(2)}" y="${y}" width="${(n * unit).toFixed(2)}" height="62"/>` : "";
    x += n * unit;
    return r;
  }).join("");
};

const row = (a, b, y) => `<text x="30" y="${y}" class="m">${a}</text><text x="410" y="${y}" class="m" text-anchor="end">${b}</text>`;
const rule = (y) => `<path d="M30 ${y}H410" stroke="${ink}" stroke-width="2" stroke-dasharray="8 6"/>`;
const teeth = (y, dir) => Array.from({ length: 40 }, (_, i) => `L${dir > 0 ? (i + 1) * 11 : W - (i + 1) * 11} ${y + (i % 2 ? 0 : 7 * dir)}`).join("");
const end = 268 + projects.length * 30;
const paper = `<path d="M0 0${teeth(0, 1)}V${H}${teeth(H, -1)}Z" fill="url(#paper)"/><g fill="${ink}">${logo}<g text-anchor="middle"><text x="220" y="124" class="n">Cornelio A. Gatbonton Jr</text><text x="220" y="156" class="m">Full-Stack Software Engineer</text><text x="220" y="184" class="m">Manila, PH</text><text x="220" y="${end + 104}" class="m">Thank you for coming by</text></g>${rule(206)}${row("SERVED", "YEAR", 236)}${projects.map(([name, year], i) => row(name, year, 268 + i * 30)).join("")}${rule(end - 10)}${barcode(end + 10)}</g>`;

const css = `${font("spartan", "S")}${font("mono", "M")}${font("geist", "G")}
.h{font-family:S;font-size:94px;letter-spacing:-.045em;fill:#141412}.p{font-family:G;font-size:27px;letter-spacing:-.01em;fill:#141412}.m{font-family:M;font-size:21px;letter-spacing:-.01em}.n{font-family:S;font-size:33px;letter-spacing:-.03em}
@keyframes feed{from{transform:translateY(${H + 10}px)}}.feed{animation:feed 4.2s steps(26) .5s both}
@keyframes tear{35%{transform:translateY(-30px) rotate(1.2deg)}100%{transform:translateY(-22px) rotate(-2.4deg)}}.tear{transform-origin:220px ${H}px;animation:tear .55s cubic-bezier(.3,.9,.4,1) 5s both}
@keyframes hum{50%{transform:translateY(1.5px)}}.hum{animation:hum .16s linear .5s 26}
@media(prefers-reduced-motion:reduce){*{animation-duration:.01s!important;animation-delay:0s!important;animation-iteration-count:1!important}}`;

const defs = `<clipPath id="frame"><rect width="100%" height="100%" rx="14"/></clipPath><clipPath id="slot"><rect x="-60" y="-200" width="560" height="${H + 200}"/></clipPath><linearGradient id="paper"><stop stop-color="#e9e6de"/><stop offset=".07" stop-color="#fbfaf6"/><stop offset=".9" stop-color="#fbfaf6"/><stop offset="1" stop-color="#dfdbd1"/></linearGradient><linearGradient id="body" x2="0" y2="1"><stop stop-color="#34332f"/><stop offset=".12" stop-color="#1d1c1a"/><stop offset="1" stop-color="#0f0f0e"/></linearGradient>`;

const printer = (x, y, scale, front) => `<g transform="translate(${x} ${y}) scale(${scale})"><path d="M-46 ${H - 26}H486L506 ${H + 22}H-66Z" fill="#3d3c37"/><path d="M-14 ${H - 6}H454" stroke="#000" stroke-width="9" stroke-linecap="round"/><g class="tear"><g clip-path="url(#slot)"><g class="feed"><path d="M10 9H447V${H}H10Z" fill="#7a2404" opacity=".28"/>${paper}</g></g></g><g class="hum"><path d="M-66 ${H + 6}H506V${H + front}H-66Z" fill="url(#body)"/><path d="M-66 ${H + 6}H506" stroke="#5a5851" stroke-width="2"/><text x="220" y="${H + front / 2 + 12}" class="n" fill="#8d8a81" style="font-size:27px" text-anchor="middle">Jay-Scripts</text></g></g>`;

const draw = (file, w, h, counter, body) =>
  writeFileSync(new URL(file, import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img"><title>${alt}</title><style>${css}</style><defs>${defs}</defs><g clip-path="url(#frame)"><rect width="${w}" height="${h}" fill="#ff5b1f"/><path d="M0 ${h - counter}H${w}V${h}H0Z" fill="#d9430d"/>${body}</g></svg>\n`);

// Both pictures grow with the receipt, so another project never runs off the top.
const wide = 56 + Math.round((H + 98) * 0.96), phone = 418 + Math.round((H + 90) * 1.15);
draw("receipt.svg", 1200, wide, 84, lines(headline, 56, 132, 86, 'class="h"') + lines(pitch, 58, wide - 220, 38, 'class="p"') + printer(690, 56, 0.96, 98));
draw("receipt-phone.svg", 660, phone, 98, lines(headline, 40, 104, 84, 'class="h"') + printer(77, 418, 1.15, 90));
