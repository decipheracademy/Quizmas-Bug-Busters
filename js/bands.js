// Bug Busters · what changes at each difficulty band.
// starter = Basic 1–3, explorer = Basic 4–6, designer = JSS 1–3, pro = SS 1–3.
// s1 / s2:     the bugs to fix in Stage 1 (layout) and Stage 2 (logic), in order (see bugs.js)
// maxOptions:  most fixes offered per bug; hints: show a helpful hint under each bug
// ctcr:        the prompt challenge: false (none), "labelled" (match each piece to its label) or "order" (put the pieces in order)
// safety:      how many safe / unsafe AI statements to judge
// target:      points needed in the test
export const SETTINGS = {
  starter: {
    s1: ["selClass", "pad", "margin"], s2: ["varLet", "cond", "domEvent", "domUpdate"],
    maxOptions: 3, hints: true, ctcr: false, safety: 3, target: 5, teams: 3,
    time: { 1: 100, 2: 130, 3: 110 },
    words: {
      s1: "The Quizmas Score Counter app is broken! First fix how it looks. Read each bug report, then pick the CSS fix.",
      s2: "Now fix how it works. Pick the right JavaScript for each gap so the +1 button adds points.",
      s3: "Test your app: click +1 point until you win. Then show you know how to use AI helpers safely.",
    },
  },
  explorer: {
    s1: ["selClass", "selTag", "pad", "margin", "flex"], s2: ["varLet", "str", "cond", "domGet", "domEvent", "domUpdate"],
    maxOptions: 4, hints: true, ctcr: "labelled", safety: 4, target: 5, teams: 3,
    time: { 1: 120, 2: 140, 3: 120 },
    words: {
      s1: "The Quizmas Score Counter is broken. Fix the layout: choose the right CSS selector, box-model or flexbox fix for each bug.",
      s2: "Repair the logic: variables, conditions, and the DOM steps (select the button, listen for a click, update the page).",
      s3: "Test the app until you win, then build a good AI prompt with C-T-C-R and spot the unsafe habits.",
    },
  },
  designer: {
    s1: ["selId", "selTag", "pad", "margin", "flex", "justify"], s2: ["varLet", "str", "cond", "loop", "domGet", "domEvent", "domUpdate"],
    maxOptions: 4, hints: false, ctcr: "order", safety: 4, target: 10, teams: 3,
    time: { 1: 130, 2: 150, 3: 120 },
    words: {
      s1: "Debug the layout of the Quizmas Score Counter: selectors, the box model and flexbox. Some fixes look right but aren't.",
      s2: "Debug the JavaScript: variable types, the condition, the loop and the DOM workflow. Read each bug report carefully.",
      s3: "Test the repaired app, put a C-T-C-R prompt in the right order, and judge which AI coding habits are safe.",
    },
  },
  pro: {
    s1: ["selId", "selTag", "pad", "margin", "justify", "align", "wrap"], s2: ["varLet", "str", "cond", "loop", "bool", "domSel", "domEvent", "domUpdate"],
    maxOptions: 4, hints: false, ctcr: "order", safety: 6, target: 10, teams: 4,
    time: { 1: 140, 2: 160, 3: 130 },
    words: {
      s1: "Full layout debug: selector types, padding vs margin, and flexbox alignment and wrapping. Strict marking.",
      s2: "Full logic debug: let vs const, data types, comparison and loop operators, truthy values and the DOM workflow.",
      s3: "Verify the fix by testing, order a C-T-C-R prompt, then assess six AI-assisted coding practices for safety.",
    },
  },
};
