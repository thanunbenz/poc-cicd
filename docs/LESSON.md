# CI/CD Lesson

A hands-on lesson to learn CI/CD with GitHub Actions.

## What is CI/CD

| Term | Meaning | Goal |
|------|---------|------|
| CI (Continuous Integration) | Every push runs build + tests automatically | Catch bugs early |
| CD (Continuous Delivery) | Every passing build is ready to deploy | Always shippable |
| CD (Continuous Deployment) | Every passing build deploys automatically | Zero manual steps |

Core idea: automate everything between `git push` and "running in production".

---

## The Pipeline

```
push code -> checkout -> install -> lint -> test -> build -> deploy
             \________________ CI ________________/  \__ CD __/
```

A pipeline is a set of stages. If any stage fails, the pipeline stops.

---

## Lesson 1: Your First Workflow

GitHub Actions reads YAML files from `.github/workflows/`.

```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]   # when to run

jobs:
  test:
    runs-on: ubuntu-latest # the machine
    steps:
      - uses: actions/checkout@v4   # get your code
      - run: echo "Hello CI/CD"     # a command
```

Key concepts:

| Concept | What it is |
|---------|-----------|
| `on` | Trigger event (push, PR, schedule, manual) |
| `jobs` | Independent units, run in parallel by default |
| `steps` | Sequential commands inside a job |
| `uses` | A reusable action from the marketplace |
| `run` | A shell command |

---

## Lesson 2: A Real Test Pipeline (Node example)

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci          # clean install
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

Same idea for Rust:

```yaml
      - uses: actions/checkout@v4
      - uses: dtolnay/rust-toolchain@stable
      - run: cargo fmt --check
      - run: cargo clippy -- -D warnings
      - run: cargo test
      - run: cargo build --release
```

---

## Lesson 3: Sequencing Jobs

By default jobs run in parallel. Use `needs` to chain them.

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: echo "running tests"

  deploy:
    needs: test            # only runs if test passes
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'  # only on main
    steps:
      - run: echo "deploying"
```

---

## Lesson 4: Secrets

Never commit passwords or tokens. Store them in
`Settings > Secrets and variables > Actions`, then read them:

```yaml
      - run: ./deploy.sh
        env:
          API_KEY: ${{ secrets.API_KEY }}
```

---

## Lesson 5: Matrix Builds

Test across many versions at once.

```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        node: [18, 20, 22]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ matrix.node }}
      - run: npm ci && npm test
```

This runs 3 parallel jobs, one per version.

---

## Common Patterns

| Want to... | Use |
|-----------|-----|
| Run on a schedule | `on: schedule: - cron: '0 0 * * *'` |
| Run manually | `on: workflow_dispatch` |
| Speed up installs | `cache: npm` or `actions/cache` |
| Share build output | `actions/upload-artifact` + `download-artifact` |
| Stop wasted runs | `concurrency:` to cancel old runs |
| Reuse a workflow | `uses: ./.github/workflows/x.yml` |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Workflow doesn't run | Check file is in `.github/workflows/` and `on:` matches event |
| "command not found" | Add a setup step (setup-node, setup-python, etc.) |
| Deploy runs on every branch | Add `if: github.ref == 'refs/heads/main'` |
| Secret is empty | Confirm name matches exactly, secrets are case-sensitive |
| Slow pipeline | Add caching, run independent jobs in parallel |

---

## Exercises

1. Create `.github/workflows/ci.yml` that prints "hello" on every push.
2. Add a job that runs your test command.
3. Add a `deploy` job with `needs: test` that runs only on `main`.
4. Add a matrix to test two language versions.
5. Add a secret and print a step that uses it (mask the value).

---

## Mental Model

- A workflow is a YAML file triggered by an event.
- It contains jobs (parallel) made of steps (sequential).
- CI = run tests on every change.
- CD = deploy automatically when tests pass.
- Keep pipelines fast, fail early, and never commit secrets.
