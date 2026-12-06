# Testing & TDD Guide

This project uses **test-driven development (TDD)**. New code is expected to arrive
with tests. This guide covers how tests are set up, how to run them, and how the
TDD workflow is enforced.

## Stack

| Layer | Tool |
|-------|------|
| Unit / integration | [Vitest](https://vitest.dev) + [React Testing Library](https://testing-library.com/docs/react-testing-library/intro/) (jsdom) |
| Coverage | `@vitest/coverage-v8` |
| End-to-end (e2e) | [Playwright](https://playwright.dev) |
| Local enforcement | Husky + lint-staged |

## Running tests

```bash
pnpm test            # Vitest in watch mode (use while developing)
pnpm test:run        # Run all unit/integration tests once
pnpm test:coverage   # Run once with a coverage report (coverage/index.html)
pnpm test:e2e        # Run Playwright e2e tests (builds + starts the app)
pnpm test:e2e:ui     # Playwright interactive UI mode
```

> **E2e tip:** by default `pnpm test:e2e` runs `next build && next start`. To run
> against a server you already have up (`pnpm dev`), the config reuses it locally —
> just start `pnpm dev` first.

## The TDD workflow (Red → Green → Refactor)

1. **Red** — write a failing test that describes the behaviour you want.
2. **Green** — write the minimum code to make it pass.
3. **Refactor** — clean up with the test as your safety net.

Work in `pnpm test` watch mode so the loop is instant.

## Where tests live

- **Unit / component tests** are co-located with the code: `foo.ts` → `foo.test.ts`,
  `Button.tsx` → `Button.test.tsx`.
- **E2e tests** live in `e2e/*.spec.ts`. Shared helpers are in `e2e/utils/`.

## How enforcement works

| Gate | When | What runs | Configured in |
|------|------|-----------|---------------|
| **pre-commit** | `git commit` | `lint-staged` → `vitest related` on staged files (fast) | `.husky/pre-commit`, `package.json` (`lint-staged`) |
| **pre-push** | `git push` | full `pnpm test:coverage` | `.husky/pre-push` |
| **CI `test` stage** | every MR + push to `main` | `unit-test` (Vitest+coverage), `patch-coverage` (diff-cover, MR-only), and `e2e-test` (Playwright) | `.gitlab-ci.yml` |

The CI `test` stage runs **before** `build`, so a failing test blocks the build and
deploy. JUnit + coverage reports show in the merge-request widget; the Playwright
HTML report is uploaded as a job artifact.

> Husky hooks are installed automatically via the `prepare` script on `pnpm install`.
> In an emergency you can bypass a hook with `git commit --no-verify` — don't make a
> habit of it; CI will still block the merge.

## Coverage ratchet

Coverage is enforced on two axes (see `vitest.config.ts` → `test.coverage.thresholds`):

- **Global floor** — a whole-repo minimum that only ever goes up. It starts near the
  current achievable level because the codebase was untested when TDD was introduced.
- **Per-directory floors** — the higher-risk, well-tested layers are held to their own
  minimums: `services/**`, `hooks/**`, and `lib/**`. The UI layers (`contexts/**`,
  `shared/**`, `components/**`) are still being backfilled and ride the global floor.

On top of those, the **`patch-coverage` CI job** (diff-cover, MR-only) fails an MR when
its newly changed lines aren't covered (`--fail-under=80`). This is the real guarantee
that new features ship tested: a global/per-dir % can stay green while a small untested
file lands, but uncovered *changed* lines fail the patch gate.

The rule going forward:

- **New / changed code ships with tests** — enforced by the patch-coverage gate, the
  per-directory floors, review, and the local hooks above.
- Raise the global and per-directory floors incrementally as coverage climbs — never
  lower them.

## Writing tests — patterns

Exemplar tests double as copy-paste templates:

- **Pure function** → `lib/utils.test.ts`
- **Service that calls `fetch`** (stub `global.fetch`) → `services/loginService.test.ts`
- **Business logic with API + store** (mock `@/lib/callApi` and the Zustand store) → `hooks/use-accounts.test.ts`
- **React component** (render with providers) → `shared/components/Button.test.tsx`

### Rendering components

Use the provider-aware helper so components get Mantine + next-intl, like in the app:

```ts
import { renderWithProviders, screen, userEvent } from "@/lib/test-utils";
```

### Never hit the network

Unit tests mock `fetch` / the service module. The default fake API URLs are set in
`vitest.setup.ts` so a real request is easy to spot.

## Writing e2e tests

- **Authenticated specs** reuse a seeded session from `e2e/auth.setup.ts` (saved to
  `e2e/.auth/user.json`). Auth in this app is `localStorage`-based (`auth_user` + `ses`),
  so the setup seeds those rather than logging in over the network on every spec.
- **Stub backends** with `blockExternalApis(page, baseURL)` (in `e2e/utils/auth.ts`),
  which returns empty JSON for any cross-origin request so pages render without hanging.
- **Unauthenticated specs** (e.g. the sign-in page) override the seeded state with
  `test.use({ storageState: { cookies: [], origins: [] } })`.

To add a flow: copy `e2e/accounts.spec.ts`, point it at the new route, and assert on
the rendered UI. For network-backed assertions, intercept the specific endpoint with
`page.route(...)` — see the documented template at the bottom of `e2e/auth.spec.ts`.

## Page guard gotcha

Pages that call `useIsLogin()` (or any hook) must start with the `"use client";` directive —
without it the page is a Server Component, and calling a client hook throws an SSR error
("This page couldn't load"). `/report` and `/settings` were missing it; both now declare
`"use client";`. Also `return null;` (not bare `return;`) from the not-logged-in branch, since
returning `undefined` from a component is itself an SSR error. Watch for both in new guarded pages.
