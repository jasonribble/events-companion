# System Test (TypeScript)

## Prerequisites

- gh CLI with the optivem extension: `gh extension install optivem/gh-optivem`
- Docker Desktop (running)
- Node.js 22+

## Running Tests

All commands are run from the repo root. Point `GH_OPTIVEM_CONFIG` at the variant yaml at the repo root once per shell, then run the verbs without per-flag overrides:

```pwsh
$env:GH_OPTIVEM_CONFIG = "gh-optivem.yaml"
```

Bring up the system stack (real + stub) for the chosen architecture:

```bash
gh optivem system start
```

Prepare the test harness (`npm ci` + `playwright install chromium`):

```bash
gh optivem system-test setup
```

Run all latest test suites:

```bash
gh optivem system-test run
```

Run only sample tests (one per suite, fast smoke):

```bash
gh optivem system-test run --sample
```

Run a specific suite by ID:

```bash
gh optivem system-test run --suite acceptance-api
```

Rebuild container images before bringing the system up:

```bash
gh optivem system build
```

Stop the system when done:

```bash
gh optivem system stop
```

## Available Suite IDs

| ID | Description |
|----|-------------|
| `smoke-stub` | Smoke tests (stub) |
| `smoke-real` | Smoke tests (real) |
| `acceptance-api` | Acceptance tests (stub) - API channel |

`acceptance` is an alias for `acceptance-api`.

## Architecture rules

`tests/latest/architecture/architecture-rules.spec.ts` enforces structural rules
on the test kit (A1, A2, A7, A10) by inspecting the AST with `ts-morph`. It runs
as part of the `architecture-test` Playwright project.

## Legacy modules

`tests/legacy/**` holds the earlier teaching modules (mod02–mod11). They are kept
for the course but excluded from `tsconfig.json` and from every Playwright
project, so they neither compile nor run.
