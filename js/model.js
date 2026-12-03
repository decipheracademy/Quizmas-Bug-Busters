// Bug Busters · the Quizmas Score Counter mini app, built from the current fixes.
import { BUGS } from "./bugs.js";

// fixes: { bugId: value chosen } — bugs not yet fixed use their broken value; bugs outside the band are already right.
export function values(set, fixed) {
  const v = {};
  const inBand = new Set([...set.s1, ...set.s2]);
  for (const [id, b] of Object.entries(BUGS)) v[id] = inBand.has(id) ? (fixed[id] != null ? fixed[id] : b.broken) : b.answer;
  return v;
}
export function appHtml(set) {
  const card = set.s1.includes("selId") ? 'id="score-card"' : 'class="card"';
  const teams = [["🦊", "Fox", ""], ["🦉", "Owl", "<small>👑 leader</small>"], ["🐢", "Turtle", ""], ["🦁", "Lion", ""]].slice(0, set.teams);
  return `<div ${card}>
  <h1>Quizmas Score Counter</h1>
  <div class="teams">
${teams.map(([e, n, x]) => `    <div class="team">${e} ${n}${x}</div>`).join("\n")}
  </div>
  <p class="score">Score: <span id="score">0</span> / ${set.target}</p>
  <button id="add-btn">+1 point</button>
  <p id="message"></p>
  <p id="stars"></p>
</div>`;
}
export function appCss(v) {
  return `body {
  font-family: Nunito, "Segoe UI", sans-serif;
  background: #e3f5ff;
  color: #0b2f6b;
  margin: 0;
  padding: 14px;
  text-align: center;
}
${CARD_SEL(v)} {
  background: white;
  border-radius: 16px;
}
h1 {
  font-size: 1.3rem;
  margin: 4px 0 10px;
}
.teams {
  ${v.flex};
  ${v.justify};
  ${v.align};
  ${v.wrap};
}
.team {
  ${v.margin};
  background: #4fc3f7;
  border-radius: 10px;
  padding: 8px 10px;
  min-width: 100px;
  flex-shrink: 0;
  font-weight: 800;
}
.team small {
  display: block;
}
button {
  font: inherit;
  font-weight: 800;
  font-size: 1.1rem;
  border: 0;
  border-radius: 10px;
  background: #cbd5e1;
  ${v.pad};
  cursor: pointer;
}
${v.selTag} {
  background: gold;
}
#message {
  color: #c2410c;
  font-weight: 800;
  font-size: 1.3rem;
}`;
}
// which selector the card rule uses (the band asks about a class or about an id)
function CARD_SEL(v) { return v.__cardQ === "selId" ? v.selId : v.selClass; }

export function appJs(v, set) {
  return `${v.varLet} score = 0;
const target = ${set.target};
let message = ${v.str};
let gameOver = ${v.bool};
const btn = document.${v.domGet}(${v.domSel});
const scoreText = document.querySelector("#score");

function showMessage() {
  document.querySelector("#message").textContent = message;
  gameOver = true;
}

function showStars() {
  let stars = "";
  for (let i = 0; i ${v.loop} score; i++) {
    stars = stars + "⭐";
  }
  document.querySelector("#stars").textContent = stars;
}

function addPoint() {
  if (gameOver) return;
  score = score + 1;
  scoreText.${v.domUpdate} = score;
  if (score ${v.cond} target) {
    showMessage();
  }
  showStars();
}

btn.addEventListener("${v.domEvent}", addPoint);`;
}
// Extra layout so the card looks like a card once its selector works (not shown to students).
const BASE_CSS = `*{box-sizing:border-box}
.card,#score-card{max-width:460px;margin:0 auto;padding:14px;box-shadow:0 0 0 0 transparent}
.teams{min-height:96px;background:#f3f9ff;border-radius:10px;padding:4px;margin:0 0 6px}
#stars{min-height:1.4em;font-size:1.2rem;margin:4px 0}
#message{min-height:1.4em;margin:6px 0 0}
@media (max-height:330px){body{padding:6px}h1{font-size:1rem!important;margin:0 0 4px!important}.teams{min-height:0}.team{padding:4px 8px!important}.score{margin:4px 0}#message{font-size:1rem!important}}`;
// The real page in the preview: our helper script reports errors and progress to the game.
const HARNESS = `window.onerror=function(m){parent.postMessage({bb:"error",msg:String(m).replace(/^Uncaught /,"")},"*");return true};
window.addEventListener("DOMContentLoaded",function(){var s=document.getElementById("score"),m=document.getElementById("message");
new MutationObserver(function(){parent.postMessage({bb:"score",v:s.textContent},"*")}).observe(s,{childList:true,characterData:true,subtree:true});
new MutationObserver(function(){parent.postMessage({bb:"message",v:m.textContent},"*")}).observe(m,{childList:true,characterData:true,subtree:true});
document.addEventListener("click",function(e){if(e.target.closest("button"))parent.postMessage({bb:"click"},"*")},true)});`;
export function appPage(set, fixed, extraCss = "") {
  const v = values(set, fixed);
  v.__cardQ = set.s1.includes("selId") ? "selId" : "selClass";
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Quizmas Score Counter</title>
<style>${BASE_CSS}\n${appCss(v)}${extraCss}</style><script>${HARNESS}<\/script></head><body>
${appHtml(set)}
<script>
${appJs(v, set)}
<\/script></body></html>`;
}
// What students see in the Code view.
export function codeFiles(set, fixed) {
  const v = values(set, fixed);
  v.__cardQ = set.s1.includes("selId") ? "selId" : "selClass";
  return { html: appHtml(set), css: appCss(v), js: appJs(v, set) };
}
