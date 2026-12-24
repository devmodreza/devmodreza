import fs from "node:fs";

const username = process.env.USERNAME || "devmodreza";
const token = process.env.GITHUB_TOKEN;
if (!token) throw new Error("GITHUB_TOKEN is required");

const query = `query($login: String!) {
  user(login: $login) {
    contributionsCollection {
      contributionCalendar {
        totalContributions
        weeks { contributionDays { date contributionCount } }
      }
    }
  }
}`;

const response = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "DEVOS-profile-engine" },
  body: JSON.stringify({ query, variables: { login: username } })
});
if (!response.ok) throw new Error(`GitHub GraphQL failed: ${response.status} ${await response.text()}`);
const payload = await response.json();
if (payload.errors?.length) throw new Error(payload.errors.map(e => e.message).join("; "));
const calendar = payload.data?.user?.contributionsCollection?.contributionCalendar;
if (!calendar) throw new Error(`No contribution calendar found for ${username}`);

const days = calendar.weeks.flatMap(w => w.contributionDays);
const recentCount = days.slice(-7).reduce((sum, d) => sum + d.contributionCount, 0);
const total = calendar.totalContributions;
const level = Math.max(1, Math.floor(total / 25) + 1);
const mood = recentCount >= 12 ? "OVERDRIVE" : recentCount >= 5 ? "ACTIVE" : recentCount > 0 ? "AWAKE" : "HIBERNATING";
const moodColor = recentCount >= 12 ? "#34D399" : recentCount >= 5 ? "#22D3EE" : recentCount > 0 ? "#A78BFA" : "#64748B";
const esc = s => String(s).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const petSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="280" viewBox="0 0 900 280" role="img" aria-labelledby="title desc">
<title id="title">DEVOS digital companion</title><desc id="desc">Animated digital companion reflecting recent public GitHub contribution activity.</desc>
<defs><linearGradient id="bg" x1="0" y1="0" x2="900" y2="280"><stop stop-color="#080D19"/><stop offset="1" stop-color="#15112B"/></linearGradient><linearGradient id="body" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#22D3EE"/><stop offset=".55" stop-color="#6366F1"/><stop offset="1" stop-color="#A855F7"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#1E293B" stroke-width="1" opacity=".35"/></pattern></defs>
<rect x="2" y="2" width="896" height="276" rx="22" fill="url(#bg)" stroke="#27364D" stroke-width="2"/><rect x="2" y="2" width="896" height="276" rx="22" fill="url(#grid)"/>
<text x="34" y="42" fill="#67E8F9" font-family="monospace" font-size="14" letter-spacing="3">DEVOS // COMPANION MODULE</text><text x="866" y="42" text-anchor="end" fill="${moodColor}" font-family="monospace" font-size="13">● ${mood}</text>
<g transform="translate(170 145)"><ellipse cx="0" cy="72" rx="84" ry="15" fill="#22D3EE" opacity=".16"><animate attributeName="rx" values="72;88;72" dur="3s" repeatCount="indefinite"/></ellipse>
<g filter="url(#glow)"><g><path d="M-65 5 Q-72 -52 -35 -64 L-22 -40 Q0 -53 22 -40 L35 -64 Q72 -52 65 5 Q60 55 0 58 Q-60 55 -65 5Z" fill="url(#body)" stroke="#A5F3FC" stroke-width="3"/><path d="M-42 -34L-25 -22M42 -34L25 -22" stroke="#E0F2FE" stroke-width="5" stroke-linecap="round"/><g fill="#07111F"><rect x="-33" y="-8" width="18" height="22" rx="6"/><rect x="15" y="-8" width="18" height="22" rx="6"/></g><g fill="#E0F2FE"><rect x="-28" y="-5" width="6" height="7" rx="2"/><rect x="20" y="-5" width="6" height="7" rx="2"/></g><path d="M-10 24Q0 33 10 24" stroke="#07111F" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M-56 18L-77 31M56 18L77 31" stroke="#67E8F9" stroke-width="7" stroke-linecap="round"/><circle cx="-56" cy="44" r="7" fill="#A78BFA"/><circle cx="56" cy="44" r="7" fill="#A78BFA"/></g><animateTransform attributeName="transform" type="translate" values="0 0;0 -9;0 0" dur="2.8s" repeatCount="indefinite"/></g><path d="M-15 -67V-82M-15 -82L-24 -91M-15 -82L-6 -91" stroke="#22D3EE" stroke-width="3" stroke-linecap="round"><animate attributeName="opacity" values=".4;1;.4" dur="1.8s" repeatCount="indefinite"/></path></g>
<g font-family="monospace"><text x="320" y="105" fill="#E2E8F0" font-size="25" font-weight="bold">HELLO, ${esc(username.toUpperCase())}</text><text x="320" y="136" fill="#94A3B8" font-size="14">YOUR DIGITAL COMPANION IS ONLINE</text><path d="M320 154H850" stroke="#334155"/><text x="320" y="190" fill="#67E8F9" font-size="14">LEVEL</text><text x="320" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${level}</text><text x="475" y="190" fill="#67E8F9" font-size="14">LAST 7 DAYS</text><text x="475" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${recentCount}</text><text x="665" y="190" fill="#67E8F9" font-size="14">ALL-TIME CONTRIBUTIONS</text><text x="665" y="226" fill="#F8FAFC" font-size="30" font-weight="bold">${total.toLocaleString("en-US")}</text><text x="320" y="254" fill="#64748B" font-size="11">MOOD IS DERIVED FROM PUBLIC CONTRIBUTION ACTIVITY · UPDATED DAILY</text></g></svg>`;

const colors = ["#101827", "#164E63", "#0E7490", "#0891B2", "#22D3EE", "#8B5CF6"];
const cells = [];
const weeks = calendar.weeks;
const x0 = 170, y0 = 300, sx = 14, sy = 7, dx = 7, dy = 14;
for (let w = 0; w < weeks.length; w++) {
  for (let d = 0; d < weeks[w].contributionDays.length; d++) {
    const day = weeks[w].contributionDays[d];
    const count = day.contributionCount;
    const lv = count === 0 ? 0 : count < 3 ? 1 : count < 6 ? 2 : count < 10 ? 3 : count < 16 ? 4 : 5;
    const x = x0 + w * sx + d * dx;
    const y = y0 + w * sy - d * dy;
    const h = lv === 0 ? 2 : 5 + lv * 3;
    const left = `M${x} ${y-h} l7 4 v${h} l-7 -4 Z`;
    const right = `M${x+7} ${y-h+4} l7 -4 v${h} l-7 4 Z`;
    const top = `M${x} ${y-h} l7 -4 l7 4 l-7 4 Z`;
    cells.push(`<path d="${left}" fill="${lv===0?"#111827":"#0E7490"}" opacity="${lv===0?".55":".95}"/><path d="${right}" fill="${lv===0?"#0B1220":"#164E63"}"/><path d="${top}" fill="${colors[lv]}" stroke="#0B1220" stroke-width=".7"><title>${day.date}: ${count} contributions</title></path>`);
  }
}
const chartSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="430" viewBox="0 0 1000 430" role="img" aria-labelledby="title desc"><title id="title">DEVOS three-dimensional contribution landscape</title><desc id="desc">Isometric blocks showing real GitHub contribution counts for the last year.</desc><defs><linearGradient id="bg" x1="0" y1="0" x2="1000" y2="430"><stop stop-color="#080D19"/><stop offset="1" stop-color="#17122C"/></linearGradient><filter id="glow"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect x="2" y="2" width="996" height="426" rx="24" fill="url(#bg)" stroke="#263449" stroke-width="2"/><text x="40" y="48" fill="#67E8F9" font-family="monospace" font-size="16" letter-spacing="3">DEVOS // CONTRIBUTION TERRAIN</text><text x="960" y="48" text-anchor="end" fill="#A78BFA" font-family="monospace" font-size="13">3D ACTIVITY MAP</text><g filter="url(#glow)">${cells.join("")}</g><path d="M150 340L890 340" stroke="#334155" stroke-width="1" opacity=".6"/><text x="40" y="390" fill="#94A3B8" font-family="monospace" font-size="13">TOTAL CONTRIBUTIONS</text><text x="40" y="420" fill="#E2E8F0" font-family="monospace" font-size="24" font-weight="bold">${total.toLocaleString("en-US")}</text><text x="960" y="402" text-anchor="end" fill="#64748B" font-family="monospace" font-size="11">REAL PUBLIC GITHUB ACTIVITY · LAST YEAR</text></svg>`;

fs.mkdirSync("assets", { recursive: true });
fs.writeFileSync("assets/devos-pet.svg", petSvg);
fs.writeFileSync("assets/devos-3d-contributions.svg", chartSvg);
console.log(`Generated DEVOS pet (level ${level}, mood ${mood}) and 3D contribution map (${total} total).`);
