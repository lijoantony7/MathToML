# Contributing

Use main for stable releases and develop for integration. Branch from develop with a short name such as feature/loss-chart. Open pull requests against develop and include a summary, test results and any known limitations.

Keep calculations independent of Angular under src/engine. For every algorithm change, include a small reproducible example with expected numbers and a test. For interface changes, check keyboard navigation and narrow screens. Use synthetic data in examples. Run the test and build commands in the README before requesting review.

## Writing lessons

Start with the [beginner teaching guide](docs/teaching-guide.md). It includes a reusable outline, review checklist and guidance for observing first-time learners. See the [worked ticket lesson](docs/ticket-lesson.md) for an example.
