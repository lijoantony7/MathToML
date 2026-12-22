# Beginner experience review

**Human usability study pending.** No first-time learner was available for this review. There are no participant results, completion rates or claims of comprehension. Automated checks cover software behaviour only.

## Checks performed

| Check | Observed result |
| --- | --- |
| Production build and unit tests | Build succeeded. All 81 tests passed, including 21 new course checks. |
| Chromium at 360 × 820 and 1280 × 820 | Walked all 16 stories at both widths. Each opened with a hidden answer. Revealing, hiding, stepping forward, changing a value, switching to maths and Python and resetting worked. The measured pages stayed within the viewport width. |
| Word help | Searched for “weight” and opened the definition. |
| Keyboard and resume | Activated the first lesson and changed a value with Enter. Reloading restored the step and value. The catalogue continued to that experiment. |
| Completion | Completed 16 of 16, cancelled a reset, then confirmed a reset and observed 0 of 16. |
| axe-core 4.14.1 | No automated violations reported on the sampled Home, catalogue, first reveal, first Python experiment with word help, and graph activity at both widths. This is a sample, not an accessibility certification. |
| Python examples | Ran the displayed snippets independently in Python across all 157 supported input settings and compared the outputs with expected results. |

Recheck on real phones, with a screen reader and with learners who have never read a graph. Browser viewport checks cannot substitute for those sessions.

## Short volunteer session

Use a fresh browser profile with no personal history. Invite a person who has never studied machine learning. Explain that the app is being tested and they can stop at any point. Ask permission before taking anonymous notes. Do not record names, contact details or private screen content.

1. **Start unaided.** From Home, ask “Where would you start if you’d never coded?” Watch the first choice. Avoid pointing to controls.
2. **Make a guess.** Ask them to open the cinema story. “What might four tickets cost? You can just think about it.” Let them find the explanation or skip it.
3. **Change an order.** Ask for a bill for five tickets. “What changed? What stayed the same?” Look for £11 and a single £1 fee. Let the learner explain in ordinary words.
4. **Find help.** Ask “What does the word weight mean here?” Observe where they look. Ask them to try a different explanation and return to the same order.
5. **Return later.** Close and reopen the course in the same browser. Ask them to return to their five-ticket experiment.
6. **Apply the idea elsewhere.** Before revealing the bike hire answer, ask how much four hours might cost and why. Listen for £14, a £3 hourly change and a £2 fixed part. Accept reasoning in the learner’s own words.
7. **Read a graph.** In the café story, ask them to show the price of three drinks. Ask what moving right and moving up represent.
8. **Debrief.** Ask “Where did you feel lost?” and “What would you change first?” Avoid suggesting an answer.

## Blank observation sheet

Use one copy per session. Keep the answer key above out of the learner’s view.

| Task | Unaided, helped, skipped or stuck | First hesitation or confusing words | Explanation in learner’s own words | Change to try |
| --- | --- | --- | --- | --- |
| Find a starting point | | | | |
| Guess and reveal | | | | |
| Five tickets | | | | |
| Word help and optional detail | | | | |
| Resume | | | | |
| Bike hire | | | | |
| Café graph | | | | |

Record where help was needed even if the task was eventually completed. Fix the first repeated barrier, try the revised step with another beginner and record what changed before marking the human review complete.

## Invitation to copy

Could you spare five minutes to try [MathToML](https://lijoantony7.github.io/MathToML/) on your phone? No coding experience needed. Find a lesson and try it without my help. You can share your thoughts with me privately. The Feedback link opens public GitHub Issues. Afterwards, could you tell me what you learned in your own words and where you got stuck? We’re testing the website, not you.

## Reading the results

For each consenting volunteer, note the task, the first thing they tried, where help was needed, their explanation in their own words and one possible improvement. Omit personal details. Record a success only if you observed it. Recheck the same task after making a change.

For deployments with the optional feedback server, the site owner can inspect the lesson_counts table in the hosting dashboard tools. Group totals by page, kind, clarity and obstacle across UTC days. For example, review pages with repeated “I got lost” responses and compare the most common obstacles with observations. A skipped obstacle is different from “Nothing was difficult”.

Counts represent events. A person can repeat a lesson or submit multiple times, and a public endpoint can receive automated submissions. People can opt in or out midway through a lesson. Do not use these numbers as unique learners, completion rates or proof of understanding.

## Repeatable browser checks for 1.0.0-rc.1

All five scenarios passed locally in Chromium using the production build. These checks exercise software behaviour. The choices are scripted and provide no evidence of comprehension.

| Viewport width | Story | Additional check |
| --- | --- | --- |
| 320 px | AI | Reject an empty form and leave counting off |
| 360 px | Tickets | Skip the reveal and open the maths explanation |
| 390 px | Graph | Go offline, retry and verify a single saved response |
| 768 px | Experience | Resume after reload with counting reset |
| 1280 px | AI | Activate navigation buttons with Enter and leave counting off |

Each session starts in a fresh browser, changes an input, sends feedback and finishes one story. The test compares all stored totals with the expected events after each run. Finishing can automatically open the next story. An open event alone cannot show that someone read the lesson.

From the repository root, run the following after npm ci. Use a Python virtual environment for the optional browser checks.

```sh
npm run build
python -m pip install playwright
python -m playwright install chromium
python tests/beginner.py
```

Set CHROMIUM_PATH to use an existing Chromium executable. The script starts a loopback server on a temporary port, uses the real feedback handler with in-memory SQLite and discards the database on exit. It never targets the public demo.
