// Bug Busters · every bug in the Quizmas Score Counter, the choices offered, and how a choice changes the app.
// bucket: sel = CSS selector (25) · box = box model / flexbox (20) · js = variables & conditions (20) · dom = DOM event & update (25)
// code: the snippet shown, with ▢ where the fix goes. broken = what the app uses until the bug is fixed.
export const BUGS = {
  // ---------- Stage 1: layout (CSS) ----------
  selClass: {
    stage: 1, bucket: "sel", file: "style.css",
    report: "The score card should be white with rounded corners, but the style isn't showing.",
    clue: 'The HTML is <div class="card">',
    code: "▢ {\n  background: white;\n  border-radius: 16px;\n}", answer: ".card", options: [".card", "#card", "card!"], broken: "card-box",
    why: { "#card": "# picks an id, but this div has a class.", "card!": "card! is not a valid selector." },
    hint: "A dot (.) picks a class.",
  },
  selId: {
    stage: 1, bucket: "sel", file: "style.css",
    report: "The score card should be white with rounded corners, but the style isn't showing.",
    clue: 'The HTML is <div id="score-card">',
    code: "▢ {\n  background: white;\n  border-radius: 16px;\n}", answer: "#score-card", options: ["#score-card", ".score-card", "score-card", "*score-card"], broken: ".score-card",
    why: { ".score-card": "A dot picks a class, but this div has an id.", "score-card": "Without # or . it looks for a <score-card> tag.", "*score-card": "That is not a valid selector." },
    hint: "A hash (#) picks an id.",
  },
  selTag: {
    stage: 1, bucket: "sel", file: "style.css",
    report: "Every button in the app should be gold, but the +1 button is still grey.",
    clue: 'The HTML is <button id="add-btn">',
    code: "▢ {\n  background: gold;\n}", answer: "button", options: ["button", ".button", "#button"], broken: ".button",
    why: { ".button": "There is no class called button.", "#button": "There is no element with id=\"button\"." },
    hint: "A tag name with no symbol picks every element with that tag.",
  },
  pad: {
    stage: 1, bucket: "box", file: "style.css",
    report: "The words on the +1 button are touching its edges.",
    code: "button {\n  ▢;\n}", answer: "padding: 10px 22px", options: ["padding: 10px 22px", "margin: 10px 22px", "width: 22px"], broken: "padding: 0",
    why: { "margin: 10px 22px": "Margin adds space OUTSIDE the button, not inside.", "width: 22px": "That makes the button tiny." },
    hint: "Padding is the space inside the border.",
  },
  margin: {
    stage: 1, bucket: "box", file: "style.css",
    report: "The team boxes are stuck together with no space between them.",
    code: ".team {\n  ▢;\n}", answer: "margin: 6px", options: ["margin: 6px", "padding: 6px", "font-size: 6px"], broken: "margin: 0",
    why: { "padding: 6px": "Padding adds space inside each box. They still touch.", "font-size: 6px": "That only makes the words tiny." },
    hint: "Margin is the space outside the border.",
  },
  flex: {
    stage: 1, bucket: "box", file: "style.css",
    report: "The team boxes are stacked on top of each other. They should sit side by side in a row.",
    code: ".teams {\n  ▢;\n}", answer: "display: flex", options: ["display: flex", "display: block", "text-align: left", "float: none"], broken: "display: block",
    why: { "display: block": "Block stacks things on top of each other.", "text-align: left": "That only moves text.", "float: none": "That does nothing here." },
    hint: "Flexbox puts items in a row.",
  },
  justify: {
    stage: 1, bucket: "box", file: "style.css",
    report: "The row of teams is squashed to the left. It should be centred across the card.",
    code: ".teams {\n  display: flex;\n  ▢;\n}", answer: "justify-content: center", options: ["justify-content: center", "align-items: center", "text-align: center", "margin: center"], broken: "justify-content: flex-start",
    why: { "align-items: center": "align-items works across the row (up and down), not along it.", "text-align: center": "text-align moves text inside each box, not the boxes.", "margin: center": "center is not a margin value." },
  },
  align: {
    stage: 1, bucket: "box", file: "style.css",
    report: "The team boxes have different heights and sit at the top of the row. Centre them up and down.",
    code: ".teams {\n  display: flex;\n  justify-content: center;\n  ▢;\n}", answer: "align-items: center", options: ["align-items: center", "justify-content: center", "vertical-align: middle", "line-height: center"], broken: "align-items: flex-start",
    why: { "justify-content: center": "That is already set and works along the row.", "vertical-align: middle": "vertical-align doesn't move flex items.", "line-height: center": "center is not a line-height value." },
  },
  wrap: {
    stage: 1, bucket: "box", file: "style.css",
    report: "On a small phone the four team boxes squash and spill out. Let them move onto a new line.",
    code: ".teams {\n  display: flex;\n  ▢;\n}", answer: "flex-wrap: wrap", options: ["flex-wrap: wrap", "flex-wrap: nowrap", "overflow: wrap", "display: wrap"], broken: "flex-wrap: nowrap",
    why: { "flex-wrap: nowrap": "nowrap keeps them all on one line: that's the bug.", "overflow: wrap": "wrap is not an overflow value.", "display: wrap": "wrap is not a display value." },
  },
  // ---------- Stage 2: logic (JavaScript) ----------
  varLet: {
    stage: 2, bucket: "js", file: "script.js",
    report: "Clicking +1 shows an error: “Assignment to constant variable.” The score must be able to change.",
    code: "▢ score = 0;\n…\nscore = score + 1;", answer: "let", options: ["let", "const", "score"], broken: "const",
    why: { const: "const can never change. The score needs to go up.", score: "You need a keyword to create the variable." },
    hint: "let makes a variable that can change.",
  },
  str: {
    stage: 2, bucket: "js", file: "script.js",
    report: "When you win, the message should say Champion!, but it shows the word true.",
    code: "let message = ▢;", answer: '"Champion!"', options: ['"Champion!"', "true", "10"], broken: "true",
    why: { true: "true is a boolean (yes/no), not text.", 10: "10 is a number, not text." },
    hint: "Text (a string) goes inside quotes.",
  },
  cond: {
    stage: 2, bucket: "js", file: "script.js",
    report: "The Champion! message appears after the very first click. It should only appear once the score reaches the target.",
    code: "if (score ▢ target) {\n  showMessage();\n}", answer: ">=", options: [">=", "<", "="], broken: "<",
    why: { "<": "< means less than, so it is true straight away.", "=": "A single = sets a value; it doesn't compare." },
    hint: ">= means greater than or equal to.",
  },
  loop: {
    stage: 2, bucket: "js", file: "script.js",
    report: "There should be one ⭐ for every point, but no stars ever appear.",
    code: "for (let i = 0; i ▢ score; i++) {\n  stars = stars + \"⭐\";\n}", answer: "<", options: ["<", ">", "=="], broken: ">",
    why: { ">": "i starts at 0, so 0 > score is false and the loop never runs.", "==": "== is only true when i equals score, so the loop stops at once." },
  },
  bool: {
    stage: 2, bucket: "js", file: "script.js",
    report: "The button never adds points. The game thinks it is already over.",
    code: "let gameOver = ▢;\n…\nif (gameOver) return;", answer: "false", options: ["false", '"false"', "1"], broken: '"false"',
    why: { '"false"': "\"false\" in quotes is text, and any non-empty text counts as true.", 1: "1 counts as true, so the game is over at once." },
  },
  domSel: {
    stage: 2, bucket: "dom", file: "script.js",
    report: "The script crashes: “Cannot read properties of null”. It can't find the button.",
    clue: 'The HTML is <button id="add-btn">',
    code: "const btn = document.querySelector(▢);", answer: '"#add-btn"', options: ['"#add-btn"', '"add-btn"', '".add-btn"'], broken: '"add-btn"',
    why: { '"add-btn"': "Without # it looks for an <add-btn> tag.", '".add-btn"': "A dot looks for a class, but the button has an id." },
  },
  domGet: {
    stage: 2, bucket: "dom", file: "script.js",
    report: "Step 1 of the DOM workflow: SELECT the button so the code can use it.",
    code: "const btn = document.▢(\"#add-btn\");", answer: "querySelector", options: ["querySelector", "getElement", "findButton", "select"], broken: "findButton",
    why: { getElement: "There is no getElement method.", findButton: "There is no findButton method.", select: "document.select doesn't find elements." },
    hint: "querySelector finds an element using a CSS selector.",
  },
  domEvent: {
    stage: 2, bucket: "dom", file: "script.js",
    report: "Step 2: LISTEN for an event. Clicking the button does nothing yet.",
    code: "btn.addEventListener(\"▢\", addPoint);", answer: "click", options: ["click", "press", "tap", "onclick"], broken: "press",
    why: { press: "There is no \"press\" event.", tap: "There is no \"tap\" event in the browser.", onclick: "Inside addEventListener the event is just \"click\" (no \"on\")." },
    hint: "The event for a mouse click or a finger tap is \"click\".",
  },
  domUpdate: {
    stage: 2, bucket: "dom", file: "script.js",
    report: "Step 3: UPDATE the page. The score goes up in the code, but the number on screen doesn't change.",
    code: "scoreText.▢ = score;", answer: "textContent", options: ["textContent", "value", "style", "src"], broken: "value",
    why: { value: "value is for input boxes, not a <span>.", style: "style changes the look, not the words.", src: "src is for pictures." },
    hint: "textContent changes the words inside an element.",
  },
};

// Stage 3: safe and smart AI use (fixed examples, no live AI).
export const CTCR = [
  { key: "C1", label: "Context", text: "I'm a student building a Quizmas score counter with HTML and JavaScript." },
  { key: "T", label: "Task", text: "Write a function that adds 1 point each time the button is clicked." },
  { key: "C2", label: "Constraints", text: "Use plain JavaScript only, no libraries, and keep it short." },
  { key: "R", label: "Result", text: "Give me the code with a short comment on each line." },
];
export const SAFETY = [
  { text: "Putting a secret API key inside your front-end JavaScript", safe: false, why: "Anyone can open the browser's code and copy the key." },
  { text: "Asking an AI helper to explain an error message", safe: true, why: "Great use: it helps you understand the bug." },
  { text: "Pasting your classmates' real phone numbers into an AI chat", safe: false, why: "Never share other people's personal information." },
  { text: "Testing AI-written code yourself before you use it", safe: true, why: "Always check: AI code can be wrong." },
  { text: "Using made-up sample names when you test your app", safe: true, why: "Sample data keeps real people's details private." },
  { text: "Copying AI code into your project without reading or testing it", safe: false, why: "You must understand and test code before you trust it." },
];
