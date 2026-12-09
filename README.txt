BUG BUSTERS: RESCUE THE WEB APP
Quizmas Season 3 · Coding Track · Game 2 (with class levels)

WHAT IT IS
The Quizmas Score Counter app is broken. Students inspect each bug (tap the 🐞 on the app or in the code),
read the bug report, and drag the right code block into the gap. No typing.
  1. Fix the layout     – CSS selectors (tag, .class, #id), padding vs margin, flexbox (display, justify-content,
                          align-items, flex-wrap)
  2. Repair the logic   – let/const, strings, booleans, the if condition, a loop, and the DOM workflow:
                          select the button (querySelector), listen for a click (addEventListener), update the page (textContent),
                          fixed on a wiring board that connects the +1 button to the score on screen
  3. Test & ask smart   – click the real repaired app until it says Champion!, order a C-T-C-R prompt
                          (Context, Task, Constraints, Result), and judge which AI coding habits are safe or unsafe
The app on the right is real HTML, CSS and JavaScript: every fix changes it. App health, points and a first-time
streak show progress. The Console appears in Stage 2 and explains each JavaScript error in plain words.
No live AI is used; the AI questions are fixed examples.
Score out of 100: CSS selectors 25 · Box model & flexbox 20 · Variables & conditions 20 · DOM event & update 25 ·
Test & safe AI 10. Results show a level title, one strength and one tip.

CLASS LEVELS (chosen on the entry screen)
  Starter  · Basic 1–3 · 7 bugs with hints, 3 safe/unsafe questions, reach 5 points
  Explorer · Basic 4–6 · 11 bugs with hints, adds flexbox and the 3 DOM steps, C-T-C-R with labels
  Designer · JSS 1–3   · 13 bugs, no hints, adds #id selectors, justify-content and a loop, C-T-C-R in order
  Pro      · SS 1–3    · 15 bugs, no hints, adds align-items, flex-wrap, booleans and selector strings, 6 safety questions
A right fix first time earns full marks, the second try half. Older classes inside a band get slightly less time.

PUT IT ONLINE (same as the other Quizmas games)
  1. Create a new GitHub repository, e.g. quizmas-bug-busters.
  2. Upload everything inside this folder (index.html at the top level).
  3. In Netlify: Add new site → Import from GitHub → pick the repository → Deploy.
  Student link:    https://<your-site>.netlify.app/
  Staff dashboard: https://<your-site>.netlify.app/dashboard/   (password: admin – staff only)

SCORES
js/config.js already holds your Google Apps Script link, so scores go to the "Scores" tab of the same Google Sheet.
No new script code is needed. Every round counts: the scoreboard shows each student's latest score.

STAFF TEST SHORTCUT
  https://<your-site>.netlify.app/?skip=S2   jumps straight into the game as "Test Player" in SS 2
  (B1–B6, J1–J3, S1–S3). Test scores are saved with IDs starting TEST- so you can delete them.

SCOREBOARD AND CLASS (version 3)
- Students type their name and pick their class. There is no Quizmas ID.
- A student is "name + class", and the scoreboard shows each student's latest score.
- The results screen has a 🏆 Scoreboard button. It shows every position, with medals and badges.
- Projector view: open <your game link>/scoreboard/ on the big screen.
  It goes full screen, shows the top 3 on a podium and refreshes every 30 seconds.
- Staff dashboard (<your game link>/dashboard/, password from Code.gs) has switches:
  - hide or show each scoreboard;
  - reveal each Total (starts on "Results coming soon…").
- Needs Code.gs version 3 in the score sheet. See the setup guide.
