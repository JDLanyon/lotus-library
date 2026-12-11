# Handoff

For whoever inherits this repo. Read [`STATUS.md`](./STATUS.md) first — the
library is **frozen**, and the single most important fact is the version split
between `main` and the registry.

---

## 1. What this is

A small, dependency-light component library published to **GitHub Packages** as
`@jdlanyon/lotus-library`, with **React** and **Vue 3** bindings built from the
same source.

It exists so that three sites share one visual language rather than each
reimplementing cards and modals:

| Site | Framework | Entry |
|---|---|---|
| `sausytime.com` | React / Next.js | `…/react` + `…/react/next` |
| `jdlanyon.dev` | Vue / VitePress | `…/vue` |
| `arana-united` | React / Next.js | `…/react` + `…/react/next` |

**The scope is deliberately small.** It is not a design system, not a UI kit, and
not a replacement for shadcn/Radix. It ships ~16 components, one CSS token
contract, and nothing else.

## 2. The two rules that shape everything

### Rule 1 — React ≡ Vue, always

Every **public** component ships in **both** frameworks with:

- **identical prop names** (camelCase — `tabIndex`, never `tabindex`)
- **identical class names** (`lotus-btn`, `lotus-panel`, …)
- **identical behaviour**

A host must be able to move a component between a React app and a Vue app by
changing only the import.

Verified public surface (20 components, present in **both** entries):

```
Button  Card  CardGrid  Embed  Footer  Glitch  GlitchImage  GlitchLink
GlitchText  LotusIcon  Modal  Nav  Panel  PanelGrid  ProjectModal
ProjectRenderer  Tags  ThemeSwitch  Tooltip  TypeWriter
```

The only non-component export asymmetry is `GlitchHandle` (a **type**, React
only) and the Vue adapter plumbing (`createLotusAdapter`, `LotusAdapter`, `KEY`,
`ROUTER`) which has no React counterpart by design. Neither is a component.

Two `src/` file-tree asymmetries that are **by design** and must not be "fixed":

| File | Why it is one-sided |
|---|---|
| `react/theme.tsx` | React theme provider; Vue injects the same types from `src/core` instead |
| `vue/ProjectSections.vue` | Marked `(internal)` — used only by `ProjectRenderer.vue`, never exported |

The rule is about the **exported** surface, not a 1:1 file tree. If you add a
public component, add it to both `index.ts` files or it does not exist.

This is the rule most likely to be violated by a well-meaning change, because
it is invisible in a single-framework test run. `npm run typecheck` runs **both**
`tsc` and `vue-tsc` for this reason.

### Rule 2 — the library owns structure, the host owns everything else

| The library owns | The host owns |
|---|---|
| Markup and behaviour | **All colour** (`--primary`, `--secondary`, `--background`) |
| Motion and hover | **All fonts** (`--lotus-font-sans`) |
| Class names | **All layout** (grids, columns, spans) |
| A component's own box | Where that box goes |

`src/core/theme.css` must contain **no colour literals**. There is a test for
this (`src/core/theme.test.ts`) — it strips comments and asserts no `#hex`,
`rgb()` or `hsl()` anywhere in the token layer. If you find yourself adding a
fallback grey, that test will fail and it should.

Commit `77798b5` (*"derive the palette from the host instead of owning greys"*)
is the change that established this, and it is **unreleased**. Read it.

## 3. Layout of the code

```
src/
  core/            framework-agnostic. No DOM, no React, no Vue.
    theme.css        token contract — the only colour surface
    components.css   component styling (structure only)
    utils.ts         pure helpers (thumbnail resolution, etc.) — unit tested
    *.test.ts        vitest
  react/
    index.ts         public entry — the export list IS the API
    Card.tsx Panel.tsx Button.tsx Tags.tsx Modal.tsx …
    next.tsx         <LotusNextProvider> (next/link, next/image, theme bridge)
    adapter.tsx      routing abstraction
  vue/
    index.ts         public entry; Vue plugin
    *.vue            must mirror react/ props and classes 1:1
  scripts/           build helpers (fold-vue-css.mjs)
stories/           Storybook — the live showcase at lotus-library.jdlanyon.dev
app/               Next.js dev shell for Storybook, not shipped
```

**`dist/` is not committed.** It is built on publish (`npm run build:lib`) and
is in `"files"`, so only the artefact reaches the registry. The repo's build
state is therefore *not* what consumers get — see `STATUS.md` §4.

