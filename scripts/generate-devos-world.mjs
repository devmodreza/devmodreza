import fs from "node:fs";

const username = process.env.USERNAME || "devmodreza";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");

const headers = {
  authorization: `Bearer ${token}`,
  accept: "application/vnd.github+json",
  "x-github-api-version": "2022-11-28",
  "user-agent": "DEVOS-profile-engine"
};

// GitHub's public events endpoint exposes recent public activity without requiring
// elevated user scopes. It returns up to 300 events from the recent ~90-day window.
const pages = await Promise.all([1, 2, 3].map(async page => {
  const url = `https://api.github.com/users/${encodeURIComponent(username)}/events/public?per_page=100&page=${page}`;
  const response = await fetch(url, { headers });
  if (!response.ok) throw new Error(`Public events API failed: ${response.status} ${await response.text()}`);
  return response.json();
}));
const events = pages.flat().filter(e => e && e.created_at);
const now = new Date();
const dayKey = d => d.toISOString().slice(0, 10);
const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
const counts = new Map();
for (const event of events) {
  const key = event.created_at.slice(0, 10);
  counts.set(key, (counts.get(key) || 0) + 1);
}
const recent7 = Array.from({length: 7}, (_, i) => {
  const d = new Date(today);
  d.setUTCDate(d.getUTCDate() - (6 - i));
  return counts.get(dayKey(d)) || 0;
});
const recentCount = recent7.reduce((a, b) => a + b, 0);
const totalEvents = events.length;
const level = Math.max(1, Math.floor(totalEvents / 10) + 1);
const mood = recentCount >= 12 ? "OVERDRIVE" : recentCount >= 5 ? "ACTIVE" : recentCount > 0 ? "AWAKE" : "RESTING";
const moodColor = recentCount >= 12 ? "#34D399" : recentCount >= 5 ? "#22D3EE" : recentCount > 0 ? "#A78BFA" : "#64748B";
const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const petSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="280" viewBox="0 0 900 280" role="img" aria-labelledby="title desc">
<title id="title">DEVOS digital companion</title><desc id="desc">Animated digital companion reflecting recent public GitHub activity.</desc>
<defs>
 <linearGradient id="bg" x1="0" y1="0" x2="900" y2="280"><stop stop-color="#080D19"/><stop offset="1" stop-color="#15112B"/></linearGradient>
 <linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#22D3EE"/><stop offset=".55" stop-color="#6366F1"/><stop offset="1" stop-color="#A855F7"/></linearGradient>
 <filter id="glow"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
 <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#1E293B" stroke-width="1" opacity=".35"/></pattern>
