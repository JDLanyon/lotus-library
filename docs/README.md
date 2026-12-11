# Docs

| Document | Read it when | It is |
|---|---|---|
| [`STATUS.md`](./STATUS.md) | **first, always** | The **state**. Frozen-policy, the change cost, and the `main` vs registry version split. |
| [`HANDOFF.md`](./HANDOFF.md) | you are taking this over, or need to ship a fix | The **orientation**. What this is, the two rules, the code layout, the build-order gotcha, and what is actually outstanding. |
| [`../README.md`](../README.md) | you are installing or using it | The **usage**. Component API, props, theming contract, framework setup. |
| [`../stories/`](../stories/) | you want to *see* behaviour | The **showcase**. Interactive, and deployed at <https://lotus-library.jdlanyon.dev/>. |

**The README is the API reference.** It is ~560 lines and genuinely good — it
documents the component model, the layout boundary, the theming contract and the
adapter setup. Do not duplicate it here.

## The three facts to carry around

1. **Frozen.** Critical fixes only, 7-day approval each. See `STATUS.md` §1.
2. **`main` ≠ the published package.** `main` reads the host palette; `0.2.1`
   ships hard-coded greys. See `STATUS.md` §4.
3. **React ≡ Vue, and no colour literals in `core/theme.css`.** Both enforced by
   tests. See `HANDOFF.md` §2.

## Consumer-side

The main consumer's view — what breaks if this becomes uninstallable, and the
workarounds that belong in the host rather than here — is
`arana-united` → `docs/LOTUS-DEPENDENCY.md`.
