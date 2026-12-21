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
