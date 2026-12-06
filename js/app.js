// Bug Busters: Rescue the Web App · game flow, debugging lab and results.
import { startSnow } from "./snow.js";
import * as audio from "./audio.js";
import { burst, confetti } from "./fx.js";
import { attemptsSoFar, registerAttempt, saveResult, flush, normaliseId } from "./storage.js";
import { renderGradePicker, bandOf, timeFactor, gradeById } from "./grades.js";
import { SETTINGS } from "./bands.js";
import { BUGS, CTCR, SAFETY } from "./bugs.js";
import { appPage, codeFiles, jsWithTokens } from "./model.js";
import * as SC from "./scoring.js";

const CFG = window.BB_CONFIG;
const PARAMS = new URLSearchParams(location.search);
const FAST = PARAMS.get("fast") === "1";
const gsap = window.gsap;
const $ = (id) => document.getElementById(id);
const sfx = audio.sfx;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const S = {
  player: null, grade: null, band: null, set: null, attempt: 0, official: true, stage: 0,
  fixed: {}, tries: {}, test: false, clicks: 0, ctcr: {}, ctcrChecked: false, ctcrScore: null, safety: {}, safetyItems: [],
  startedAt: 0, result: null,
};
window.__BB = S; // used by automated tests
const B = () => S.set;
const stageTime = (n) => (FAST ? 8 : Math.round(B().time[n] * timeFactor(S.grade)));
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escA = (s) => esc(s).replace(/"/g, "&quot;");

// ---------------------------------------------------------------- basics
let current = "loader";
function show(id) {
  const from = $(current), to = $(id);
  if (from === to) return;
  gsap.to(from, { opacity: 0, duration: 0.25, onComplete: () => { from.classList.remove("active"); from.style.opacity = ""; } });
  to.classList.add("active");
  gsap.fromTo(to, { opacity: 0 }, { opacity: 1, duration: 0.35, delay: 0.15 });
  current = id;
  $("snow").style.display = id === "game" ? "none" : "";
}
let toastTimer;
function toast(msg, ms = 2400) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), ms);
}
function highlight(code, lang) {
  let h = esc(code);
  if (lang === "html") return h.replace(/(&lt;\/?)([a-zA-Z0-9]+)([^&]*?)(&gt;)/g, (m, o, t, r, c) => `<span class="tk-tag">${o}${t}</span>${r.replace(/([a-z-]+)(=)("[^"]*")/g, '<span class="tk-attr">$1</span>$2<span class="tk-val">$3</span>')}<span class="tk-tag">${c}</span>`);
  if (lang === "css") return h.replace(/^([^\s{][^{]*)\{/gm, '<span class="tk-tag">$1</span>{').replace(/([a-z-]+):/g, '<span class="tk-attr">$1</span>:');
  return h.replace(/("[^"]*")/g, '<span class="tk-val">$1</span>').replace(/\b(let|const|function|if|for|return)\b/g, '<span class="tk-tag">$1</span>');
}

// ---------------------------------------------------------------- loader
async function runLoader() {
  const fill = document.querySelector(".loader-fill"), bar = document.querySelector(".loader-bar");
  const words = ["Starting the bug scanner…", "Checking the CSS…", "Reading the JavaScript…", "Bugs found! Ready…"];
  const start = performance.now();
  let real = 0;
  const fonts = ["20px Bungee", "800 20px 'Baloo 2'", "700 20px 'Baloo 2'", "700 20px Nunito", "800 20px Nunito"];
  Promise.all(fonts.map((f) => document.fonts.load(f).catch(() => {}))).then(() => { real = 1; });
  await new Promise((resolve) => {
    let shown = 0;
    const step = () => {
      const tf = Math.min(1, (performance.now() - start) / CFG.LOADER_MIN_MS);
      shown = Math.min(Math.min(real, tf), shown + 0.02);
      const pct = Math.round(shown * 100);
      fill.style.width = pct + "%";
      bar.setAttribute("aria-valuenow", pct);
      $("loaderPct").textContent = pct + "%";
      $("loaderText").textContent = words[Math.min(words.length - 1, Math.floor(shown * words.length))];
      if (shown >= 0.999 && tf >= 1) return resolve();
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
  await gsap.to(".loader-card", { scale: 1.08, opacity: 0, duration: 0.4 });
}

// ---------------------------------------------------------------- intro: squash the bugs
function showIntro() {
  show("intro");
  const demo = SETTINGS.designer;
  $("introFrame").srcdoc = appPage(demo, {}, { extraCss: "body{zoom:.8}" });
  const layer = $("bugLayer");
  const bugs = [];
  for (let i = 0; i < 6; i++) {
    const b = document.createElement("span");
    b.textContent = i % 3 === 2 ? "🪲" : "🐞";
    layer.appendChild(b);
    bugs.push(b);
    gsap.set(b, { left: 20 + Math.random() * 80 + "%", top: 18 + Math.random() * 70 + "%", xPercent: -50, yPercent: -50 });
    if (!reduceMotion) {
      const crawl = () => gsap.to(b, { left: 8 + Math.random() * 84 + "%", top: 15 + Math.random() * 75 + "%", rotation: Math.random() * 360, duration: 1.6 + Math.random() * 1.4, ease: "sine.inOut", onComplete: crawl });
      crawl();
    }
  }
  let started = false;
  const go = async () => {
    if (started) return;
    started = true;
    audio.unlock();
    $("squashBtn").hidden = true;
    $("labLabel").textContent = "Squash!";
    for (const b of bugs) {
      gsap.killTweensOf(b);
      b.textContent = "💥";
      sfx.pop();
      gsap.fromTo(b, { scale: 1.6 }, { scale: 0, duration: 0.35, ease: "back.in(2)" });
      await new Promise((r) => setTimeout(r, 170));
    }
    const fixed = Object.fromEntries([...demo.s1, ...demo.s2].map((id) => [id, BUGS[id].answer]));
    $("introFrame").srcdoc = appPage(demo, fixed, { extraCss: "body{zoom:.8}" });
    $("labLabel").textContent = "Let's fix it for real!";
    sfx.chime();
    await new Promise((r) => setTimeout(r, 1300));
    await gsap.to("#labWrap", { opacity: 0, duration: 0.35 });
    $("labWrap").hidden = true;
    $("introInner").hidden = false;
    gsap.from(".title span", { scale: 0.2, opacity: 0, duration: 0.6, stagger: 0.15, ease: "back.out(2)" });
    gsap.from(".objective, .steps-mini li", { y: 16, opacity: 0, duration: 0.35, stagger: 0.08, delay: 0.35 });
    gsap.from("#startBtn", { scale: 0, duration: 0.45, delay: 0.8, ease: "back.out(2.2)" });
    sfx.fanfare();
    audio.startMusic();
  };
  $("labWrap").addEventListener("pointerdown", go, { once: true });
  $("squashBtn").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") go(); });
}

// ---------------------------------------------------------------- entry
function setupEntry() {
  const form = $("entryForm"), err = $("entryError"), note = $("attemptNote");
  renderGradePicker($("gradePicker"), null, (g) => {
    S.grade = g;
    S.band = bandOf(g);
    err.textContent = "";
    $("bandNote").innerHTML = `${g.label}: <span class="band-stars">${"★".repeat(S.band.stars)}${"☆".repeat(4 - S.band.stars)}</span> ${S.band.name} level`;
    sfx.pop();
  });
  $("quizmasId").addEventListener("input", () => { note.textContent = ""; $("entryBtn").textContent = "Continue"; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("playerName").value.trim().replace(/\s+/g, " ");
    const id = normaliseId($("quizmasId").value);
    if (name.length < 2) { err.textContent = "Please enter your name."; sfx.wrong(); return; }
    if (!/^[A-Z0-9-]{3,20}$/.test(id)) { err.textContent = "Please enter your Quizmas ID (letters, numbers and dashes)."; sfx.wrong(); return; }
    if (!S.grade) { err.textContent = "Please choose your class."; sfx.wrong(); return; }
    err.textContent = "";
    if (attemptsSoFar(id) > 0 && !note.textContent) {
      note.textContent = "You've already played this game, so this round is practice. Your first score stays as your official score.";
      $("entryBtn").textContent = "Play a practice round";
      return;
    }
    S.player = { name, id };
    sfx.pop();
    startGame();
  });
}

// ---------------------------------------------------------------- game set-up
function startGame() {
  S.attempt = registerAttempt(S.player.id);
  S.official = S.attempt === 1;
  S.set = SETTINGS[S.band.key];
  S.fixed = {};
  S.tries = {};
  S.auto = {};
  S.active = null;
  S.splat = null;
  S.streak = 0;
  S.bestStreak = 0;
  S.points = 0;
  S.test = false;
  S.clicks = 0;
  S.ctcr = {};
  S.ctcrChecked = false;
  S.ctcrScore = null;
  S.ctcrOrder = null;
  S.safety = {};
  S.safetyItems = shuffle(SAFETY.slice(0, B().safety));
  S.startedAt = performance.now();
  audio.stopMusic();
  $("bandTag").innerHTML = `${S.grade.label} · ${S.band.name} <span class="band-stars">${"★".repeat(S.band.stars)}</span>`;
  show("game");
  setTimeout(stage1, 120);
}

// ---------------------------------------------------------------- the live app
let codeMode = false;
function markers() {
  if (S.stage !== 1) return [];
  const list = B().s1.filter((id) => S.fixed[id] == null).map((id) => ({ id, ...BUGS[id].target, active: S.active === id }));
  if (S.splat) list.push({ id: S.splat, ...BUGS[S.splat].target, splat: true });
  return list;
}
function refreshFrame(flash = true) {
  $("frame").srcdoc = appPage(B(), S.fixed, { markers: markers() });
  setConsole(null);
  if (codeMode) {
    const f = codeFiles(B(), S.fixed);
    $("codeView").innerHTML = `<span class="tk-com">&lt;!-- index.html --&gt;</span>\n${highlight(f.html, "html")}\n\n<span class="tk-com">/* style.css */</span>\n${highlight(f.css, "css")}\n\n<span class="tk-com">// script.js</span>\n${highlight(f.js, "js")}`;
  }
  if (flash) { const v = document.querySelector("#browser .br-view"); v.classList.remove("flash-frame"); void v.offsetWidth; v.classList.add("flash-frame"); }
}
// The console only matters once students work on the JavaScript (Stage 2), and it speaks plainly.
function friendly(msg) {
  const m = String(msg);
  if (/null/.test(m)) return "The script can't find the button on the page.";
  if (/not a function/.test(m)) return "The script uses a command that doesn't exist.";
  if (/constant/.test(m)) return "The script tried to change a const variable.";
  return "The script stopped with an error.";
}
function setConsole(msg) {
  const c = $("console");
  c.hidden = S.stage < 2;
  c.classList.toggle("err", !!msg);
  $("consoleText").innerHTML = msg ? `🐞 ${esc(friendly(msg))} <small>${esc(msg)}</small>` : "✔ No errors";
}
$("viewBtn").addEventListener("click", () => {
  codeMode = !codeMode;
  $("viewBtn").setAttribute("aria-pressed", String(codeMode));
  $("viewBtn").textContent = codeMode ? "👁 App" : "</> Code";
  $("codeView").hidden = !codeMode;
  refreshFrame(false);
});
$("browserToggle").addEventListener("click", () => {
  const min = $("browser").classList.toggle("min");
  $("browserToggle").textContent = min ? "▴" : "▾";
});
window.addEventListener("message", (e) => {
  const d = e.data;
  if (!d || !d.bb || e.source !== $("frame").contentWindow) return;
  if (d.bb === "error" && S.stage >= 2) setConsole(d.msg);
  if (d.bb === "inspect" && S.stage === 1 && S.onInspect) S.onInspect(d.id);
  if (d.bb === "click" && S.stage === 3) S.clicks++;
  if (d.bb === "score" && S.stage === 3) S.onScore && S.onScore(d.v);
  if (d.bb === "message" && S.stage === 3 && d.v) S.onWin && S.onWin(d.v);
});

// ---------------------------------------------------------------- drag (mouse and touch) with tap as a fallback
// Elements with data-drag can be dragged onto elements with data-dropzone.
let dragH = null;
function startDrag(e, el, onDrop, onTap) {
  e.preventDefault();
  audio.unlock();
  const sx = e.clientX, sy = e.clientY, r0 = el.getBoundingClientRect();
  let ghost = null, moved = false, zone = null;
  const mv = (ev) => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 7) return;
    if (!moved) {
      moved = true;
      ghost = el.cloneNode(true);
      ghost.classList.add("ghost");
      ghost.style.width = r0.width + "px";
      document.body.appendChild(ghost);
      el.classList.add("lifted");
    }
    ghost.style.left = ev.clientX - r0.width / 2 + "px";
    ghost.style.top = ev.clientY - r0.height / 2 + "px";
    document.querySelectorAll(".hot").forEach((x) => x.classList.remove("hot"));
    const under = document.elementFromPoint(ev.clientX, ev.clientY);
    zone = under && under.closest("[data-dropzone]");
    if (zone) zone.classList.add("hot");
    const sc = $("benchBody"), br = sc.getBoundingClientRect();
    if (ev.clientY < br.top + 30) sc.scrollTop -= 8; else if (ev.clientY > br.bottom - 30) sc.scrollTop += 8;
  };
  const up = () => {
    window.removeEventListener("pointermove", mv);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
    document.querySelectorAll(".hot").forEach((x) => x.classList.remove("hot"));
    el.classList.remove("lifted");
    if (!moved) { onTap && onTap(el); return; }
    const ok = zone ? onDrop(el, zone) : false;
    if (ok === false && ghost) {
      // bounce back to the tray
      gsap.to(ghost, { left: r0.left, top: r0.top, duration: 0.35, ease: "back.out(1.6)", onComplete: () => ghost.remove() });
    } else if (ghost) ghost.remove();
  };
  window.addEventListener("pointermove", mv);
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
}

// ---------------------------------------------------------------- timer and stage cards
let timerHandle = null, timeLeft = 0, timeTotal = 1, onTimeUp = null;
function startTimer(sec, cb) {
  clearInterval(timerHandle);
  timeLeft = timeTotal = sec;
  onTimeUp = cb;
  updateTimer();
  let last = performance.now();
  timerHandle = setInterval(() => {
    const now = performance.now();
    if (!document.hidden && $("stageOverlay").hidden) timeLeft -= (now - last) / 1000;
    last = now;
    updateTimer();
    if (timeLeft <= 0) { clearInterval(timerHandle); onTimeUp && onTimeUp("time"); }
  }, 200);
}
function stopTimer() { clearInterval(timerHandle); }
function updateTimer() {
  const s = Math.max(0, Math.ceil(timeLeft));
  $("timerText").textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  $("timerRing").style.strokeDashoffset = String(97.4 * (1 - Math.max(0, timeLeft) / timeTotal));
  $("timer").classList.toggle("low", timeLeft <= 10);
}
function stageCard(n, title, body, btn = "Let's go!") {
  return new Promise((resolve) => {
    const o = $("stageOverlay");
    o.innerHTML = `<div class="stage-card"><p class="sn">STAGE ${n} OF 3</p><h2>${title}</h2><p>${body}</p><button class="btn btn-gold" id="stageGo">${btn}</button></div>`;
    o.hidden = false;
    gsap.from(".stage-card", { scale: 0.7, opacity: 0, duration: 0.4, ease: "back.out(1.8)" });
    sfx.whoosh();
    $("stageGo").addEventListener("click", () => { sfx.pop(); audio.unlock(); o.hidden = true; resolve(); }, { once: true });
    setTimeout(() => $("stageGo")?.focus(), 400);
  });
}
function setStage(n, title) {
  S.stage = n;
  $("stageNum").textContent = `Stage ${n} of 3`;
  $("stageTitle").textContent = title;
}
const body = (html) => { $("benchBody").innerHTML = html; };
const actions = (html) => { $("benchActions").innerHTML = html; };

// ---------------------------------------------------------------- STAGES 1 and 2: inspect, then drag in the fix
// Stage 1: bugs crawl on the app itself; tap one to inspect it.
// Stage 2: bugs sit in the script; the DOM bugs are fixed on a wiring board (select → listen → update).
const VALUE = (id) => { const bk = BUGS[id].bucket; const n = [...B().s1, ...B().s2].filter((x) => BUGS[x].bucket === bk).length; return SC.BUCKETS[bk] / n; };
function targetsFor(n) {
  const ids = n === 1 ? B().s1 : B().s2;
  const t = ids.filter((id) => BUGS[id].bucket !== "dom").map((id) => ({ key: id, ids: [id] }));
  const dom = ids.filter((id) => BUGS[id].bucket === "dom");
  if (dom.length) t.push({ key: "dom", ids: dom });
  return t;
}
const solved = (t) => t.ids.every((id) => S.fixed[id] != null);
function snippetHtml(bug, fill, zone) {
  const parts = esc(bug.code).split("▢");
  const gap = fill != null ? `<span class="gap fixed">${esc(fill)}</span>` : `<span class="gap" ${zone ? 'data-dropzone="gap"' : ""}>drop here</span>`;
  return `${parts[0]}${gap}${parts[1] || ""}`;
}
function runStage(n, title, next) {
  setStage(n, title);
  S.active = null;
  S.splat = null;
  refreshFrame(false);
  body("");
  actions("");
  const targets = targetsFor(n);
  const total = targets.reduce((a, t) => a + t.ids.length, 0);
  return stageCard(n, title, n === 1 ? B().words.s1 : B().words.s2).then(() => {
    let done = false, busy = false, wrong = 0, revealed = false, opts = [];
    const left = () => targets.reduce((a, t) => a + t.ids.filter((id) => S.fixed[id] == null).length, 0);
    const health = () => {
      const fixed = total - left();
      return `<div class="health"><span>🐞 ${left()} bug${left() === 1 ? "" : "s"} left</span><div class="hbar"><i style="width:${(fixed / total) * 100}%"></i></div><span>App health ${Math.round((fixed / total) * 100)}%</span></div>
        ${S.streak >= 2 ? `<p class="streak">🔥 ${S.streak} first-time fixes in a row!</p>` : ""}`;
    };
    const overview = () => {
      S.active = null;
      if (n === 1) {
        const rows = targets.map((t, i) => {
          const id = t.ids[0], ok = solved(t);
          return `<button class="bug-row ${ok ? "ok" : ""}" data-open="${t.key}" ${ok ? "disabled" : ""}><span class="bi">${ok ? "✔" : "🐞"}</span><span>Bug ${i + 1} · ${BUGS[id].where}</span><span class="go">${ok ? "squashed" : "Inspect ›"}</span></button>`;
        }).join("");
        body(`${health()}<h3>🔍 Inspect the app</h3><p>Bugs are crawling over the broken parts of the app. <b>Tap a 🐞 on the app</b> (or a bug below) to inspect it, then drag in the right CSS fix.</p><div class="bug-rows">${rows}</div>`);
      } else {
        const jsIds = targets.filter((t) => t.key !== "dom").map((t) => t.key);
        const domT = targets.find((t) => t.key === "dom");
        let code = highlight(jsWithTokens(B(), S.fixed, [...jsIds, ...(domT ? domT.ids : [])]), "js");
        code = code.replace(/\u0001(\w+)\u0001/g, (m, id) => `<button class="cbug" data-open="${BUGS[id].bucket === "dom" ? "dom" : id}" aria-label="Inspect this bug">🐞</button>`);
        body(`${health()}<h3>🔍 Inspect the script</h3><p>Each 🐞 marks a broken spot in <b>script.js</b>. Tap one to inspect it. The bugs on the last lines stop the +1 button working: fix those on the wiring board.</p>
          <pre class="snippet full"><span class="file">script.js</span>${code}</pre>`);
      }
      actions(`<span class="grow"></span><span class="bench-note">${total - left()}/${total} fixed</span>`);
      if (n === 1) refreshFrame(false);
    };
    const open = (key) => {
      if (done || busy) return;
      const t = targets.find((x) => x.key === key);
      if (!t || solved(t)) return;
      S.active = key;
      wrong = 0;
      revealed = false;
      const id = t.ids.find((x) => S.fixed[x] == null);
      const bug = BUGS[id];
      opts = shuffle([bug.answer, ...bug.options.filter((o) => o !== bug.answer)].slice(0, B().maxOptions));
      let work;
      if (key === "dom") {
        const steps = t.ids.map((sid) => {
          const sb = BUGS[sid], st = S.fixed[sid] != null ? "ok" : sid === id ? "now" : "later";
          return `<div class="bstep ${st}"><small>${st === "ok" ? "✔ " : ""}${sb.step}</small><code>${st === "later" ? esc(sb.code.replace("▢", "…")) : snippetHtml(sb, S.fixed[sid], sid === id)}</code></div>`;
        }).join('<div class="wire"></div>');
        work = `<div class="board"><div class="bnode">🔘 the <b>+1 point</b> button</div><div class="wire"></div>${steps}<div class="wire"></div><div class="bnode">🔢 the <b>score</b> on screen</div></div>`;
      } else work = `<pre class="snippet"><span class="file">${bug.file}</span>${snippetHtml(bug, null, true)}</pre>`;
      body(`${health()}
        <div class="bug-report"><small>🐞 ${key === "dom" ? "The +1 button does nothing" : "Bug report"}</small><b>${esc(bug.report)}</b>${bug.clue ? `<span class="clue">${esc(bug.clue)}</span>` : ""}</div>
        ${work}
        ${B().hints && bug.hint ? `<p class="hint-line">💡 ${esc(bug.hint)}</p>` : ""}`);
      actions(`<div class="fix-dock"><p class="why" id="why"></p><p class="tray-label">Drag the right code block into the gap (or tap it):</p>
        <div class="tray">${opts.map((o) => `<button class="fblock" data-drag data-val="${escA(o)}">${esc(o)}</button>`).join("")}</div>
        <div class="dock-row"><button class="tool" id="backBtn">‹ <span>All bugs</span></button><span class="grow"></span><span class="bench-note">${total - left()}/${total} fixed</span></div></div>`);
      document.querySelector(".bstep.now")?.scrollIntoView({ block: "nearest" });
      gsap.from(".fblock", { y: 16, opacity: 0, duration: 0.3, stagger: 0.06 });
      if (n === 1) refreshFrame(false);
    };
    const tryFix = (val, blockEl) => {
      const t = targets.find((x) => x.key === S.active);
      if (!t || busy) return false;
      const id = t.ids.find((x) => S.fixed[x] == null);
      const bug = BUGS[id];
      if (val !== bug.answer) {
        wrong++;
        S.tries[id] = Math.min(2, (S.tries[id] || 0) + 1);
        S.streak = 0;
        sfx.wrong();
        if (blockEl) { blockEl.classList.add("wrong"); gsap.fromTo(blockEl, { x: -8 }, { x: 0, duration: 0.4, ease: "elastic.out(1, 0.3)" }); }
        $("why").className = "why";
        $("why").textContent = `✖ ${bug.why[val] || "That doesn't fix it."}`;
        if (wrong >= 2 && !revealed) {
          revealed = true;
          [...document.querySelectorAll(".fblock")].find((b) => b.dataset.val === bug.answer)?.classList.add("reveal");
          $("why").textContent += " The glowing block is the fix: drag it in.";
        }
        return false;
      }
      // right!
      busy = true;
      if (S.tries[id] == null) S.tries[id] = 0;
      const first = S.tries[id] === 0;
      S.streak = first ? S.streak + 1 : 0;
      S.bestStreak = Math.max(S.bestStreak, S.streak);
      S.fixed[id] = bug.answer;
      const pts = VALUE(id) * (S.tries[id] === 0 ? 1 : S.tries[id] === 1 ? 0.5 : 0);
      S.points += pts;
      sfx.chime();
      const gap = document.querySelector('[data-dropzone="gap"]');
      if (gap) {
        gap.outerHTML = `<span class="gap fixed">${esc(bug.answer)}</span>`;
        const g = document.querySelector(".gap.fixed:last-of-type") || document.querySelector(".gap.fixed");
        const r = (g || document.body).getBoundingClientRect();
        burst(r.left + r.width / 2, r.top + r.height / 2, ["💥", "✦", "🐞"], 12);
        popPoints(r.left + r.width / 2, r.top, pts);
      }
      document.querySelectorAll(".fblock").forEach((b) => { b.disabled = true; });
      $("why").className = "why ok";
      $("why").textContent = first ? "✔ Squashed! Look at the app." : "✔ Fixed! Look at the app.";
      if (n === 1) S.splat = id;
      refreshFrame();
      S.splat = null;
      setTimeout(() => {
        busy = false;
        if (left() === 0) { finish("done"); return; }
        if (!solved(t)) open(t.key); else overview();
      }, 1300);
      return true;
    };
    const finish = (why) => {
      if (done) return;
      done = true;
      stopTimer();
      S.onInspect = null;
      $("benchBody").onclick = null;
      $("benchActions").onpointerdown = null;
      $("benchActions").onclick = null;
      if (why === "time") {
        // bugs not fixed get no marks, but they are fixed so the app can be tested
        for (const t of targets) for (const id of t.ids) if (S.fixed[id] == null) { S.tries[id] = 2; S.auto[id] = true; S.fixed[id] = BUGS[id].answer; }
        S.active = null;
        refreshFrame();
        toast(n === 1 ? "Time's up! On to the JavaScript." : "Time's up! Let's test the app.");
      } else {
        sfx.fanfare();
        toast(n === 1 ? "🎉 Layout fixed! Now the JavaScript…" : "🎉 Logic fixed! Time to test.");
      }
      setTimeout(next, 1300);
    };
    S.onInspect = (id) => { sfx.pop(); open(id); };
    $("benchBody").onclick = (e) => {
      const o = e.target.closest("[data-open]");
      if (o && !o.disabled) { sfx.pop(); open(o.dataset.open); }
    };
    $("benchActions").onpointerdown = (e) => {
      const b = e.target.closest(".fblock");
      if (!b || b.disabled) return;
      startDrag(e, b, (el, zone) => (zone.dataset.dropzone === "gap" ? tryFix(el.dataset.val, el) : false), (el) => tryFix(el.dataset.val, el));
    };
    $("benchActions").onclick = (e) => { if (e.target.closest("#backBtn") && !busy) { sfx.pop(); overview(); } };
    overview();
    startTimer(stageTime(n), finish);
  });
}
function popPoints(x, y, pts) {
  const p = document.createElement("div");
  p.className = "pts-pop";
  p.textContent = pts > 0 ? `+${Math.round(pts * 10) / 10}` : "+0";
  p.style.left = x + "px";
  p.style.top = y + "px";
  document.body.appendChild(p);
  gsap.to(p, { y: -60, opacity: 0, duration: 1.1, ease: "power2.out", onComplete: () => p.remove() });
}
const stage1 = () => runStage(1, "Fix the Layout", stage2);
const stage2 = () => runStage(2, "Repair the Logic", stage3);

// ---------------------------------------------------------------- STAGE 3: test and ask smart
async function stage3() {
  setStage(3, "Test & Ask Smart");
  refreshFrame(false);
  $("browser").classList.remove("min");
  render3();
  await stageCard(3, "Test & Ask Smart", B().words.s3);
  let done = false;
  S.onScore = (v) => {
    const st = $("testStatus");
    if (st && !S.test) st.textContent = `Score: ${v} / ${B().target}`;
  };
  S.onWin = (v) => {
    if (S.test) return;
    S.test = true;
    sfx.fanfare();
    confetti($("confetti"), 1);
    const st = $("testStatus");
    if (st) { st.className = "test-status ok"; st.textContent = `✔ It works! The app says “${v}”`; }
  };
  const finish = (why) => {
    if (done) return;
    done = true;
    stopTimer();
    S.onScore = S.onWin = null;
    $("benchActions").onclick = null;
    if (why === "time") toast("Time's up!");
    setTimeout(finishGame, why === "time" ? 900 : 200);
  };
  $("benchActions").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || b.id !== "done3") return;
    const missing = (S.test ? 0 : 1) + (B().ctcr && !S.ctcrChecked ? 1 : 0) + (Object.keys(S.safety).length < S.safetyItems.length ? 1 : 0);
    if (missing && !b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Finish anyway ›"; toast("Some parts aren't finished yet."); return; }
    finish("done");
  };
  startTimer(stageTime(3), finish);
}
let ctcrSel = null;
function render3() {
  const set = B();
  const pieces = S.ctcrOrder || (S.ctcrOrder = shuffle(CTCR));
  const slotLabel = (i) => (set.ctcr === "labelled" ? `${CTCR[i].label[0]} · ${CTCR[i].label}` : `${i + 1}.`);
  const used = new Set(Object.values(S.ctcr));
  body(`<div class="test-box"><h3>1 · Test the app</h3><p style="margin:2px 0 6px;font-size:.86rem">Click <b>+1 point</b> in the app until you reach ${set.target}.</p>
      <p class="test-status ${S.test ? "ok" : ""}" id="testStatus">${S.test ? "✔ It works!" : `Score: 0 / ${set.target}`}</p></div>
    ${set.ctcr ? `<div class="ai-box"><h3>2 · Ask the AI helper smartly</h3>
      <p>${set.ctcr === "labelled" ? "A good prompt has four parts: C-T-C-R. Put each piece next to its label." : "Put these prompt pieces in the C-T-C-R order (Context, Task, Constraints, Result)."} Drag each piece into a slot (or tap the piece, then the slot).</p>
      <div class="ctcr-slots">${CTCR.map((c, i) => {
        const k = S.ctcr[i];
        const st = S.ctcrChecked && k ? (k === CTCR[i].key ? "ok" : "no") : "";
        return `<div class="cslot"><b>${slotLabel(i)}</b><div class="cdrop ${k ? "filled" : ""} ${st}" data-cslot="${i}" data-dropzone="ctcr">${k ? esc(CTCR.find((x) => x.key === k).text) : "tap to place a piece"}</div></div>`;
      }).join("")}</div>
      ${S.ctcrChecked ? `<p class="why ${S.ctcrScore === 1 ? "ok" : ""}">${S.ctcrScore === 1 ? "✔ Perfect prompt order!" : "The right order is Context → Task → Constraints → Result."}</p>` : `<div class="cpieces">${pieces.map((c) => `<button class="cpiece ${ctcrSel === c.key ? "sel" : ""} ${used.has(c.key) ? "used" : ""}" data-drag data-piece="${c.key}">${esc(c.text)}</button>`).join("")}</div>
      <button class="btn btn-sky small" id="checkCtcr" ${Object.keys(S.ctcr).length === 4 ? "" : "disabled"}>Check my prompt</button>`}</div>` : ""}
    <div class="ai-box"><h3>${set.ctcr ? "3" : "2"} · Safe or unsafe?</h3><p>Is each of these a safe way to code with AI helpers?</p>
      <div class="safety">${S.safetyItems.map((s, i) => {
        const a = S.safety[i];
        const cls = (v) => (a == null ? "" : a === v ? (v === s.safe ? "pick-ok" : "pick-no") : "");
        return `<div class="srow"><p>${esc(s.text)}</p><div class="sbtns"><button data-safe="${i}" data-v="1" class="${cls(true)}" ${a != null ? "disabled" : ""}>✅ Safe</button><button data-safe="${i}" data-v="0" class="${cls(false)}" ${a != null ? "disabled" : ""}>⛔ Unsafe</button></div>${a != null ? `<p class="swhy">${a === s.safe ? "✔" : "✖"} ${esc(s.why)}</p>` : ""}</div>`;
      }).join("")}</div></div>`);
  actions(`<span class="grow"></span><button class="btn btn-gold small" id="done3">See my score ›</button>`);
}
$("benchBody").addEventListener("click", (e) => {
  if (S.stage !== 3) return;
  const sb = e.target.closest("[data-safe]");
  if (sb) {
    const i = +sb.dataset.safe;
    if (S.safety[i] != null) return;
    S.safety[i] = sb.dataset.v === "1";
    S.safety[i] === S.safetyItems[i].safe ? sfx.chime() : sfx.wrong();
    keepScroll(render3);
    return;
  }
  if (e.target.id === "checkCtcr") {
    S.ctcrChecked = true;
    S.ctcrScore = CTCR.filter((c, i) => S.ctcr[i] === c.key).length / 4;
    S.ctcrScore === 1 ? sfx.fanfare() : sfx.wrong();
    keepScroll(render3);
  }
});
$("benchBody").addEventListener("pointerdown", (e) => {
  if (S.stage !== 3 || S.ctcrChecked) return;
  const p = e.target.closest(".cpiece");
  if (p) {
    startDrag(e, p, (el, zone) => {
      if (!zone.classList.contains("cdrop")) return false;
      const key = el.dataset.piece;
      for (const k of Object.keys(S.ctcr)) if (S.ctcr[k] === key) delete S.ctcr[k];
      S.ctcr[+zone.dataset.cslot] = key;
      ctcrSel = null;
      sfx.snap();
      setTimeout(() => keepScroll(render3), 0);
      return true;
    }, () => { ctcrSel = ctcrSel === p.dataset.piece ? null : p.dataset.piece; sfx.pop(); keepScroll(render3); });
    return;
  }
  const d = e.target.closest(".cdrop");
  if (d) {
    e.preventDefault();
    const i = +d.dataset.cslot;
    if (ctcrSel) {
      for (const k of Object.keys(S.ctcr)) if (S.ctcr[k] === ctcrSel) delete S.ctcr[k];
      S.ctcr[i] = ctcrSel;
      ctcrSel = null;
      sfx.snap();
    } else if (S.ctcr[i]) { delete S.ctcr[i]; sfx.pop(); }
    else toast("Tap a prompt piece first.");
    keepScroll(render3);
  }
});
function keepScroll(fn) { const y = $("benchBody").scrollTop; fn(); $("benchBody").scrollTop = y; }

// ---------------------------------------------------------------- results
async function finishGame() {
  stopTimer();
  const set = B();
  const bk = SC.bucketScores(set, S.tries);
  const safetyShare = S.safetyItems.length ? S.safetyItems.filter((s, i) => S.safety[i] === s.safe).length / S.safetyItems.length : 0;
  const ctcr = set.ctcr ? (S.ctcrChecked ? S.ctcrScore : 0) : null;
  const testAi = SC.scoreTestAi(S.test, ctcr, safetyShare);
  const score = Math.round(bk.sel + bk.box + bk.js + bk.dom + testAi);
  const fb = SC.feedback({ sel: bk.sel / 25, box: bk.box / 20, js: bk.js / 20, dom: bk.dom / 25, test: testAi / 10 });
  const all = [...set.s1, ...set.s2];
  const firstTry = all.filter((id) => S.tries[id] === 0).length;
  const seconds = Math.round((performance.now() - S.startedAt) / 1000);
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  S.result = {
    timestamp: new Date().toISOString(),
    name: S.player.name, quizmasId: S.player.id,
    grade: S.grade.label, gradeNumber: S.grade.n, band: S.band.name,
    game: CFG.GAME_ID, gameName: CFG.GAME_NAME,
    attempt: S.attempt, official: S.official,
    score, maxScore: 100, level: SC.level(score),
    breakdown: `${S.grade.label} (${S.band.name}) · Selectors ${bk.sel}/25 · Box model & flexbox ${bk.box}/20 · Variables & conditions ${bk.js}/20 · DOM ${bk.dom}/25 · Test & safe AI ${testAi}/10`,
    progress: `${firstTry}/${all.length} bugs fixed first time · test ${S.test ? "passed" : "not finished"}${set.ctcr ? ` · C-T-C-R ${Math.round((ctcr || 0) * 4)}/4` : ""} · safety ${Math.round(safetyShare * S.safetyItems.length)}/${S.safetyItems.length}`,
    selectorScore: bk.sel, boxScore: bk.box, jsScore: bk.js, domScore: bk.dom, testAiScore: testAi, tries: S.tries,
    totalSeconds: seconds, device: coarse ? (Math.min(screen.width, screen.height) < 700 ? "phone" : "tablet") : "computer",
    strength: fb.good, improve: fb.work,
  };
  show("results");
  $("attemptTag").textContent = `${S.official ? "OFFICIAL SCORE" : `PRACTICE ROUND ${S.attempt - 1} · NOT COUNTED`} · ${S.grade.label.toUpperCase()} · ${S.band.name.toUpperCase()} LEVEL`;
  $("levelTitle").textContent = S.result.level;
  $("resultsName").textContent = S.player.name;
  const fixedFirst = all.filter((id) => S.tries[id] === 0).length;
  $("statusLine").innerHTML = `🐞 ${all.filter((id) => !S.auto[id]).length}/${all.length} bugs squashed (${fixedFirst} first time) · 🧪 Test ${S.test ? "passed ✔" : "not finished"} · 🤖 Safe AI ${Math.round(safetyShare * S.safetyItems.length)}/${S.safetyItems.length}${set.ctcr ? ` · C-T-C-R ${Math.round((ctcr || 0) * 4)}/4` : ""}${S.bestStreak >= 2 ? ` · 🔥 best streak ${S.bestStreak}` : ""}`;
  $("fbGood").textContent = fb.good;
  $("fbWork").textContent = fb.work;
  const rows = [["CSS selectors", bk.sel, 25], ["Box model & flexbox", bk.box, 20], ["Variables & conditions", bk.js, 20], ["DOM event & update", bk.dom, 25], ["Test & safe AI", testAi, 10]];
  $("bars").innerHTML = rows.map(([n, v, m]) => `<li><div class="row"><span>${n}</span><span>${v} / ${m}</span></div><div class="bar"><i data-w="${(v / m) * 100}"></i></div></li>`).join("");
  setTimeout(() => document.querySelectorAll(".bars i").forEach((i) => { i.style.width = i.dataset.w + "%"; }), 400);
  const c = { v: 0 };
  $("scoreNum").textContent = "0";
  gsap.to(c, { v: score, duration: 1.4, delay: 0.4, ease: "power2.out", onUpdate: () => { $("scoreNum").textContent = Math.round(c.v); }, onComplete: () => sfx.fanfare() });
  gsap.from(".trophy", { scale: 0, rotation: -30, duration: 0.6, delay: 0.3, ease: "back.out(2.5)" });
  if (score >= 55) setTimeout(() => confetti($("confetti"), 3), 700);
  $("saveStatus").className = "save-status";
  $("saveStatus").textContent = "Saving your score…";
  const st = await saveResult(S.result);
  $("saveStatus").classList.toggle("ok", st === "sent");
  $("saveStatus").textContent = st === "sent" ? (S.official ? "✓ Official score saved to Quizmas." : "✓ Practice round saved (your official score doesn't change).") : st === "queued" ? "✓ Score saved on this device. It will be sent to Quizmas automatically." : "✓ Saved on this device. It will upload when you're back online.";
}

// ---------------------------------------------------------------- boot
function boot() {
  startSnow($("snow"));
  setupEntry();
  $("startBtn").addEventListener("click", () => { audio.unlock(); sfx.pop(); show("entry"); setTimeout(() => $("playerName").focus(), 450); });
  $("againBtn").addEventListener("click", () => {
    sfx.pop();
    S.ctcrOrder = null;
    $("entryBtn").textContent = "Play a practice round";
    $("attemptNote").textContent = "This round is practice. Your first score stays as your official score.";
    show("entry");
  });
  $("muteBtn").addEventListener("click", () => {
    const m = !audio.isMuted();
    audio.setMuted(m);
    $("muteBtn").firstChild.textContent = m ? "🔇" : "🔊";
  });
  flush();
  const skip = PARAMS.get("skip");
  if (skip) {
    const g = gradeById(skip.toUpperCase()) || gradeById("J2");
    S.grade = g;
    S.band = bandOf(g);
    S.player = { name: "Test Player", id: "TEST-" + g.id };
    $("loader").classList.remove("active");
    current = "entry";
    startGame();
    return;
  }
  runLoader().then(showIntro);
}
boot();
