# Quality

[Español](Calidad.md) · **English**

One command runs every check and stops at the first failure:

```bash
npm run calidad
```

GitHub Actions runs the same thing in two parallel jobs, `calidad.mjs web` and `calidad.mjs taller`. The `main` branch is protected: it only changes through a pull request with both of them green.

| Check | Web | Server | Fails if |
|---|---|---|---|
| Types | strict `tsc` | `-Xlint:all -Werror` | there is an error or a warning |
| Complexity | ESLint | PMD | a function goes over 9 |
| Tests | Vitest | JUnit with real containers | one fails |
| CRAP | `crap.mjs web` | `crap.mjs taller` | a function reaches 10 |
| Duplication | jscpd | CPD | a block is repeated |
| Mutation | Stryker | PIT | a change survives |

## Why mutation testing and not just coverage

Coverage tells which lines ran, not whether a test would notice a bug in them. Mutation testing changes the code on purpose, for example a `+` into a `-`, and requires a test to fail.

A real case: with over 99% of lines covered, a sign change in the code that places the city's buildings went unnoticed. No test had more than four technologies, which is when the second street starts. That test was added.

Mutation applies to the pure rules (`dominio` and `veredicto`). *Trade-off:* a few minutes per run.

## CRAP

`CRAP = c² × (1 − coverage)³ + c`, where `c` is complexity. Fully covered code scores its complexity; an untested function with three paths already scores 12 and does not pass.

## The challenges are tested too

One test goes through every challenge and requires each solution to pass and each starting code not to.

## What they do not cover

- Looks and 3D drawing: tests use a fake renderer, and these are checked in the browser.
- Similar functions that are not literal copies.
- Lessons that mention tools that were not run; the lesson itself says so.