</defs>
<style>
@keyframes float {0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes pulse {0%,100%{opacity:.35}50%{opacity:1}}
@keyframes blink {0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.12)}}
.pet-float{animation:float 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.pet-pulse{animation:pulse 1.8s ease-in-out infinite}
.pet-eyes{animation:blink 4.7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
</style>
<rect x="2" y="2" width="896" height="276" rx="22" fill="url(#bg)" stroke="#27364D" stroke-width="2"/><rect x="2" y="2" width="896" height="276" rx="22" fill="url(#grid)"/>
<text x="34" y="42" fill="#67E8F9" font-family="monospace" font-size="14" letter-spacing="3">DEVOS // COMPANION MODULE</text><text x="866" y="42" text-anchor="end" fill="${moodColor}" font-family="monospace" font-size="13">● ${mood}</text>
<g transform="translate(170 145)"><ellipse cx="0" cy="72" rx="84" ry="15" fill="#22D3EE" opacity=".16"><animate attributeName="rx" values="72;88;72" dur="3s" repeatCount="indefinite"/></ellipse>
<g class="pet-float" filter="url(#glow)"><path d="M-65 5 Q-72 -52 -35 -64 L-22 -40 Q0 -53 22 -40 L35 -64 Q72 -52 65 5 Q60 55 0 58 Q-60 55 -65 5Z" fill="url(#body)" stroke="#A5F3FC" stroke-width="3"/><path d="M-42 -34L-25 -22M42 -34L25 -22" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/><g class="pet-eyes" fill="#07111F"><rect x="-33" y="-8" width="18" height="22" rx="6"/><rect x="15" y="-8" width="18" height="22" rx="6"/></g><g fill="#E0F2FE"><rect x="-28" y="-5" width="6" height="7" rx="2"/><rect x="20" y="-5" width="6" height="7" rx="2"/></g><path d="M-10 24Q0 33 10 24" stroke="#07111F" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-56 18L-77 31M56 18L77 31" stroke="#67E8F9" stroke-width="7" stroke-linecap="round"/><circle cx="-56" cy="44" r="7" fill="#A78BFA"/><circle cx="56" cy="44" r="7" fill="#A78BFA"/></g>
<path class="pet-pulse" d="M-15 -67V-82M-15 -82L-24 -91M-15 -82L-6 -91" stroke="#22D3EE" stroke-width="3" stroke-linecap="round"/></g>
<g font-family="monospace"><text x="320" y="105" fill="#E2E8F0" font-size="25" font-weight="bold">HELLO, ${esc(username.toUpperCase())}</text><text x="320" y="136" fill="#94A3B8" font-size="14">YOUR DIGITAL COMPANION IS ONLINE</text><path d="M320 154H850" stroke="#334155"/><text x="320" y="190" fill="#67E8F9" font-size="14">LEVEL</text><text x="320" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${level}</text><text x="475" y="190" fill="#67E8F9" font-size="14">LAST 7 DAYS</text><text x="475" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${recentCount}</text><text x="665" y="190" fill="#67E8F9" font-size="14">PUBLIC EVENTS</text><text x="665" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${totalEvents}</text><text x="320" y="254" fill="#64748B" font-size="11">MOOD FROM PUBLIC GITHUB EVENTS · RECENT API WINDOW (UP TO 90 DAYS)</text></g></svg>`;

const colors = ["#101827", "#164E63", "#0E7490", "#0891B2", "#22D3EE", "#8B5CF6"];
const cells = [];
const start = new Date(today);
start.setUTCDate(start.getUTCDate() - 90);
for (let i = 0; i < 91; i++) {
  const date = new Date(start);
  date.setUTCDate(start.getUTCDate() + i);
  const count = counts.get(dayKey(date)) || 0;
  const lv = count === 0 ? 0 : count < 2 ? 1 : count < 4 ? 2 : count < 7 ? 3 : count < 10 ? 4 : 5;
  const week = Math.floor(i / 7), day = i % 7;
  const x = 130 + week * 58 - day * 16;
  const y = 115 + week * 9 + day * 32;
  const h = lv === 0 ? 2 : 5 + lv * 7;
  const left = `M${x} ${y-h} l9 5 v${h} l-9 -5 Z`;
  const right = `M${x+9} ${y-h+5} l9 -5 v${h} l-9 5 Z`;
  const top = `M${x} ${y-h} l9 -5 l9 5 l-9 5 Z`;
  cells.push(`<g><path d="${left}" fill="${lv===0?"#111827":"#0E7490"}" opacity="${lv===0?".55":".95}"/><path d="${right}" fill="${lv===0?"#0B1220":"#164E63"}"/><path d="${top}" fill="${colors[lv]}" stroke="#0B1220" stroke-width=".7"><title>${dayKey(date)}: ${count} public events</title></path></g>`);
}
const chartSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="520" viewBox="0 0 1000 520" role="img" aria-labelledby="title desc">
<title id="title">DEVOS isometric public activity terrain</title><desc id="desc">Three-dimensional isometric blocks representing public GitHub events over the recent 90-day API window.</desc>
<defs><linearGradient id="bg" x1="0" y1="0" x2="1000" y2="520"><stop stop-color="#080D19"/><stop offset="1" stop-color="#17122C"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<rect x="2" y="2" width="996" height="516" rx="24" fill="url(#bg)" stroke="#263449" stroke-width="2"/>
<text x="40" y="48" fill="#67E8F9" font-family="monospace" font-size="16" letter-spacing="3">DEVOS // ACTIVITY TERRAIN</text><text x="960" y="48" text-anchor="end" fill="#A78BFA" font-family="monospace" font-size="13">ISOMETRIC / 90 DAYS</text>
<g filter="url(#glow)">${cells.join("")}</g>
<path d="M80 458H920" stroke="#334155" stroke-width="1" opacity=".6"/>
<text x="40" y="486" fill="#94A3B8" font-family="monospace" font-size="12">PUBLIC EVENTS IN RECENT API WINDOW</text><text x="960" y="486" text-anchor="end" fill="#E2E8F0" font-family="monospace" font-size="16">${totalEvents} EVENTS</text>
<text x="40" y="505" fill="#64748B" font-family="monospace" font-size="10">EVENT COUNTS · NOT TOTAL CONTRIBUTIONS · SOURCE: PUBLIC GITHUB EVENTS API</text>
</svg>`;

fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/devos-pet.svg", petSvg);
fs.writeFileSync("assets/devos-3d-contributions.svg", chartSvg);
console.log(`Generated DEVOS pet (level ${level}, mood ${mood}) and 90-day public activity terrain (${totalEvents} events).`);
