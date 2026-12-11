# Status: frozen

**This library is frozen.** Read this before you plan any work in this repo.

| | |
|---|---|
| **Current state** | `main` is `0.2.1` + 8 unreleased commits (all green) |
| **In the registry** | `v0.2.1` — the tag, **not** `main` |
| **Change policy** | Critical fixes only. Each needs **7-day approval** from the author's employer. |
| **Who consumers depend on** | Internal sites only (see §3) |

---

## 1. What "frozen" means in practice

You may still:

- read the code, run Storybook, run the tests
- fix a **critical** bug (broken build, security, a consumer site that cannot
  deploy) — but see §2 first, because it is slow
- bump a dependency to clear a vulnerability
- cut a release that contains work **already merged**

You should assume you will **not**:

- add components
- add props or variants
- change visual design
- refactor for cleanliness
- improve the Storybook

Not because those are forbidden, but because each one costs **seven days** of
waiting for a declaration, and the consumers of this library are not blocked on
any of it. A consumer that needs different behaviour should adapt it in its own
repo — that is what the seams and the CSS-token contract exist for.

## 2. The cost of a change

Any change requiring a release goes through:

1. A declaration to the author's employer.
2. A **7-day** approval wait.
3. A manual release (§4) under the maintainer's own git identity.

So the decision to make any non-critical change is not "is this an improvement"
but "**is this worth a week of latency, and would I still want it if the answer
were no**". For a component library used by two personal sites, the answer is
usually no.

**Mitigation is already available.** Almost everything a consumer wants from
this library is achievable from the host:

| Consumer wants | Do it in the host |
|---|---|
| Different colours | Set `--primary` / `--secondary` / `--background`, or the `--lotus-*` tokens directly |
| Different fonts | Set `--lotus-font-sans` |
| Different grid / layout | Write the CSS; grids are explicitly the host's job |
| Extra behaviour | Wrap the component in the host |
| A component that does not exist | Build it in the host |

This is a design decision, not a limitation: it is why the library can stay
frozen.

## 3. Who depends on this, and how badly

| Consumer | Uses | Impact if this repo breaks |
|---|---|---|
| `arana-united` | React, `@jdlanyon/lotus-library/react` + `react/next` | The club's site can no longer be **rebuilt** (the deployed site keeps serving) |
| `sausytime.com` | React | Same |
| `jdlanyon.dev` | Vue | Same |

No consumer needs a *new* feature. They need the **published artefact to remain
installable**, which is a different problem from "is the library good" — see
[`HANDOFF.md`](./HANDOFF.md) §4.

## 4. The version trap (read before vendoring or installing)

**`main` and the published package are not the same code.**

```
v0.2.1 (tagged, published)          ← what consumers install
   │
   ├── 9 commits of unreleased work
   │      incl. "derive the palette from the host instead of owning greys"
   ▼
main (green, builds, unreleased)
```

Verified by building both:

| Source | `dist/lotus.css` |
|---|---|
| Installed `0.2.1` | `--lotus-primary: #111; --lotus-background: #eee;` — hard-coded greys, plus a `[data-theme="dark"]` grey block |
| Built from `main` | `--lotus-primary: var(--primary, currentColor);` etc. — reads the host palette |

Consequences:

- **`main` is strictly better** and is what the source describes. The theming
  contract in `README.md` and `src/core/theme.css` is accurate for `main` and
  **inaccurate for `0.2.1`**.
- A consumer vendoring from the registry gets the grey-palette build.
- A consumer reading the README and installing `^0.2.1` gets behaviour the README
  does not describe.

**Do not fix this by editing the docs to match the registry.** The correct
resolution is to release `main`, which makes the docs true everywhere. Until
then, state which one you mean.

## 5. If you are only here to ship a fix

```bash
git checkout main && git pull           # must be green
npm ci
npm run build:lib                       # build BEFORE typecheck (see HANDOFF.md §2)
npm run typecheck && npm test           # React + Vue
npm version patch                       # commits + tags under your identity
npm publish --registry https://npm.pkg.github.com/ --access restricted
# NOTE: the repository is public; this flag is unverified. See HANDOFF.md §4.
git push --follow-tags
```

Then update `README.md`'s [Status](#status-frozen) block so the released version
matches what is described.
