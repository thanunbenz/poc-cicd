# poc-cicd

A tiny project to learn CI/CD. A calculator module with tests, wired to a
GitHub Actions pipeline.

## Structure

```
.
├── src/
│   ├── calculator.js   # the code under test
│   └── index.js        # demo entry point (npm start)
├── test/
│   └── calculator.test.js
├── .github/workflows/
│   └── ci.yml          # the CI/CD pipeline
├── package.json
└── LESSON.md           # the CI/CD lesson
```

## Run locally

```bash
npm run lint    # syntax check
npm test        # run tests (node:test, no dependencies)
npm run build   # no-op build for this POC
npm start       # run the demo
```

## How CI/CD works here

1. Push to GitHub.
2. `.github/workflows/ci.yml` triggers on push and pull request.
3. The `test` job runs lint + test + build on Node 20 and 22 (matrix).
4. If tests pass on `main`, the `deploy` job runs.

Watch it run in the repo's **Actions** tab.

## Try it: break the pipeline on purpose

Change a test to expect the wrong value, push, and watch the pipeline turn red.
Fix it, push again, watch it go green. That feedback loop is the whole point of CI.

See [LESSON.md](LESSON.md) for the full walkthrough.
