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
window.addEventListener("DOMContentLoaded",function(){var s=document.getElementById("score"),m=document.getElementById("message"),last=s.textContent;
new MutationObserver(function(){if(s.textContent===last)return;last=s.textContent;parent.postMessage({bb:"score",v:s.textContent},"*");
var btn=document.getElementById("add-btn"),r=btn.getBoundingClientRect(),p=document.createElement("span");p.className="plus1";p.textContent="+1";
p.style.left=(r.left+scrollX+r.width/2-14)+"px";p.style.top=(r.top+scrollY-10)+"px";document.body.appendChild(p);setTimeout(function(){p.remove()},900)})
.observe(s,{childList:true,characterData:true,subtree:true});
new MutationObserver(function(){parent.postMessage({bb:"message",v:m.textContent},"*")}).observe(m,{childList:true,characterData:true,subtree:true});
document.addEventListener("click",function(e){if(e.target.closest("#add-btn"))parent.postMessage({bb:"click"},"*")},true)});
function placeBugs(){var MK=window.__MK||[];document.querySelectorAll(".bbug").forEach(function(b){b.remove()});
MK.forEach(function(k,i){var el=document.querySelector(k.sel);if(!el)return;var r=el.getBoundingClientRect();var b=document.createElement("button");
b.className="bbug"+(k.splat?" splat":"")+(k.active?" act":"");b.textContent=k.splat?"💥":(i%3===2?"🪲":"🐞");b.setAttribute("aria-label","Inspect this bug");
var x=r.left+scrollX+r.width*k.ax-17,y=r.top+scrollY+r.height*k.ay-17;b.style.left=Math.max(2,Math.min(innerWidth-38,x))+"px";b.style.top=Math.max(2,y)+"px";b.style.animationDelay=(i*.17)+"s";
b.onclick=function(e){e.preventDefault();e.stopPropagation();parent.postMessage({bb:"inspect",id:k.id},"*")};document.body.appendChild(b)})}
addEventListener("load",placeBugs);addEventListener("resize",placeBugs);`;
const BUG_CSS = `.bbug{position:absolute;z-index:9;width:34px;height:34px;border:0;background:rgba(255,255,255,.92);border-radius:50%;font-size:19px;line-height:34px;padding:0;cursor:pointer;box-shadow:0 3px 10px rgba(6,26,58,.35);animation:wig 1.1s ease-in-out infinite}
.bbug:hover{transform:scale(1.15)}.bbug.act{box-shadow:0 0 0 4px #f6c453,0 3px 10px rgba(6,26,58,.35)}
.bbug.splat{animation:spl .8s forwards;pointer-events:none;background:none;box-shadow:none;font-size:30px}
@keyframes wig{0%,100%{rotate:-14deg}50%{rotate:14deg}}@keyframes spl{0%{scale:.6;opacity:1}40%{scale:1.7}100%{scale:2.2;opacity:0}}
.plus1{position:absolute;z-index:9;font:900 22px Nunito,sans-serif;color:#16a34a;text-shadow:0 2px 0 #fff;animation:up .9s forwards;pointer-events:none}
@keyframes up{to{transform:translateY(-46px);opacity:0}}
#message:not(:empty){animation:pop .5s}@keyframes pop{0%{transform:scale(.3)}70%{transform:scale(1.25)}100%{transform:scale(1)}}`;
// opts: extraCss, markers: [{id, sel, ax, ay, active, splat}]
export function appPage(set, fixed, opts = {}) {
  if (typeof opts === "string") opts = { extraCss: opts };
  const v = values(set, fixed);
  v.__cardQ = set.s1.includes("selId") ? "selId" : "selClass";
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Quizmas Score Counter</title>
<style>${BASE_CSS}\n${BUG_CSS}\n${appCss(v)}${opts.extraCss || ""}</style><script>window.__MK=${JSON.stringify(opts.markers || [])};${HARNESS}<\/script></head><body>
${appHtml(set)}
<script>
${appJs(v, set)}
<\/script></body></html>`;
}
// The script with a token in place of each unfixed bug in `show` (used to draw 🐞 in the code view).
export function jsWithTokens(set, fixed, show) {
  const v = values(set, fixed);
  for (const id of show) if (fixed[id] == null) v[id] = "\u0001" + id + "\u0001";
  return appJs(v, set);
}
// What students see in the Code view.
export function codeFiles(set, fixed) {
  const v = values(set, fixed);
  v.__cardQ = set.s1.includes("selId") ? "selId" : "selClass";
  return { html: appHtml(set), css: appCss(v), js: appJs(v, set) };
}