## 4. The real risk: installability, not quality

The library is published from a **personal** GitHub account, as a **public**
repository. If that account or its token access is lost, the consumers already
deployed keep working — but they **can no longer be rebuilt**, because `npm ci`
fails.

> **Note:** the repository is public, so `npm publish --access restricted` (used
> in §7) is inconsistent with the registry's current visibility. Treat that flag
> as unverified until someone confirms how the package is actually scoped.

That risk is carried by the *consumers*, not by this repo. The mitigation
belongs there (fork into a club/org account, or vendor the built `dist/` and
commit it). This repo cannot fix it from the inside; it can only avoid making it
worse.

Two things that would make it worse:

- publishing under a scope the consumers do not expect
- deleting tags or rewriting published history

Neither is likely, but both are permanent damage. Prefer a new patch version
over any history rewrite.

## 5. Getting it running

```bash
npm ci
npm run build:lib        # tsup + fold Vue scoped CSS + vue-tsc types
npm run typecheck        # tsc (React) AND vue-tsc (Vue)
npm test                 # vitest, includes --typecheck
npm run storybook        # http://localhost:6006 — the fastest way to see behaviour
```

**⚠️ Build before typecheck.** `src/react/next.tsx` imports the package by its
own published name (`@jdlanyon/lotus-library/react`) so that the Next adapter and
the main entry share one React context. That self-reference resolves through
`dist/react/index.d.ts`, which only exists after `build:lib`. On a clean
checkout, typechecking first fails with `TS2307`.

This is why `.github/workflows/publish.yml` builds before it typechecks, with a
comment saying exactly that. Do not "tidy" the order.

## 6. What is genuinely outstanding

Verified against the code, not from memory:

| Item | State | Where |
|---|---|---|
| Release `main` (host-derived palette) | ⏳ **unreleased** — 9 commits ahead of `v0.2.1` | `STATUS.md` §4 |
| README claims vs `0.2.1` behaviour | ⏳ README is true for `main`, false for the tag | `STATUS.md` §4 |
| Vue/React parity | ✅ enforced by dual typecheck | `package.json` |
| No-palette contract | ✅ enforced by test | `src/core/theme.test.ts` |
| Dependency updates | ⏳ none scheduled; frozen policy | `STATUS.md` §1 |
| Accessibility audit | ⏳ `@storybook/addon-a11y` is installed but no audit has been run | `stories/` |
| Story coverage | ⏳ gaps — see below | `stories/` |

**Story coverage gaps** (verified against `stories/*.stories.tsx`):

| Component | Story | Note |
|---|---|---|
| `CardGrid` | ❌ | only `Card` is covered, not the grid + shared modal |
| `Footer` | ⚠️ partial | covered inside `NavFooter.stories.tsx` |
| `Nav` | ⚠️ partial | covered inside `NavFooter.stories.tsx` |
| `ThemeSwitch` | ❌ | not covered |
| `ProjectRenderer` | ❌ | not covered |

Under the freeze this is **documentation, not a task** — adding stories does not
need a release (they are not published), so it is the one form of improvement
that is cheap. Do it if you are here to understand the components, not to change
them.

**Not outstanding:** new components, new props, redesigns. See `STATUS.md` §1.

## 7. Releasing (manual, by a maintainer)

There is no automated release job. From a green `main`:

```bash
git checkout main && git pull
npm version patch                 # or minor/major — commits + tags as you
npm run build:lib
npm publish --registry https://npm.pkg.github.com/ --access restricted
git push --follow-tags
```

`.github/workflows/publish.yml` also publishes on a `v*` tag push, and **fails
if the tag does not match `package.json`**. Publishing is deliberately not
triggered by a push to `main` (an earlier scaffold did exactly that and shipped
the wrong contents as `0.1.x`).

Release notes are generated from the tag by GitHub (`.github/release.yml`);
there is no committed `CHANGELOG.md`.

**After releasing, update `STATUS.md`** so the version table stays true. That is
the one doc-maintenance task this repo actually needs.

## 8. If you were asked to work on this *and* a consumer site

Work on the consumer site. This library is frozen, small, owned by an individual
account, and gives you little to show; a deployed site gives you a working
product to point at. If you need different behaviour from a component here,
the answer is almost always to override a CSS token or wrap the component in the
consumer — not to change this repo and wait a week.

See `arana-united` → `docs/LOTUS-DEPENDENCY.md` for the consumer-side view.
