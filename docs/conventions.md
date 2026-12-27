# Conventions

The tools, the rules lint enforces, CI and Renovate. What every Canja repo follows is in
`canja-backlog`'s Engineering conventions.

| Piece | Choice |
|---|---|
| Runtime and packages | Node 26 LTS, `26.x` in `package.json`'s `engines`, which every workflow that runs Node reads through setup-node's `node-version-file`; pnpm |
| Language | TypeScript, `strict` |
| Lint and format | ESLint, with typescript-eslint, and Prettier |
| Questions at a terminal | `@inquirer/prompts` |
| Tests | Vitest, with `@oclif/test` and MSW |

## Code style

| Rule | Enforced by |
|---|---|
| A command or function reads as a recipe: the steps it takes, each a well-named function that holds the work, when that reads better than the work written out | Review |
| Prettier's defaults, with a 100-character line | Prettier |
| Imports are one block with no blank lines; `#/` across folders (Node's subpath imports, mapped in `package.json`), `./` within one | `simple-import-sort`, and `no-restricted-imports` for `../` |
| Named exports only, except where the framework needs a default: oclif's commands export `default` | `import/no-default-export`, with those exceptions |
| `type`, never `interface`; no `enum`, a union of strings instead; no `any`; no `!` | typescript-eslint; `no-restricted-syntax` for `enum` |
| A choice between several cases is a `switch` over a union, checked to be exhaustive (`default: return state satisfies never`); early returns are fine | `switch-exhaustiveness-check` |
| No deprecated APIs: a dependency bump that deprecates one we use fails lint, so the migration comes with the upgrade | `@typescript-eslint/no-deprecated` |
| `async` and `await`, never `.then` chains | `promise/prefer-await-to-then` |
| A failure is never caught only to hide it; only `CanjaCommand` turns errors into what's printed | `no-empty`, and review |
| Booleans read as questions (`isSaving`, `canEdit`) | Review |
| Tests sit in `describe` blocks and use `it`, never `test` | `vitest/require-top-level-describe`, `vitest/consistent-test-it` |
| Comments only for what the code doesn't already say (see the Engineering conventions): in practice, almost none | Review |
| Code a reader follows top to bottom on first read: plain types written out, not derived; one job per file | Review |

## Rules lint enforces

- Every command extends `CanjaCommand`.
- A command never calls `process.exit`, `console.*` or `fetch`, nor sets `process.exitCode`.
- Every command has a `description` and at least one example.

The first and the last are Canja's own rules, in `eslint/canja-plugin.ts`; the first also checks that
`CanjaCommand` is imported from `#/canja-command.js`. The second is ESLint's `no-console`,
`no-restricted-properties` and `no-restricted-globals`, on `src/commands/` only.

## CI

| Workflow | Runs on | Does |
|---|---|---|
| `check` | Every pull request, and pushes to `main` | Build, the format check, lint, the type check and the tests; then packs the tool, installs the tarball globally and runs `canja --help`. `.githooks/pre-commit` runs `pnpm check`, the same format check, lint, type check and tests, before every commit |
| `commitlint` | Every pull request | Checks its commits and its title, with `commitlint.config.mjs`; `.githooks/commit-msg` runs the same locally |
| `release` | A pull request merged into an integration branch, or run by hand on one | Publishes `@cantilevr/canja-cli` to GitHub Packages at the next version, with `oclif.manifest.json`, then tags the commit `v<version>`. Nothing reaching `main` releases |
| `renovate config` | Pull requests that change `renovate.json` | `renovate-config-validator --strict` |
| `report task status` | Pull requests opened, ready for review and closed | Moves the task (see `canja-backlog`'s Development lifecycle) |

Every pull request merges only when `check` and `commitlint` pass. The workflows read
`@cantilevr` packages, such as the admin client, from GitHub Packages with `PACKAGES_READ_TOKEN`, a
classic token with `read:packages`, as canja-console does.

### The next version

- A release's version is one more than the package's highest on GitHub Packages, 0.0.1 first, whatever
  changed (`scripts/version.sh`). It says nothing about what a change breaks.
- A run publishes only when its commit is still its integration branch's head and has no `v0.0.*` tag;
  otherwise it says so, publishes nothing and succeeds. When two merges come close together, the first
  may publish nothing: the second's version holds both.
- That is checked once, just before publishing: a version that was published is always tagged. Runs wait
  for each other, one at a time.
- A rebased integration branch is released again by hand, as a merge would release it:
  `gh workflow run release.yml -f branch=<integration branch>`.
- oclif writes `oclif.manifest.json`: every command and its flags. Only CI writes it: oclif reads a local
  one in place of `dist/commands`, so it would hide every command added since.

## Renovate

Renovate reads our `@cantilevr` packages from GitHub Packages with `PACKAGES_READ_TOKEN`, an org secret
in Mend's developer portal holding a `read:packages` token, named in `renovate.json`'s `hostRules`. A
new version of one of them gets a pull request of its own as soon as it's published, outside the weekly
group of minor and patch updates; `pnpm-workspace.yaml` exempts them from pnpm's release-age wait, so
that pull request can install it.
