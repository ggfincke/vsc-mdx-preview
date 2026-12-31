# Tests

This directory is reserved for the production-critical test suite that runs under `npm test`.

## Philosophy

**Only major, important tests - not exhaustive coverage**

`tests/` covers critical boundaries that would break the extension in user-visible ways:

- Security & trust boundaries
- MDX compilation entry points
- Module resolution selection
- Extension-host fetch/eval lifecycle boundaries
- Webview runtime security & module loading boundaries
- Cross-repo contract parity for shared exported metadata/constants

Non-critical tests are removed instead of moved into a second suite. There is no opt-in overflow suite for utility, UI, watcher, or dev-script coverage.

The following do **not** belong in `tests/`:

- Internal helper or cache implementation details
- UI components tested in isolation when they do not enforce a security boundary
- Utility functions w/ obvious local behavior
- Watcher-specific lifecycle minutiae
- Dev-script tests for commands already executed directly in guardrails
- Combinatorial matrix variants of a covered production contract

## Enforced Scope

`scripts/check-test-philosophy.mjs` is the source of truth for the allowed `tests/**/*.test.ts` files.

The allowlist lives in that script's `EXACT_ALLOWED` set plus its prefix rules (`tests/security/*.test.ts`, `tests/extension/handlers/*.test.ts`); `npm run check:test-philosophy` enforces it. This doc intentionally does not duplicate the list — read the script to avoid drift.

Everything else under `tests/` is out of policy and should be deleted.

## Case-Count Caps

Retained suites must stay representative. `scripts/check-test-philosophy.mjs` enforces active `it(...)` caps: a default maximum of `4`, `6` for `tests/security/*.test.ts`, and per-file overrides in its `CASE_COUNT_OVERRIDES` map. See the script for current values.

If a suite needs more than its cap, the test is too granular for `tests/`.

Do not keep out-of-policy coverage as `it.skip(...)` or `describe.skip(...)`. Remove it.

## Running Tests

Use `npm ci` to install the locked dependencies. Vitest resolves `mdx-forge` through the installed package's exports, just as the extension build does. A sibling Forge checkout has no effect.

```bash
# Run the production-critical suite
npm test

# Run the test philosophy guardrail directly
npm run check:test-philosophy

# Watch mode
npm run test:watch
```

## Packaged preview smoke test

CI runs this on every pull request, against the oldest VS Code in `engines.vscode` and the latest release.

Run on Linux with an active Wayland or X11 display (headless Sway works), `unzip`, the repo's Node/npm toolchain, and VS Code Desktop. The runner defaults to `/usr/share/code/code`. Set `VSCODE_EXECUTABLE` to the absolute desktop binary path for another installation. Use a trusted, locally built VSIX.

```bash
npm run test:vsix -- ./vsc-mdx-preview-1.8.2.vsix
```

Each case unpacks the supplied VSIX and a small test driver into a fresh extensions directory without `unifiedjs.vscode-mdx`. The runner creates a disposable profile and workspace under `.vscode-test/`, opens the preview through VS Code, and reads its rendered webview through an ephemeral loopback DevTools port. Each window gets 45 seconds to render. The runner closes the windows and removes the temporary files.

- In Restricted Mode the driver verifies that VS Code reports an untrusted workspace with scripts requested. The static heading and Safe Mode warning must appear without the imported JSX module's execution marker or rendered output.
- In trusted windows (`--disable-workspace-trust`), the root `index.mdx` must render its local JSX component. With `mdx-preview.framework` set to `nextjs`, the same `next/link` import must render the shim's anchor with shims enabled and the fixture package's distinct text with `mdx-preview.componentShims` set to `false`. The runner checks both a live change and a fresh window with shims disabled.

## Adding Or Expanding Tests

Before adding or expanding a suite, verify:

1. The test targets a production-critical boundary
2. The behavior is externally visible or contract-level
3. The case is representative, not a combinatorial variant
4. The same failure mode is not already covered at a higher level
5. The suite will remain within the enforced `it(...)` cap

If any check fails, do not add the test.
