import fs from "node:fs";
import { execFileSync } from "node:child_process";

const username = process.env.USERNAME || "devmodreza";
const since = new Date();
since.setUTCDate(since.getUTCDate() - 90);
const sinceArg = since.toISOString();

const raw = execFileSync("git", [
  "log", "--all", "--since=" + sinceArg,
  "--date=short", "--format=%ad"
], { encoding: "utf8" }).trim();

const dates = raw ? raw.split("\n").filter(Boolean) : [];
const counts = new Map();
for (const date of dates) counts.set(date, (counts.get(date) || 0) + 1);

const now = new Date();
const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
const dayKey = d => d.toISOString().slice(0, 10);
const recent7 = Array.from({length: 7}, (_, i) => {
  const d = new Date(today);
  d.setUTCDate(d.getUTCDate() - (6 - i));
  return counts.get(dayKey(d)) || 0;
});
const recentCount = recent7.reduce((a,b) => a+b, 0);
const total = dates.length;
const level = Math.max(1, Math.floor(total / 5) + 1);
const mood = recentCount >= 5 ? "OVERDRIVE" : recentCount >= 2 ? "ACTIVE" : recentCount > 0 ? "AWAKE" : "RESTING";
const moodColor = recentCount >= 5 ? "#34D399" : recentCount >= 2 ? "#22D3EE" : recentCount > 0 ? "#A78BFA" : "#64748B";
const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const petSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="280" viewBox="0 0 900 280" role="img" aria-labelledby="title desc">
<title id="title">DEVOS digital companion</title><desc id="desc">Animated digital companion reflecting recent commits in this repository.</desc>
<defs><linearGradient id="bg" x1="0" y1="0" x2="900" y2="280"><stop stop-color="#080D19"/><stop offset="1" stop-color="#15112B"/></linearGradient><linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#22D3EE"/><stop offset=".55" stop-color="#6366F1"/><stop offset="1" stop-color="#A855F7"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#1E293B" stroke-width="1" opacity=".35"/></pattern></defs>
<style>@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}@keyframes blink{0%,46%,50%,100%{transform:scaleY(1)}48%{transform:scaleY(.12)}}.pet{animation:float 2.8s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.eyes{animation:blink 4.7s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.pulse{animation:pulse 1.8s ease-in-out infinite}</style>
<rect x="2" y="2" width="896" height="276" rx="22" fill="url(#bg)" stroke="#27364D" stroke-width="2"/><rect x="2" y="2" width="896" height="276" rx="22" fill="url(#grid)"/>
<text x="34" y="42" fill="#67E8F9" font-family="monospace" font-size="14" letter-spacing="3">DEVOS // COMPANION MODULE</text><text x="866" y="42" text-anchor="end" fill="${moodColor}" font-family="monospace" font-size="13">● ${mood}</text>
<g transform="translate(170 145)"><ellipse cx="0" cy="72" rx="84" ry="15" fill="#22D3EE" opacity=".16"><animate attributeName="rx" values="72;88;72" dur="3s" repeatCount="indefinite"/></ellipse><g class="pet" filter="url(#glow)"><path d="M-65 5 Q-72 -52 -35 -64 L-22 -40 Q0 -53 22 -40 L35 -64 Q72 -52 65 5 Q60 55 0 58 Q-60 55 -65 5Z" fill="url(#body)" stroke="#A5F3FC" stroke-width="3"/><path d="M-42 -34L-25 -22M42 -34L25 -22" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/><g class="eyes" fill="#07111F"><rect x="-33" y="-8" width="18" height="22" rx="6"/><rect x="15" y="-8" width="18" height="22" rx="6"/></g><path d="M-10 24Q0 33 10 24" stroke="#07111F" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-56 18L-77 31M56 18L77 31" stroke="#67E8F9" stroke-width="7" stroke-linecap="round"/></g><path class="pulse" d="M-15 -67V-82M-15 -82L-24 -91M-15 -82L-6 -91" stroke="#22D3EE" stroke-width="3" stroke-linecap="round"/></g>
<g font-family="monospace"><text x="320" y="105" fill="#E2E8F0" font-size="25" font-weight="bold">HELLO, ${esc(username.toUpperCase())}</text><text x="320" y="136" fill="#94A3B8" font-size="14">YOUR DIGITAL COMPANION IS ONLINE</text><path d="M320 154H850" stroke="#334155"/><text x="320" y="190" fill="#67E8F9" font-size="14">LEVEL</text><text x="320" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${level}</text><text x="475" y="190" fill="#67E8F9" font-size="14">LAST 7 DAYS</text><text x="475" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${recentCount}</text><text x="665" y="190" fill="#67E8F9" font-size="14">LAST 90 DAYS</text><text x="665" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${total}</text><text x="320" y="254" fill="#64748B" font-size="11">MOOD BASED ON COMMITS IN THIS REPOSITORY · REFRESHED DAILY</text></g></svg>`;

const colors = ["#101827", "#164E63", "#0E7490", "#0891B2", "#22D3EE", "#8B5CF6"];
const cells = [];
for (let i=0;i<91;i++){
  const d=new Date(today); d.setUTCDate(d.getUTCDate()-(90-i));
  const key=dayKey(d), count=counts.get(key)||0;
  const lv=count===0?0:count<2?1:count<4?2:count<7?3:count<10?4:5;
  const week=Math.floor(i/7), day=i%7, x=130+week*58-day*16, y=115+week*9+day*32, h=lv===0?2:5+lv*7;
  const left=`M${x} ${y-h} l9 5 v${h} l-9 -5 Z`, right=`M${x+9} ${y-h+5} l9 -5 v${h} l-9 5 Z`, top=`M${x} ${y-h} l9 -5 l9 5 l-9 5 Z`;
  const leftColor = lv === 0 ? "#111827" : "#0E7490";
  const rightColor = lv === 0 ? "#0B1220" : "#164E63";
  const opacity = lv === 0 ? "0.55" : "0.95";
  cells.push(`<path d="${left}" fill="${leftColor}" opacity="${opacity}"/><path d="${right}" fill="${rightColor}"/><path d="${top}" fill="${colors[lv]}" stroke="#0B1220" stroke-width="0.7"><title>${key}: ${count} commits</title></path>`);
}
const chartSvg=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="520" viewBox="0 0 1000 520" role="img" aria-labelledby="title desc"><title id="title">DEVOS isometric commit terrain</title><desc id="desc">Three-dimensional blocks representing commits in this repository over 90 days.</desc><defs><linearGradient id="bg" x1="0" y1="0" x2="1000" y2="520"><stop stop-color="#080D19"/><stop offset="1" stop-color="#17122C"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect x="2" y="2" width="996" height="516" rx="24" fill="url(#bg)" stroke="#263449" stroke-width="2"/><text x="40" y="48" fill="#67E8F9" font-family="monospace" font-size="16" letter-spacing="3">DEVOS // COMMIT TERRAIN</text><text x="960" y="48" text-anchor="end" fill="#A78BFA" font-family="monospace" font-size="13">ISOMETRIC / 90 DAYS</text><g filter="url(#glow)">${cells.join("")}</g><path d="M80 458H920" stroke="#334155" stroke-width="1" opacity=".6"/><text x="40" y="486" fill="#94A3B8" font-family="monospace" font-size="12">COMMITS IN THIS REPOSITORY · LAST 90 DAYS</text><text x="960" y="486" text-anchor="end" fill="#E2E8F0" font-family="monospace" font-size="16">${total} COMMITS</text><text x="40" y="505" fill="#64748B" font-family="monospace" font-size="10">REPOSITORY GIT HISTORY · NOT ACCOUNT-WIDE CONTRIBUTIONS</text></svg>`;

fs.mkdirSync("assets",{recursive:true});
fs.writeFileSync("assets/devos-pet.svg",petSvg);
fs.writeFileSync("assets/devos-3d-contributions.svg",chartSvg);
console.log(`Rendered DEVOS companion (level ${level}, mood ${mood}) and commit terrain (${total} commits in 90 days).`);
