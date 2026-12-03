// Bug Busters · marking. CSS selector 25 · Box model / flexbox 20 · JS variables & conditions 20 · DOM event & update 25 · Test & safe AI 10.
import { BUGS } from "./bugs.js";
const r1 = (v) => Math.round(v * 10) / 10;
const mean = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 1);
export const BUCKETS = { sel: 25, box: 20, js: 20, dom: 25 };

// tries: { bugId: wrong taps before the right one } (2 or more, or not reached = no marks)
export function bucketScores(set, tries) {
  const out = {};
  for (const [bk, max] of Object.entries(BUCKETS)) {
    const ids = [...set.s1, ...set.s2].filter((id) => BUGS[id].bucket === bk);
    const per = ids.map((id) => (tries[id] === 0 ? 1 : tries[id] === 1 ? 0.5 : 0));
    out[bk] = r1(max * mean(per));
  }
  return out;
}
// test: reached the target; ctcr: share of prompt pieces in the right place (null if not in this band); safety: share judged right
export function scoreTestAi(test, ctcr, safety) {
  const ai = ctcr == null ? 6 * safety : 3 * ctcr + 3 * safety;
  return r1((test ? 4 : 0) + ai);
}
export function level(score) {
  if (score >= 90) return "Master Bug Buster";
  if (score >= 75) return "Pro Bug Buster";
  if (score >= 55) return "Rising Bug Buster";
  if (score >= 35) return "Junior Bug Buster";
  return "Keep Debugging";
}
const FEEDBACK = {
  sel: ["Sharp selectors: you know your tags, .classes and #ids.", "Check the HTML before you write a selector: a dot (.) picks a class, a hash (#) picks an id, and a plain name picks a tag."],
  box: ["Great layout skills: padding, margin and flexbox all in the right place.", "Padding is space inside the border, margin is space outside. For rows, use display: flex with justify-content and align-items."],
  js: ["Solid JavaScript: your variables and conditions are spot on.", "Use let for values that change and const for ones that don't; put text in quotes; read comparison signs like >= carefully."],
  dom: ["You've got the DOM workflow: select, listen, update.", "Remember the three DOM steps: select the element (querySelector), listen for an event (addEventListener \"click\"), then update the page (textContent)."],
  test: ["Smart and safe: you tested your fix and used AI the right way.", "Always test your fix by using the app, write AI prompts as Context, Task, Constraints, Result, and never share keys or personal details."],
};
export function feedback(parts) {
  const e = Object.entries(parts).sort((a, b) => b[1] - a[1]);
  const [bk, bv] = e[0], [wk, wv] = e[e.length - 1];
  return {
    good: bv >= 0.5 ? FEEDBACK[bk][0] : "You took on the bug hunt. Every developer debugs!",
    work: wv >= 0.95 ? "Bug-free! Next, try adding a reset button to the app yourself." : FEEDBACK[wk][1],
  };
}
