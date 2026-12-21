# MathToML v1.0.0 · Draft release notes

MathToML introduces machine learning through 16 short everyday stories. Start by guessing what will happen, change a number and explain the result. Switch to a formula or Python when you want to see how the calculation works.

- Explore six regression labs, including testing on unseen examples and choosing settings.
- Compare models in the Playground and step through training in the browser.
- Resume a lesson on the same browser, or reset progress from Learn.
- Give feedback without typing. The hosted test version can also count lesson opens and finishes if you opt in.

## Known limits

The examples are for teaching. Training scores alone cannot predict performance on new data. Python requires a browser capable of running the bundled WebAssembly runtime. Browser progress does not sync. Feedback requires a server. First-time learner testing is still pending.

## Maintainer checklist before publishing

- [x] Run the production build, 83 app tests, 3 endpoint tests and [five local browser scenarios](beginner-review.md#repeatable-browser-checks-for-100-rc1) on 1.0.0-rc.1.
- [ ] Observe a beginner on a real phone using the [review guide](beginner-review.md). Record confusing steps and retest fixes.
- [ ] Confirm the test page accepts feedback and verify the matching aggregate with the site owner. Keep automated test events out of production.
- [ ] Review the public history, author details, documentation and third-party licences. Check the MIT licence, security reporting path and contribution instructions on the default branch.
- [ ] Review PR #1 into develop. Update the package and lockfile version for the release, then review develop into main. Run the README checks on the final commit.
- [ ] Confirm repository visibility with the owner. Tag the reviewed main commit v1.0.0, publish the notes above with current limitations, then verify the repository, demo and release links while signed out.
