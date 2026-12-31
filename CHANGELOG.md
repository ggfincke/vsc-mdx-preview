# Changelog

All notable changes to the MDX Preview extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.8.2] - 2026-12-31

### Fixed

- **Windows**: update the preview when you edit a component or stylesheet the MDX file imports, including through a `tsconfig` alias. It used to keep showing the old version.

## [1.8.1] - 2026-12-31

### Fixed

- Draw exponents, limits, and other small math at the right size.

### Changed

- Refresh dependencies, including DOMPurify, KaTeX, MDX, and Shiki.
- Remove Mermaid options that no longer have any effect.
- Correct outdated install, settings, and example docs.

## [1.8.0] - 2026-12-30

### Added

- Choose how the preview looks with `mdx-preview.preview.previewStyle` or **MDX: Select Preview Style**: `soft-docs` (the new default), `editor-native`, or `quiet-reader`. Styles control shape and spacing, and work with any preview theme.

### Changed

- Draw GitHub alerts, `:::` admonitions, and `<Callout>` components the same way in Safe and Trusted Mode, using the VS Code theme's colors.
- Give highlighted code blocks the background of their code block theme, so dark code themes stay readable on a light page.
- Cap the reading width and center the page. Nextra's full and raw layouts still use the whole panel.
- Custom CSS still wins over the preview style, but rules for callouts, tabs, and cards now need a more specific selector. See `docs/configuration.md` for an example.
- Update to mdx-forge 0.12.0, refresh other dependencies, and drop unused ones.

### Deprecated

- `mdx-preview.preview.shimSideRail` no longer has an effect, because no preview style draws side rails.

### Fixed

- Keep words after a colon in prose, such as `10:30` and `localhost:3000`.
- Style admonitions nested inside other admonitions, and stop a nested `Details` from opening or closing its parent.
- Give callouts and alerts their real source line, so scroll sync and click-to-source don't jump to the top of the file.
- Render Safe Mode diagrams whose source contains arrows, and copy code that contains HTML comments.
- Keep list numbers, table alignment, open `<details>`, and `<Callout>` styling in Safe Mode.
- Insert valid tags and alerts from completions, without a doubled `<` or a leftover closing bracket.
- Follow a source file that was closed and reopened while its preview stayed open.
- Give the zoom shortcuts back to VS Code when a focused preview closes.
- Load npm packages that ship minified ES modules, and packages that only export an `import` entry when a JSX component uses them.
- Resolve Sass package stylesheets without a file extension, such as `bootstrap/scss/bootstrap`.
- Draw Mermaid icon packs again. Icons with gradients now use a solid color.

## [1.7.9] - 2026-12-26

### Fixed

- Resolve local imports when the MDX file sits directly in the workspace root.
- Open a static preview in Restricted Mode even when VS Code disables the MDX language extension.
- Honor the framework shim setting on first render and when it changes. Rename `mdx-preview.framework.componentShims` to `mdx-preview.componentShims` to avoid a conflict with `mdx-preview.framework`. Preview still reads the old key when VS Code makes it available.

## [1.7.8] - 2026-12-18

### Fixed

- Load Starlight shims and styles for explicit imports even when the detected framework is Generic. This includes `Icon` and `LinkButton`.
- Explain unsupported Astro imports before transpilation and respect the setting that disables component shims.
- Recognize locally declared MDX components and use the compiler’s rules for identifiers and member names.
- Refresh changed imports even when the entry document is unchanged. Keep watching dependencies when the same document reopens.
- Apply document framework overrides consistently and restore generic preloads when an override is removed.
- Compile inline Tailwind CSS in document order, honor JavaScript configuration through CSS directives, and resolve stylesheet imports from their original locations.
- Keep HTML export responsive when an asset stalls after sending headers. Continue exporting the rest of the document if the asset times out.
- Detect diagrams added after Trusted Mode finishes loading and release observers when the preview container is replaced.

### Performance

- Reuse fetched and encoded images and fonts within each HTML export.

### Changed

- Update to mdx-forge 0.11.0 and refresh extension, webview, and example dependencies.
- Verify the packaged VSIX and reuse the same file across release destinations.

## [1.7.7] - 2026-08-18

### Changed

- **Development toolchain**: local builds, CI, and releases now use Node.js 24.19.0 with npm 11.17.0, while the packaged extension retains compatibility with VS Code's Node.js 22.18 host, ES2022 output, and the extension bundle's `node20` target
- **TypeScript bridge**: TypeScript 7.0.2 owns the compiler CLI, TypeScript 6 remains the parser and tooling API required by typescript-eslint, and Node ambient types now match the VS Code 1.104 runtime line
- **Dependency refresh**: update dependency-cruiser, esbuild, ESLint, React Refresh linting, get-tsconfig, globals, KaTeX, tsx, and typescript-eslint to their current compatible patch releases; remove the unused direct Shiki dependency now owned by mdx-forge
- **Preview runtime dependency**: update `mdx-forge` ^0.10.1 -> ^0.10.2 across the root, extension host, webview, and codegen packages

### Fixed

- **Tailwind package boundaries**: scope Tailwind config and entry-CSS discovery to the preview document's package root, so a sibling project in a shared workspace no longer changes the preview's Tailwind behavior

## [1.7.6] - 2026-08-07

Includes [#126](https://github.com/ggfincke/vsc-mdx-preview/pull/126),
[#127](https://github.com/ggfincke/vsc-mdx-preview/pull/127), and
[#129](https://github.com/ggfincke/vsc-mdx-preview/pull/129).

### Changed

- **VS Code support floor**: the minimum supported VS Code version is now 1.104, and the extension API types match that compatibility baseline
- **Preview runtime dependencies**: `mdx-forge` ^0.9.1 -> ^0.10.1 across the extension host, webview, and codegen; `enhanced-resolve` 5.24.3 -> 5.24.5, PostCSS 8.5.23 -> 8.5.26, Shiki 4.3.1 -> 4.4.2, DOMPurify 3.4.11 -> 3.4.13, Mermaid 11.16.0 -> 11.16.1, Viz.js 3.26.0 -> 3.29.0, and the Iconify Logos collection 1.2.0 -> 1.2.12

### Infrastructure

- **Build and test tooling**: jsdom 29.1.1 -> 30.0.1, Vite 8.1.3 -> 8.2.1, dependency-cruiser 18.0.0 -> 18.1.1, `tsx` 4.23.0 -> 4.23.11, `typescript-eslint` 8.65.0 -> 8.66.0, `globals` 17.7.0 -> 17.9.0, and supporting type/tool patches
- **Dependency automation**: `@types/vscode` now stays pinned to the declared VS Code compatibility floor, while the `@types/node` override follows its direct dependency range so automated patch updates cannot conflict with the root override

## [1.7.5] - 2026-07-26

Includes [#118](https://github.com/ggfincke/vsc-mdx-preview/pull/118),
[#119](https://github.com/ggfincke/vsc-mdx-preview/pull/119),
[#120](https://github.com/ggfincke/vsc-mdx-preview/pull/120),
[#121](https://github.com/ggfincke/vsc-mdx-preview/pull/121), and
[#122](https://github.com/ggfincke/vsc-mdx-preview/pull/122).

### Changed

- **Preview runtime updates are atomic**: source-line highlighting, highlight color, scroll synchronization, and shim side rail now cross the extension/webview boundary as one configuration object; unchanged runtime config, theme, Tailwind, and icon channels are no longer resent on every edit
- **Shared MDX analysis is versioned**: diagnostics, symbols, component detection, and preview evaluation reuse one bounded AST/frontmatter result only for the exact document URI and version, with explicit change and cache-clear invalidation
- **Cache clearing is exhaustive**: the Clear All Caches command now invalidates resolution, Sass, component, TypeScript, Babel, PostCSS, icon, preview-config, Tailwind, framework, and Nextra metadata caches without eagerly creating unused services
- **Zoom has one persisted owner**: zoom commands now adjust the webview's persisted zoom value directly, so the first zoom after a reload no longer jumps from stale extension state
- **Runtime dependencies**: `mdx-forge` ^0.8.0 -> ^0.9.1, `enhanced-resolve` 5.24.1 -> 5.24.3, PostCSS 8.5.16 -> 8.5.23, KaTeX 0.17.0 -> 0.18.1, Sass 1.101.0 -> 1.102.0, and React / React DOM 19.2.7 -> 19.2.8

### Fixed

- **Trusted JSX development runtime**: dependencies compiled against `react/jsx-dev-runtime` now resolve a production-compatible `jsxDEV` preload backed by React's production element factory instead of failing module resolution or calling React's undefined production export
- **Conditional package exports**: Trusted Mode structurally tracks whether each dependency came from ESM import syntax or CommonJS `require()`, admits escaped require candidates, closes scanner statement boundaries, selects the matching browser/node export condition, and keeps distinct runtime identities when one module uses both branches of the same package; literal dynamic imports in CommonJS preserve enumerable named exports plus the whole default export, while computed dynamic imports retain native semantics; legacy preload aliases remain available and core/framework preloads restore after cache clearing
- **Unsaved dependency edits**: on-type module fetches read each matching open dependency buffer, so multiple dirty imports participate in the same preview instead of only the active preview document
- **Module-load race fencing**: cleared Sass and keyed lazy-import loads cannot repopulate newer cache generations, and cached real paths are reused only while the followed symlink target retains the same filesystem identity
- **Watcher creation and bounds**: exact config and Tailwind watchers escape glob syntax and release by reference count; newly created preview configs, Tailwind configs, and qualifying Tailwind CSS inputs refresh affected previews
- **Document and configuration lifecycle**: switching between documents with equal version numbers renders immediately; resource-scoped settings refresh for the new document; missing, malformed, created, repaired, or deleted preview configs invalidate correctly; tsconfig changes refresh parsed preview state; compilation/presentation settings invalidate every affected preview
- **Safe configuration edits**: the Add to Config quick fix targets the nearest applicable config and never replaces malformed JSON with an empty object; async save, workspace, dependency, debounce, and startup-handshake failures are contained at their event boundaries
- **Multi-root styling and settings**: custom CSS resolves from the document's workspace folder and clears when emptied; trust, link, and PlantUML settings use the document resource; stale async theme/icon work cannot overwrite a newer preview state
- **Component diagnostics**: unknown-component ranges cover only the tag name, preserving children during quick fixes; HTML-name collisions such as `<Table />` and dotted members such as `<Tabs.Tab />` are analyzed correctly
- **Trusted module loading**: relative imports inside npm packages, React-17-style JSX/TSX, binary image imports, `browser: false`, arbitrary TypeScript path wildcards, baseUrl-sensitive path caches, mixed ESM/CommonJS dependencies, builtin subpaths, uppercase TypeScript extensions, and package paths resembling `node_modules` now resolve through the intended paths
- **Workspace-aware module assets**: aliases and Sass resolve from the owning workspace root; imported CSS/Sass URLs resolve from the stylesheet; package/lockfile creation and deletion invalidate negative resolution state; the cold fetch path uses async resolution and avoids redundant file access
- **Nextra metadata**: lookup cannot escape the workspace or confuse prefix siblings; creation, deletion, empty metadata, and sibling changes update every affected preview and clear stale webview state; absent metadata now has an explicit `null` contract
- **Webview recovery and links**: pre-registration messages preserve real event order; diagram renderers recover after invalid source; relative MDX links can open in preview; failed framework fallbacks retry real chunks; changed Mermaid icon packs re-register; diagram contrast follows the preview theme; KaTeX CSS failures no longer replace usable content
- **Bounded webview interactions**: code-copy and source-line behavior delegate from stable roots across Safe Mode replacements, and Mermaid cache keys include render IDs so reused SVG cannot reference another diagram instance's generated IDs
- **Lightbox and rendered errors**: direct-child images join galleries, delayed close work cannot erase a newly opened image, and Error-like objects render their message instead of `[object Object]`

### Security

- **Dependency advisories cleared**: transitive `shell-quote` 1.8.4 -> 1.9.0 and `brace-expansion` 5.0.7 -> 5.0.8 updates remove the quadratic-complexity and unbounded-expansion advisories, with `concurrently` 10.0.3 -> 10.0.4 carrying the corrected dependency tree; the production dependency audit reports zero vulnerabilities

### Performance

- **Tailwind work is content-aware**: negative detection results are cached, Safe Mode skips irrelevant discovery, and unchanged browser-profile input no longer retriggers Tailwind compilation
- **Diagram results are cached**: unchanged Mermaid, Graphviz, and PlantUML diagrams reuse bounded results across document edits
- **Preview updates send only changed channels**: accepted edits avoid repeatedly serializing unchanged configuration, theme, Tailwind, and icon payloads

### Infrastructure

- **TypeScript 7 compiler bridge**: repository `tsc` commands now use the TypeScript 7.0.2 native CLI while the TypeScript 6.0.3 compatibility package remains available to `typescript-eslint` and compiler-API consumers, keeping one authoritative TS7 build without breaking tooling peers
- **Architecture consolidation**: defaults, framework, logging, path, resolution, and read contracts now have canonical owners with an exact generated-output manifest; Safe Mode styles use the shared style injector; root/app/shared/feature type hubs, shared-to-feature edges, dead barrels, and circular-import workarounds were removed; cross-repository parity checks were realigned, the mocked RPC boundary was replaced by a real Comlink round trip, and low-value tests were pruned while retaining regression coverage
- **Build and test tooling**: `@vscode/test-electron` 3.0.0 -> 3.1.0, ESLint 10.6.0 -> 10.8.0, Prettier 3.9.4 -> 3.9.6, `typescript-eslint` 8.62.1 -> 8.65.0, `@vitejs/plugin-react` 6.0.3 -> 6.0.4, and `actions/setup-node` v6 -> v7

## [1.7.0] - 2026-07-19

### Changed

- **Tailwind processing now defaults to `"auto"`** (previously `"enabled"`): the preview compiles Tailwind only when the workspace has Tailwind input — a `tailwind.config.*` file, an entry CSS containing Tailwind directives (`@tailwind` / `@import "tailwindcss"`), or an inline `<style type="text/tailwindcss">` block. This stops Tailwind's preflight reset from restyling previews of projects that don't use Tailwind. **Migration:** if you relied on writing Tailwind classes in MDX without any Tailwind setup in the workspace, set `mdx-preview.tailwind.enabled` to `"enabled"` to restore the old behavior
- **Safe Mode explainer moved to first preview open**: the one-time notification now appears when a preview is first opened (not at extension activation) and also covers trusted workspaces where scripts are disabled — including single-file windows with no folder open — with a direct Enable Scripts action
- **Smaller install**: the extension package no longer ships unbundled per-package compiled sources, the demo GIF, or development docs (~20.7 MB -> ~8.3 MB)

### Fixed

- **Stale renders while typing**: evaluations now carry a monotonic token, so a slow compile can no longer finish late and overwrite a newer render (previously the preview could flicker back to an earlier state and stick until the next keystroke). Superseded compiles also no longer flash their errors over current content
- **Preview lifecycle on panel close**: closing the preview panel now disposes its file watchers and related resources; previously they kept firing against the closed panel until the extension deactivated
- **Blank panel on webview startup failure**: if the webview fails to initialize within 10 seconds, the extension now shows an error notification with a Retry action instead of leaving a silent blank panel — and if the webview finishes initializing late, the preview recovers and renders automatically
- **Webview crash containment**: a root-level error boundary now catches render crashes anywhere in the preview app and shows a recovery screen instead of a permanently white panel
- **Windows: dependency transpilation**: `node_modules` detection failed on Windows path separators, routing pre-built npm packages through the source-grade Babel pipeline (slow, and failing on some valid CJS packages); dependencies now use the intended fast path
- **Windows: Sass imports**: SCSS `@use`/`@import` resolution built malformed `file://` URLs for drive-letter paths and paths containing spaces

### Security

- **PlantUML rendering is now gated on Workspace Trust**: rendering sends diagram source to the configured render server (`mdx-preview.diagrams.plantUmlServer`, default `https://kroki.io`), so untrusted workspaces no longer trigger any network egress — the diagram shows an explanatory message instead. The server setting is also now a restricted configuration, so a repository's workspace settings cannot redirect it while untrusted. Network egress is documented in [docs/security.md](docs/security.md)

## [1.6.1] - 2026-07-08

### Fixed

- **Preview crash from `import.meta.url` in the CJS extension bundle**: esbuild lowers `import.meta` to an empty object in CommonJS output, so bundled ESM sources (e.g. `@babel/core`'s config-file loader) crashed at preview time with `createRequire(import.meta.url)` receiving `undefined`. The extension build now defines `import.meta.url` as a banner-provided `file://` URL derived from `__filename`, and CI/release verify the shim is present in the bundle (#113, fixes #112)

## [1.6.0] - 2026-07-03

### Changed

- **Diagnostics now run through the shared `mdx-forge` engine**: Unknown-component detection is sourced from `mdx-forge/diagnostics/analyze` rather than a duplicated in-extension classifier. The diagnostic code migrates from `mdx-preview/unknown-component` to the stable, click-through `MDXF001`
- **Framework-accurate unknown-component warnings**: Component classification now respects the document's detected framework. A framework-only component (e.g. a Docusaurus `<CodeBlock>`) is recognized under that framework but flagged as unknown in a generic document — previously the check matched any framework. This is more correct and may surface new warnings in cross-framework documents
- **Frontmatter diagnostics positions**: Empty frontmatter and gray-matter edge cases now keep diagnostics, symbols, and outline ranges aligned to the original document
- **Dependencies**: `mdx-forge` ^0.6.2 -> ^0.7.1 across the root, extension-host, webview-client & codegen; refreshed the root and webview-client dependency sets, including Babel 8, Node 26 types, VS Code test-electron 3, dependency-cruiser 18, ESLint 10.6, Vite 8.1, React 19.2, Shiki 4.3, Tailwind 4.3, and `actions/checkout` v7
- **CI bundle budget**: Raised the extension bundle-size threshold from 20 MB to 25 MB after the Shiki 4 refresh; the total build threshold remains 100 MB

### Security

- **Diagnostics & language parsing no longer evaluate executable frontmatter**: The shared MDX document analyzer now routes frontmatter through `mdx-forge`'s no-eval `safeMatter`, closing a `---js` / `---javascript` evaluation path (CWE-94) on the on-type diagnostics and symbol paths

## [1.5.3] - 2026-06-11

### Fixed

- **Trusted Mode blank preview for `.md` files**: The evaluated MDX component was passed directly into a `useState` setter, so React invoked it as a state updater (`MDXContent(null)`). Layout-less `.md` output (CommonMark path with `useVscodeMarkdownStyles` off) exports raw `MDXContent`, which dereferences `props.components` — the crash happened during App's own render, above the error boundary, unmounting the React root and leaving a permanently blank panel with no error UI or logs. Components are now stored via an updater-safe closure
- **Trusted Mode `Module not found` for builtin shims**: Trusted compile output unconditionally imports the builtin generic shims (`Callout`, `Alert`, …), but the webview only loaded them when the component detector found JSX usage — documents with no detected components failed evaluation. Generic shims are now preloaded eagerly at init
- **Trusted content dropped on startup races**: Trusted content arriving before the trust state is deferred and flushed once trust arrives instead of being silently discarded; stale webview handshakes (from replaced panel HTML) are ignored via a handshake id, and the RPC listener is attached before the panel HTML is set so the first handshake cannot be missed
- **Preview not refreshing after script toggle**: `Toggle Scripts` now refreshes open previews so the new mode takes effect immediately
- **Tailwind entry-CSS scan crossing project boundaries**: The fallback scan is scoped to the entry document's package root instead of the whole workspace, so a preview no longer picks up a sibling project's `tailwind.css`

## [1.5.2] - 2026-06-11

### Fixed

- **Stale module resolution after dependency installs**: `Clear All Caches` and the `package.json` watcher now flush every resolution cache. Previously the file-stat cache and the (TTL-less) TypeScript path-mapping index survived a dependency install, so newly added modules could fail to resolve until the extension was restarted. A single `invalidateResolution()` now clears all five caches
- **`tsconfig.json` creation**: The config watcher now invalidates its cache when a `tsconfig.json` is created, so newly added path aliases are picked up without restarting the extension
- **Generic component shims**: A failed shim load no longer sticks — the in-flight load promise is cleared in a `finally`, so a later render retries instead of being blocked by the cached rejection
- **Unknown-component quick fixes**: Component code actions fall back to parsing the diagnostic message when structured diagnostic `data` is absent, so the fix is still offered against older or external diagnostics

### Changed

- **Codebase consolidation** (behavior-preserving): Large internal cleanup across the extension host and webview — single-sourced the trust/security predicates and RPC config-disable rules (named `requireWorkspaceTrusted` / `canRenderTrusted` helpers replace inline `canExecute` reads), deduped resolver/transform helpers (`compileMdxTrusted`, shared default-handler instance, derived TypeScript-extension checks), consolidated the diagnostics shared AST-range + ESM parser, unified error-message handling, and single-sourced `EXTENSION_DISPLAY_NAME` from `@mdx-preview/contracts` for the HTML export. No user-facing behavior change
- **Dependencies**: `mdx-forge` ^0.5.0 -> ^0.6.0 across the root, extension-host, webview-client & codegen — picks up the `ShimBarrelConfig.injectCss` field the shim generator now reads to emit framework CSS imports

### Infrastructure

- **Shared build & lint config**: Single-source `tsconfig.base`, ESLint base, and vitest aliases across packages; deduped guardrail ignore-dirs and filesystem walkers; ported the unicode-arrow comment rule; pruned dead `contracts`/`runtime-utils`/`codegen` subpath exports and stale test fixtures

## [1.5.0] - 2026-06-03

### Added

- **Mermaid Icon Packs**: New resource-scoped `mdx-preview.diagrams.mermaidIconPacks` setting registers [Iconify](https://iconify.design) JSON packs from local files for `architecture-beta` diagrams, referenced as `name:icon` (e.g. `aws:Lambda`); the Iconify `logos` pack (AWS service logos, e.g. `logos:aws-lambda`) is bundled in. Packs are read host-side and pushed to the webview over the existing theme RPC, so they work offline and within the webview CSP (the sandboxed webview never fetches). Contributed by [@sandipan1](https://github.com/sandipan1) (#93)
- **Icon Pack Hardening**: Pack file reads are gated on workspace trust (`diagrams.mermaidIconPacks` added to `untrustedWorkspaces.restrictedConfigurations`); relative sources are confined to the workspace via realpath (defeats `../` & symlink escape); file-size, entry, icon & body-length caps with a bounded LRU cache; pack JSON is narrowed to a minimal Iconify shape in a new `iconPackValidation` module and unsafe icon bodies (external/protocol/data hrefs, external CSS `url()`, `image`/`script`/`style`/`foreignObject`/`iframe`, event handlers, prototype keys) are dropped, then re-sanitized in the webview with DOMPurify

### Fixed

- **Mermaid Node Labels**: Node-label text rendered blank/empty in flowcharts and other diagrams. Mermaid 11.x ignores the deprecated `flowchart.htmlLabels` flag and its root `htmlLabels` defaults to `true`, so node labels were emitted inside `<foreignObject>` HTML — which the Safe Mode sanitizer strips (the allowlist excludes `foreignObject`) and which lost the page color cascade in Trusted Mode (only edge labels survived, via their `!important` `themeCSS` override). Set root-level `htmlLabels: false` so node labels render as pure SVG `<text>` — visible in both themes and intact through the Safe Mode allowlist

### Changed

- **Dependencies** (root): `mdx-forge` ^0.4.4 -> ^0.5.0, `concurrently` ^9.1.0 -> ^10.0.3; `@vscode/vsce` 3.9.1 -> 3.9.2, `dependency-cruiser` 17.4.2 -> 17.4.3, `eslint` 10.4.0 -> 10.4.1, `enhanced-resolve` 5.22.0 -> 5.22.2, `shiki` 4.1.0 -> 4.2.0, `tsx` 4.22.3 -> 4.22.4, `typescript-eslint` 8.60.0 -> 8.60.1, `vitest` 4.1.7 -> 4.1.8 lockfile bumps
- **Dependencies** (webview-client): `mdx-forge` ^0.4.4 -> ^0.5.0; `@types/react` 19.2.15 -> 19.2.16, `@viz-js/viz` 3.27.0 -> 3.28.0, `dompurify` 3.4.6 -> 3.4.8, `eslint` 10.4.0 -> 10.4.1, `react` / `react-dom` 19.2.6 -> 19.2.7, `typescript-eslint` 8.60.0 -> 8.60.1, `vite` 8.0.14 -> 8.0.16 lockfile bumps
- **Dependencies** (extension-host, codegen): `mdx-forge` ^0.4.4 -> ^0.5.0

## [1.4.1] - 2026-05-26

### Fixed

- **Security**: Bump transitive `tmp` 0.2.5 -> 0.2.6 to clear the high-severity advisory (path traversal via unsanitized prefix/postfix — GHSA-ph9p-34f9-6g65)

### Changed

- **Dependencies** (root): `mdx-forge` ^0.4.3 -> ^0.4.4, `typescript-eslint` ^8.59.2 -> ^8.60.0; `@babel/core`, `@babel/plugin-proposal-export-default-from`, `@babel/preset-env`, `@babel/preset-react` lockfile bumps to 7.29.7
- **Dependencies** (webview-client): `mdx-forge` ^0.4.3 -> ^0.4.4, `typescript-eslint` ^8.59.2 -> ^8.60.0, `dompurify` ^3.4.2 -> ^3.4.6
- **Dependencies** (extension-host, codegen): `mdx-forge` ^0.4.3 -> ^0.4.4

## [1.4.0] - 2026-05-16

### Added

- **Source Line Sync**: Opt-in scroll synchronization between the MDX editor and the preview, controlled by the new resource-scoped `mdx-preview.preview.scrollSync` setting (`off` _(default)_ / `editorToPreview` / `previewToEditor` / `bidirectional`). Both directions map "the line the user is looking at" to a shared 35% viewport anchor so round trips converge instead of drifting
- **Cmd/Ctrl+Click Navigation**: Modifier-click on a mapped preview element opens the source document at that line via the new `openSourceLine` RPC; reuses the existing `data-source-line` annotations and highlight-owner resolution shared with hover highlighting (interactive children like links/buttons are excluded)
- **Scroll Scheduler** (`features/preview/scroll-sync.ts`): Per-preview throttled scheduler (~30fps) emits a final "settled" update once scrolling stops; loop suppression briefly ignores bounce-back events after driving the other side, with a comfort-band guard as the structural backstop. `reportPreviewSourceLine` returns `accepted | ignored | retry` so the webview can back off rather than spin
- **Webview Hook** (`usePreviewScrollSync`): Finds the active source line as the preview scrolls and reports it over RPC with retry/throttle; `scrollToSourceLine` eases the preview to a line and defers until content has rendered

### Changed

- **Codebase Simplification**: Trimmed redundant logic across `MDXSymbolProvider`, `UnifiedResolver`, `setting-keys.ts`, `Lightbox`, `SafePreview` / `TrustedPreview`, and the build scripts; extracted shared preview interaction logic into `usePreviewInteractions` and consolidated source-line DOM helpers into `sourceLineElements.ts`
- **Build Scripts**: Factored shared codegen file lists into `scripts/generated-files.mjs` and shared filesystem walking into `scripts/lib/file-walk.mjs`; `check-generated-files`, `check-legacy-path-prefixes`, `check-test-philosophy`, and `verify-codegen-idempotency` now consume the shared helpers instead of duplicating walk logic

### Infrastructure

- **Comment Style Check**: `scripts/check-comment-style.mjs` gained additional enforcement to keep generated artifacts and authored code aligned with `dev-docs/comment-style.md`

## [1.3.8] - 2026-05-14

### Fixed

- **Security**: Bump transitive `fast-uri` 3.1.0 -> 3.1.2 to clear the high-severity advisories (path traversal via percent-encoded dot segments; host confusion via percent-encoded authority delimiters)

### Changed

- **Dependencies** (root): `@babel/preset-env` ^7.29.3 -> ^7.29.5, `@tailwindcss/postcss` ^4.2.4 -> ^4.3.0, `enhanced-resolve` ^5.21.0 -> ^5.21.2, `mdx-forge` ^0.4.2 -> ^0.4.3, `typescript-eslint` ^8.59.1 -> ^8.59.2
- **Dependencies** (webview-client): `mdx-forge` ^0.4.2 -> ^0.4.3, `mermaid` ^11.14.0 -> ^11.15.0, `react` / `react-dom` ^19.2.5 -> ^19.2.6, `typescript-eslint` ^8.59.1 -> ^8.59.2, `vite` ^8.0.10 -> ^8.0.12
- **Dependencies** (extension-host, codegen): `mdx-forge` ^0.4.2 -> ^0.4.3

## [1.3.7] - 2026-05-05

### Added

- **Export Preview as HTML**: New `MDX: Export Preview as HTML` command saves the rendered preview to a standalone `.html` file via a save dialog; available from the command palette and the preview toolbar (`editor/title`) when a preview is focused
- **RPC**: Webview `getExportableHtml()` method serializes the live preview DOM (including injected styles) into a self-contained HTML document for the export command

### Fixed

- **Dependencies**: Dedupe `mdx-forge` to ^0.4.2 across the root and all workspaces so nested 0.3.1 installs disappear from the lockfile; drop the conditional `import('mdx-forge/components/generic')` path from preload codegen so generic shim loaders reuse the same static import binding as the eager preloader

### Infrastructure

- **Guardrails**: New `check:mdx-forge-deps` script fails CI on mismatched ranges or nested `mdx-forge` installs; added regression test asserting the generated preload source never reintroduces the dynamic `mdx-forge/components/generic` import

## [1.3.5] - 2026-04-24

### Added

- **Trust Gating**: `content-mode-guard.ts` centralizes trusted-content gating — trusted RPC payloads are discarded when `TrustState.canExecute` is false or the trust handshake has not completed
- **Lifecycle**: `registerUnhandledRejectionHandler()` / `disposeUnhandledRejectionHandler()` register the `process.on('unhandledRejection')` listener as a disposable that is torn down in `deactivate()`

### Changed

- **Activation**: Wrap background promises (`handleTrustChange`, `refreshAllPreviews`, `showSafeModeNotificationIfNeeded`, `packageJsonWatcher.start`) in `reportBackgroundPromiseFailure()` so async failures are logged instead of surfacing as unhandled rejections
- **RPC Queue**: `createRpcMessageQueue` accepts `getTrustState` / `onTrustStateChange` so the client & queue share a single trust state; direct handlers consult `shouldHandleDirectMessage` before dispatching trusted payloads
- **Dependencies**: Bump `mdx-forge` ^0.3.1 -> ^0.4.1; relax `@types/vscode` back to ^1.90.0 for broader engine compatibility

### Tests

- Expanded preload atomic registration & shim loading coverage
- Added direct-handler trust-gating coverage for `webview-rpc-client`
- Refreshed `duplicate-divergence` & `utility-parity` tests against the `mdx-forge` browser surface
- `chore(runtime-utils)`: trim noisy comments in `semaphore.ts` & `lru-cache.ts` while preserving cross-repo duplicate markers

## [1.3.4] - 2026-04-24

### Fixed

- **Security**: Resolve high-severity `lodash` / `lodash-es` advisories (code injection via `_.template`, prototype pollution via `_.unset` / `_.omit`) — bump to 4.18.1 & update the workspace override to match
- **Security**: Bump transitive `@azure/msal-node` 5.1.1 -> 5.1.4

### Changed

- **Dependencies** (minor-and-patch group, 19 updates): `get-tsconfig` 4.13.7->4.14.0, `postcss` 8.5.8->8.5.10, `@types/vscode` 1.110.0->1.116.0, `@vscode/vsce` 3.7.1->3.9.1, `esbuild` 0.27.4->0.28.0, `globals` 17.4.0->17.5.0, `jsdom` 29.0.1->29.0.2, `katex` 0.16.44->0.16.45, `prettier` 3.8.1->3.8.3, `sass` 1.98.0->1.99.0, `typescript-eslint` 8.58.0->8.58.2, `vitest` 4.1.2->4.1.4, `@viz-js/viz` 3.25.0->3.26.0, `dompurify` 3.3.3->3.4.0, `mermaid` 11.13.0->11.14.0, `react` / `react-dom` 19.2.4->19.2.5, `eslint-plugin-react-hooks` 7.0.1->7.1.1, `vite` 8.0.3->8.0.9
- **CI**: Bump `softprops/action-gh-release` v2 -> v3

## [1.3.3] - 2026-04-03

### Documentation

- Refreshed README, architecture, caching, configuration, contributing & troubleshooting guides; synced `MDX_AUTHORING_GUIDE.md` with the in-extension authoring guide; trimmed ~260 net lines of stale content across 12 docs

## [1.3.2] - 2026-04-01

### Infrastructure

- **Release Workflow**: Verify release tags are ancestors of `origin/main` before publishing (`git merge-base --is-ancestor`) & fetch full history on checkout so the ancestry check can resolve

## [1.3.1] - 2026-04-01

### Changed

- **Dependencies**: Bump `mdx-forge` from ^0.2.1 to ^0.3.1 — removes stale compiler barrel, uses ES2022 `Error.cause` constructor & fixes README docs

## [1.3.0] - 2026-03-30

### Added

- **Lightbox**: Zoom via mouse wheel & double-click toggle, drag-to-pan, and section-scoped gallery navigation w/ arrow keys & buttons
- **Commands**: Preview-level Zoom In, Zoom Out & Zoom Reset commands w/ keybindings and localStorage persistence
- **Webview State**: `UIFlagsContext` for preview-level UI state (zoom level)

### Changed

- **Dependencies**: Bump TypeScript 5 -> 6, Vite 7 -> 8, jsdom 28 -> 29, vitest 4.0 -> 4.1, dependency-cruiser, typescript-eslint & @vitejs/plugin-react
- **Dependencies**: Replace `tsconfck` w/ `get-tsconfig` for synchronous tsconfig parsing — removes async wrapper & simplifies `TypeScriptConfigResolver`
- **Dependencies**: Add `mdx-forge` ^0.2.4 as explicit dependency, `@types/babel__core` & `katex` dev deps
- **Build**: Convert Vite `manualChunks` to function form (Vite 8 compat)

### Fixed

- **TypeScript 6**: `Error.captureStackTrace` typing, codegen `baseUrl` removal, DOM lib for runtime-utils

## [1.2.8] - 2026-03-21

### Fixed

- **CI**: Update lodash-es override from 4.17.21 to 4.17.23 to resolve `npm list` version mismatch (includes prototype pollution fix)
- **CI**: Add `--no-dependencies` to `vsce package` to skip extraneous WASM package errors from Tailwind's `@tailwindcss/oxide-wasm32-wasi` bundleDependencies
- **Security Docs**: Remove resolved lodash-es vulnerability entry (GHSA-xxjr-mmjv-4gpg)

## [1.2.7] - 2026-03-21

### Added

- **Language Features**: Document symbol provider, completion provider (directives, callout types, frontmatter keys) & outline tree view for MDX files
- **Guardrails**: Linked-deps check script, command parity verifier (`verify-commands.ts`), reverse orphan check in settings verifier

### Changed

- **Preview Pipeline**: Flatten evaluation pipeline to prepare/evaluate/post-push flow; remove `evaluate-mode-stage.ts` & `tailwind-channel-utils.ts`
- **Preview**: Extract webview HTML/resources from `webview-manager.ts`, extract `PreviewTailwindState` from `Preview.ts`, split `TailwindProcessor.process()` into browser & advanced profiles
- **Errors**: Extract severity inference & notification concerns from `ErrorReporter` into `error-severity.ts` & `error-notification.ts`
- **Watchers**: Replace `FilePathWatcher` w/ `EventSubscriptionWatcher`, simplify `createFileWatcher`
- **Webview RPC**: Inline direct handlers into `webview-rpc-client.ts`, add `buildSimpleQueuedHandlers()` & `buildOptionalHandlers()` batch builders
- **Webview State**: Merge `NextraContext` into `PreviewContext`, add `UIFlagsContext`, reduce provider nesting from 5 to 4
- **Extension**: Consume mdx-forge API changes — compute `preloadId`/`webviewImport` in codegen, use `getSemanticAlias()` & registry-driven directive/snippet data, consume canonical framework metadata & frontmatter overrides
- **Contracts**: Canonicalize framework UI metadata, add frontmatter override descriptors, centralize preload ID constants

### Removed

- **Dead Code**: `FilePathWatcher`, `TocContext.tsx`, `NextraContext.tsx`, `rpc-direct-handlers.ts`, `evaluate-mode-stage.ts`, `processors.ts`, runtime-utils validation exports

## [1.2.6] - 2026-03-05

### Changed

- **Commands**: Consolidate `authoring-guide.ts`, `authoring-guide-text.ts` & `debug.ts` into `simple-commands.ts`; replace 873-line TS template literal w/ raw `.md` file import via esbuild text loader
- **Tailwind**: Extract parser utils (`extractBalanced`, `extractBracedExpressions`, `extractStringLiterals`, `isEscaped`) from `ContentScanner` into standalone `parser-utils.ts`

### Removed

- **runtime-utils**: Remove unused exports (`isError`, `extractErrorStack`, `extractErrorChain`, `formatErrorWithCause`, `NPM_MODULE_PREFIX`, `parseNpmModuleId`, `createNpmModuleId`, `hasUrlScheme`, `URL_SCHEME_PATTERN`, PlantUML URL helpers & all validation type guards); drop `./validation` subpath export

## [1.2.5] - 2026-03-03

### Changed

- **Rendering Parity**: Unified Safe & Trusted Mode rendering — added `markdown-body` class to TrustedPreview, extracted shared code block enhancement hook, centralized external link handling via `openExternal()` RPC, & switched Safe Mode to `useLayoutEffect` for flash-free diagram scanning

## [1.2.4] - 2026-03-03

### Changed

- **Authoring Guide**: Updated authoring guide content

## [1.2.3] - 2026-03-03

### Changed

- **Dependencies**: Addressed open dependency PR updates (`@tailwindcss/postcss`, `ajv`, `katex`, `mermaid`, `react-error-boundary`, `jsdom`, & `typescript-eslint`)

## [1.2.2] - 2026-03-03

### Fixed

- **Table Rendering**: Fixed table column compression in preview

## [1.2.1] - 2026-03-03

### Changed

- **Workspace Cleanup**: Removed stale configs (empty `.gitmodules`, unused `.nvmrc`), trimmed `launch.json` to two configs, & cleaned unrelated entries from `.vscode/settings.json`

## [1.2.0] - 2026-03-01

### Added

- **Explorer Preview Command**: Added an `Open MDX Preview` command in Explorer & editor title context menus for Markdown & MDX files
- **Preview Runtime Controls**: Added source-line highlight color and shim side-rail preview controls
- **Source-Line Highlight Picker**: Added a command palette picker for source-line highlight color modes

### Changed

- **Command Palette Access**: Made the `Toggle Scripts` command available from the command palette even when a Markdown editor is not active
- **Preview UX Polish**: Refined preview runtime state plumbing and theme-aware highlight behavior
- **Dependencies**: Refreshed core dependencies including `@tailwindcss/postcss`, `ajv`, `katex`, `mermaid`, `react-error-boundary`, `jsdom`, & `typescript-eslint`

### Fixed

- **Safe Mode Trust Banner**: Persist dismissed Safe Mode banners across reloads for the same trust state & reset the dismissal after Trusted Mode becomes available
- **Unhandled Rejection Reporting**: Route unhandled promise rejections to the output/error pipeline without showing noisy user notifications

### Refactored

- **Preview Pipeline**: Split preview update/refresh orchestration & evaluation into smaller flow and stage modules to reduce duplication
- **Webview RPC**: Decomposed the webview RPC client into focused bootstrap, queue, registration, & direct-handler modules
- **Guardrails**: Added automated checks for legacy path prefixes, comment style, & test-suite philosophy

### Tests

- Reworked the test suite around repository test philosophy checks & added focused regressions for preview updates, Safe Mode processing, trust-banner persistence, module-system loading, & unhandled rejection handling

### Documentation

- Refreshed architecture docs, examples, & authoring docs to cover the new preview UX and internal flow changes

## [1.1.1] - 2026-02-13

### Fixed

- Fix activation crash caused by circular dependency between `logger.ts` & `ConfigManager.ts`

## [1.1.0] - 2026-02-13

### Infrastructure

- **Architecture Refresh**: Completed 10-phase monorepo restructuring
  - Renamed `packages/extension` -> `packages/extension-host` with feature-sliced internals
  - Renamed `packages/webview-app` -> `packages/webview-client` with feature-sliced internals
  - Deleted `packages/shared` — split into `@mdx-preview/contracts`, `@mdx-preview/runtime-utils`, `@mdx-preview/codegen`
  - Created [`mdx-forge`](https://github.com/ggfincke/mdx-forge) public library with subpath exports (compiler, browser, components)
  - Added 11 dependency-cruiser boundary rules with CI enforcement
  - Migrated 134 files from `@mdx-preview/shared` to direct package imports
- **Runtime Cleanup**: Consolidated runtime layer onto `mdx-forge/browser`
  - Deleted `@mdx-preview/registry` package (ModuleCache, StyleCache, DependencyTracker replaced by mdx-forge)
  - Merged RPC handler-configs into handler-factory
  - Centralized cache/timeout constants, complete SETTINGS constant coverage (27/27 keys)
  - Added cross-repo parity tests with mdx-forge and shared test mock factories

### Changed

- **React 19**: Upgraded from React 18 to React 19
- **Shiki 3**: Upgraded from Shiki 1 to Shiki 3
- **mdx-forge 0.1.6**: Updated from 0.1.3 to 0.1.6
- **CI**: Bumped `actions/checkout` from v4 to v6

### Documentation

- Fixed 37 documentation inaccuracies across public-facing docs

## [1.0.3] - 2026-02-08

### Added

- **PlantUML Diagrams**: Server-side PlantUML rendering via configurable server URL with RPC proxy
- **Graphviz Diagrams**: Client-side Graphviz rendering using `@viz-js/viz` WASM engine
- **Diagram Rendering Pipeline**: Integrated PlantUML and Graphviz renderers into both Safe and Trusted Mode previews

### Changed

- Extracted preview, RPC, and theme types into dedicated modules in shared package
- Consolidated extension type definitions with re-exports from runtime sources
- Inlined `SubscriberManager` into `SingletonService`
- Inlined `PreviewState` and `PreviewEvaluator` into `Preview` class
- Table-driven resolution steps in module system resolver
- Added `createDiagramPlaceholder` factory for rehype plugins
- Added `createIconComponent` factory and table-driven stack parser in webview
- Added module error factories and consolidated type re-exports
- Extracted `addClasses` utility and DRY file-utils helpers

### Infrastructure

- Added `contents: write` permission for GitHub Releases in CI workflow

### Tests

- Added PlantUML, Graphviz, and CSP connect-src tests
- Added command handler, watcher, and semaphore test coverage

### Documentation

- Refreshed project documentation

## [1.0.2] - 2026-02-06

### Changed

- **react-error-boundary**: Upgraded from v4 to v6 with error type normalization fix
- **remark-directive**: Upgraded from v3 to v4

### Refactored

- Extracted factory patterns for config toggle & theme selection commands, reducing duplication
- Replaced `CssHandler` & `JsonHandler` classes with `createSimpleHandler` factory
- Centralized debounce handling in `BaseWatcher` with auto-cancel on stop
- Simplified `DocumentTracker` to implement `IWatcher` directly instead of extending `BaseWatcher`
- Renamed `result-builders.ts` to `resolution-builders.ts` in resolver strategies

### Tests

- Added test suites for `ErrorReporter`, `Preview`, `PreviewManager`, `BaseWatcher`, `CustomCssWatcher`, `DependencyWatcher`, `App`, `TrustedPreview`, config-info & security commands
- Added shared package tests for `LRUCache`, `ContentHashCache`, and registry queries
- Trimmed low-value circular dependency tests & removed `WithSubscribers` test suite

### Infrastructure

- Bumped CI actions: `actions/setup-node` v6, `actions/upload-artifact` v6, `softprops/action-gh-release` v2
- Updated dev dependencies: `@types/dompurify` 3.2.0, `eslint-plugin-react-refresh` 0.5.0, `@vitejs/plugin-react` 5.1.3
- Release workflow now uses changelog for GitHub Release notes instead of auto-generated commits

## [1.0.1] - 2026-02-06

### Added

- **Copy Authoring Guide**: New "Copy Authoring Guide to Clipboard" command for quick access to MDX authoring reference

### Infrastructure

- Dependabot for automated npm & GitHub Actions dependency updates
- Prettier format check & bundle size gate in CI pipeline
- Open VSX publishing in release workflow
- GitHub issue templates (bug report & feature request) and PR template
- `.nvmrc` for Node 20 version pinning

## [1.0.0] - 2026-02-04

This release represents a complete rewrite of the MDX Preview extension, introducing a two-mode security model, modern framework support, and extensive new features while maintaining backward compatibility with existing MDX workflows.

### Added

#### Core Features

- **Two-Mode Rendering System**: Safe Mode (static HTML, no JS) for untrusted workspaces; Trusted Mode (full React evaluation) for trusted workspaces
- **Workspace Trust Integration**: Respects VS Code's workspace trust model with explicit opt-in for script execution
- **Preview Themes**: 15+ preview themes (GitHub, Atom, Solarized, etc.) with auto light/dark switching
- **Code Block Themes**: 23 syntax highlighting themes with configurable selection
- **Table of Contents**: Automatic TOC generation from headings with collapsible sections

#### Framework Support

- **Docusaurus**: Auto-detection, admonitions (:::note, :::tip, etc.), Tabs, TabItem, CodeBlock, Details components
- **Nextra**: Full support with Callout, Tabs, Cards, FileTree, Steps, Bleed components and `_meta.json` awareness
- **Astro Starlight**: Component shims for Starlight documentation sites
- **Next.js**: Image and Link component shims with MDX integration

#### Rich Content

- **Syntax Highlighting**: Shiki-based highlighting with language aliases (js->javascript, ts->typescript, etc.)
- **Mermaid Diagrams**: Client-side rendering of flowcharts, sequence diagrams, state diagrams, and more
- **Math Expressions**: KaTeX integration for inline and block math expressions
- **GitHub Alerts**: Support for NOTE, TIP, WARNING, CAUTION, IMPORTANT callouts
- **Raw HTML Support**: HTML passthrough in both rendering modes

#### Tailwind CSS

- **Live Compilation**: Real-time Tailwind utility class compilation in MDX previews (Trusted Mode)
- **Version Support**: Tailwind v4 with automatic detection
- **Smart Extraction**: Class extraction from MDX/JSX content and dependencies
- **Configuration**: Per-project settings via `mdx-preview.tailwind.*` or `.mdx-previewrc.json`

#### Configuration

- **Config File Support**: Per-project customization via `.mdx-previewrc.json` with JSON schema validation
- **Custom Plugin Loading**: Load custom remark/rehype plugins from workspace `node_modules` (Trusted Mode)
- **Component Mapping**: Auto-generate import statements for custom components via config file
- **Frontmatter Support**: Visual display of YAML frontmatter metadata in both modes

#### Developer Experience

- **Image Lightbox**: Click images to view full-size with zoom support
- **Clickable Stack Traces**: Error stack traces link to source file locations
- **Diagnostics**: Component detection with quick-fix code actions for unknown components
- **Dependency Watching**: Automatic preview refresh when imported local files change
- **MDX Link Navigation**: In-preview navigation between MDX documents
- **Stale Content Indicator**: Visual indicator when preview content is outdated

#### Architecture

- **Service Registry**: Centralized service lifecycle management with lazy initialization and ordered disposal
- **Monorepo Structure**: Organized into extension, webview-app, and shared packages
- **Module Prewarming**: Background module prewarming for faster first render
- **Cache Subsystem**: Unified cache lifecycle management with coordinated invalidation

### Changed

- **MDX 3**: Upgraded from MDX 1/2 to MDX 3 with modern unified ecosystem
- **React 18**: Upgraded from React 16/17 to React 18
- **TypeScript**: ES2022 target with strict mode enabled
- **Build System**: Vite-based webview build, esbuild for extension bundling
- **Module Resolution**: Enhanced-resolve with proper `exports` field and browser condition support
- **Test Infrastructure**: Unified on Vitest with integration test support

### Security

- **Content Security Policy**: Dynamic CSP generation based on trust state (strict for Safe Mode, relaxed for Trusted Mode)
- **Path Traversal Prevention**: File path validation to prevent directory traversal attacks
- **Trust Validation**: Central TrustManager with throwing assertions for security-critical operations
- **Binary Detection**: Automatic detection and rejection of binary files
- **Resource Limits**: Module loading depth and concurrency limits to prevent abuse

### Removed

- **Scroll Sync**: Removed bidirectional scroll synchronization (simplifies architecture)
- **Zoom Commands**: Removed zoom in/out/reset commands for simplification

---

<details>
<summary><strong>Alpha Releases (1.0.0-alpha.1 – 1.0.0-alpha.13)</strong></summary>

## [1.0.0-alpha.13] - 2026-02-03

### Added

- **Cache Subsystem**: Unified cache lifecycle management w/ coordinated invalidation
- **Security Enhancements**: Binary file detection, async path validation w/ symlink resolution, module fetching resource limits
- **Concurrency Controls**: Semaphore utility, module loading depth & concurrency limits, Tailwind cache concurrency limits
- **Commands**: `showEffectiveConfig` debugging command, `clearAllCaches` command
- **Module Prewarming**: Background module prewarming for faster first render
- **Utilities**: Async utilities (timeout, retry, fallback), debounce support for file watchers, keyed lazy import w/ ESM fallback
- **Shared Package**: NullableLRUCache, pure validation type guards, Semaphore utility
- **Webview**: Keyboard navigation for shim components
- **Marketplace**: Added badges (version, installs, license), `engines.node` requirement (>=18.0.0)

### Changed

- **Zoom Commands Removed**: Removed zoom feature for simplification (zoomIn, zoomOut, resetZoom)
- **Architecture**: Extracted TailwindCache to separate module, centralized SVG icons in shared package, split monolithic constants into modular folder
- **Config System**: Added key groups & onDidChangeKey convenience method, simplified config resolution
- **Logging**: Reactive debug output, extracted createTaggedLoggerFactory to shared
- **Module System**: Improved import extractor regex coverage, extracted shared resolver logic
- **Error Handling**: Moved module error factories to shared package, added non-throwing tryRequireTrustedMode helpers

### Fixed

- Fixed `.mdx` file extension declaration in manifest
- Fixed `test:webview` script to run actual webview tests
- Added missing `onCommand:` activation events for all commands
- Fixed README command wording inconsistencies
- Fixed license consistency (GPL-3.0-or-later)
- Consolidated validation exports & removed dead code

### Documentation

- Added services ARCHITECTURE.md w/ validation type exports
- Added known vulnerabilities section to security docs
- Updated architecture & caching documentation
- Added security review date

### Style

- Standardized comments across all packages to imperative lowercase style guide

### Build

- Added `@vscode/vsce` to devDependencies
- Excluded `*.vsix` files from packaging
- Updated CI workflow configuration
- Updated test infrastructure w/ integration tests

## [1.0.0-alpha.12] - 2026-01-30

### Added

- **Shared Package Expansion**: Centralized config enums/defaults/schema, logging types, module error types w/ suggestions, callout normalization, codegen scripts
- **Lazy Import Utility**: `lazyImport()` for deferred module loading
- **Circular Dependency Detection**: ServiceRegistry now detects circular dependencies
- **PathCache & WatchableCache**: New cache utilities for extension
- **Resilient Shim Loading**: Retry & fallback support for webview shim loading
- **Conditional Shim Preloading**: Generic shims now preload based on usage

### Changed

- **Shared Package Architecture**: Component registry moved to shims module, LRUCache & ContentHashCache moved to shared
- **Extension Types**: Centralized types directory, shared error types & config enums
- **Service Registry**: Subsystem registration for resolver & meta subsystems
- **Preview Subsystem**: Extracted Preview class & commands from PreviewManager
- **Config System**: Simplified config caching & TypeScript config resolution
- **Module System**: Simplified resolver strategies, shared file prober, improved transform pipeline
- **Webview Architecture**: Granular React contexts for reduced re-renders, ModuleRegistry subsystem extraction, context factory pattern
- **Build System**: Production optimizations, browser mainField in esbuild, parallel builds w/ concurrently

### Performance

- **Lazy Loading**: Babel, MDX compilers, PostCSS, KaTeX CSS, & framework CSS now lazy-load on demand
- **Resolver Caching**: fs.statSync calls cached w/ 5s TTL, async resolution w/ parallel file probing
- **Shiki Optimization**: O(1) language lookup & lazy highlighter initialization
- **Webview Optimizations**: React.memo for components, cached Mermaid init, parallel dependency fetching, memory-based LRU eviction, O(1) style tracking
- **Tailwind**: Scan cache & improved detector w/ find-up utility
- **DependencyWatcher**: LRU eviction to bound memory

### Fixed

- **Framework Shims**: Docusaurus detection, Starlight tabs, preload alias resolution
- **Webview Components**: Misc component improvements & utility updates

### Build

- **Dependencies**: Moved sass/typescript to devDependencies, added tsconfck
- **Bundle Size**: Comprehensive .vscodeignore cleanup for smaller VSIX
- **TypeScript**: Replaced TS compiler w/ tsconfck for config parsing, Sucrase for transpilation

### Documentation

- Refreshed README w/ new architecture docs
- Added service architecture guide & expanded trust validation docs

## [1.0.0-alpha.11] - 2026-01-21

### Added

- **Nextra Framework Support**: Full Nextra support with component shims (Callout, Tabs, Cards, FileTree, Steps, Bleed), `_meta.json` awareness, and frontmatter extensions
- **Language Aliases**: Code block language aliases (`js`->`javascript`, `ts`->`typescript`, `sh`->`bash`, etc.)
- **Mermaid Theme Setting**: Configurable Mermaid diagram theme via `mdx-preview.preview.mermaidTheme`
- **MDX Link Navigation**: New `openMdxLinksInPreview` setting for in-preview navigation
- **Monorepo Architecture**: Restructured into `@mdx-preview/shared`, `compiler`, and `module-system` packages
- **Service Infrastructure**: SingletonService, BaseWatcher, SubscriberManager, and EffectivePreviewConfig patterns
- **Component System**: BaseCallout/BaseTabs factories, component classifier, registry parity validation
- **Diagnostics**: Component detection with quick-fix code actions
- **Testing**: Security unit tests and example projects (admonitions, docusaurus, nextjs, nextra, starlight)

### Changed

- **Architecture**: Services to SingletonService pattern, watchers to BaseWatcher, module resolution to UnifiedResolver
- **Code Style**: Standardized terse comment style across codebase
- **CSS Architecture**: Extracted base component styles to `base/styles/` folder
- **Examples**: Consolidated Nextra and Next.js examples into single index.mdx files
- **Tailwind**: Added v3 deprecation warning
- **Generic Shims**: Fixed `Tabs`, `TabItem`, `Tab`, `Details` alias registration

### Fixed

- **Starlight FileTree**: Minor styling and structure improvements
- **CodeBlock CSS**: Import CodeBlock.css in webview index.tsx
- **Babel Interop**: Added `__esModule` markers for proper interop
- **Shim Components**: Updated to use shared utilities and fixed styling

### Removed

- **Legacy Directories**: Removed old module-fetcher, transpiler, shared-types, and module-loader directories
- **Example Files**: Consolidated redundant Nextra and Next.js example files

## [1.0.0-alpha.10] - 2026-01-14

### Added

- **Service Registry**: Centralized service lifecycle management with lazy initialization and ordered disposal
- **ConfigManager**: Type-safe configuration access with caching and change notifications
- **ErrorReporter**: Centralized error handling with context-aware reporting and notifications
- **EvaluationEngine**: Extracted MDX evaluation logic for better testability and separation of concerns
- **PreviewContainer**: New webview component for unified preview content rendering
- **FileScanValidator**: Improved Tailwind class extraction with validation
- **Plugin Builder**: Configurable MDX pipeline with custom plugin support
- **PackageJsonWatcher**: Watch package.json changes for dependency tracking

### Changed

- **Module Loader**: Split webview module-loader into focused modules (loadModule, preload, require, aliases)
- **Security Module**: Reorganized DOMPurify config into allowlist, processors, and safeModeStyles modules
- **Preview System**: Integrated service registry throughout preview subsystem
- **Watcher System**: Updated all watchers to use service registry pattern
- **Extension Core**: Refactored extension activation to use service registry
- **Hook Extraction**: Extracted `useImageLightbox` and `useSafeModeProcessing` hooks for reusability

### Removed

- **ThemeContext**: Removed unused ThemeContext in favor of direct theme management
- **domPurifyConfig**: Split into separate focused modules (allowlist, processors, safeModeStyles)

### Style

- Updated CSS across all webview components for consistency
- Improved framework shim component styles (Docusaurus, Starlight)

## [1.0.0-alpha.9] - 2026-01-12

### Added

- **Tailwind CSS Support**: Live compilation of Tailwind utility classes in MDX previews (Trusted Mode only)
  - Auto-detection of Tailwind config and CSS entry files
  - Support for both Tailwind v3 and v4
  - Smart class extraction from MDX/JSX content and dependencies
  - LRU caching with configurable TTL for compiled CSS
  - Configuration via `mdx-preview.tailwind.*` settings
- **Tailwind Config Watcher**: Auto-refresh preview when Tailwind config or entry CSS changes

### Changed

- **Import Resolution**: Extracted shared import resolution utility for dependency watching
- **rehype-raw**: Switched to official `rehype-raw` package with proper MDX passThrough configuration

### Fixed

- **Raw HTML Parsing**: Fixed GitHub alerts and KaTeX output not rendering correctly in Trusted Mode

## [1.0.0-alpha.8] - 2026-01-11

### Added

- **Framework Support**: Auto-detect Docusaurus, Next.js, and Astro Starlight from workspace dependencies
- **Component Shims**: Framework-compatible components (Tabs, Cards, Details, Image, Link) in Trusted Mode
- **Admonitions**: Docusaurus-style admonitions (:::note, :::tip, :::warning, :::caution)
- **Transpiler Fallback**: Automatic fallback from Sucrase to Babel for improved compatibility

### Changed

- **Module Fetcher**: Refactored into specialized handlers (CSS, SASS, Image, JSON, Script)
- **Preview System**: Decomposed preview-manager into focused modules (Configuration, DocumentHandler, Initializer, Bridge)
- **Theme System**: Reorganized into dedicated `/theme` module with improved structure
- **Watcher System**: Added WatcherManager and ConfigWatcher for better coordination

## [1.0.0-alpha.7] - 2026-01-09

### Added

- **Configuration File Support**: Per-project customization via `.mdx-previewrc.json` files with JSON schema validation
- **Custom Plugin Loading**: Load custom remark/rehype plugins from workspace `node_modules` (Trusted Mode only)
- **Component Mapping**: Auto-generate import statements for custom components via config file
- **Dependency Watching**: Automatic preview refresh when imported local files change

### Changed

- **Preview Subsystem**: Reorganized into `preview/config/` and `preview/watchers/` directories for better maintainability
- **Webview Components**: Reorganized component directory structure (ErrorBoundary, LoadingBar, TrustBanner)
- **MDX Transpiler**: Integrated plugin loader and component mapping support

### Documentation

- Added custom plugins example project (`examples/custom-plugins/`)
- Updated basic example with component demo

## [1.0.0-alpha.6] - 2026-01-08

### Added

- **Shared Types Package**: New `@mdx-preview/shared-types` package for type sharing between extension and webview
- **Structured Errors**: Structured error types and user-friendly error messages in extension
- **Clickable Stack Traces**: Error stack traces in webview now link to source file locations
- **Image Lightbox**: Click images to view full-size with zoom support
- **Zoom Controls**: Preview zoom commands (`Cmd+=`/`Ctrl+=` to zoom in, `Cmd+-`/`Ctrl+-` to zoom out, `Cmd+0`/`Ctrl+0` to reset)
- **Lazy Image Loading**: Images now load lazily for better performance

### Changed

- **Preview Manager**: Extracted StatusBarManager, CustomCssWatcher, DocumentTracker, and TypeScriptConfigResolver into separate helper classes
- **MDX Transpiler**: Extracted shared plugins into dedicated module; added rehype-lazy-images plugin
- **Module Fetcher**: Integrated structured errors with improved logging
- **Extension Lifecycle**: Improved lifecycle management with comprehensive test coverage
- **Mermaid Rendering**: Extracted into reusable `useMermaidRendering` hook

### Documentation

- Updated README with new features and fixed repository URLs
- Updated example MDX showcase with Calculator component

## [1.0.0-alpha.5] - 2026-01-07

### Added

- **Preview Themes**: MPE-style preview themes (GitHub, Atom, Solarized, etc.) via `mdx-preview.preview.previewTheme` setting
- **Code Block Themes**: Configurable syntax highlighting themes (24 options) via `mdx-preview.preview.codeBlockTheme` setting
- **Theme Commands**: Quick pick commands for selecting preview and code block themes
- **Auto Theme Switching**: Automatically switch between light/dark themes based on VS Code color theme

### Changed

- **Shiki Theming**: Switched from bundled themes to CSS variable-based theming for flexible customization
- **CSS Styling**: Updated preview CSS to better mirror VS Code's native markdown preview

### Removed

- **Scroll Sync**: Removed bidirectional scroll synchronization feature (simplifies architecture)

## [1.0.0-alpha.4] - 2026-01-06

### Added

- **Safe Mode Parity**: Syntax highlighting, math expressions, and GitHub alerts now work in Safe Mode
- **Frontmatter Passthrough**: Both Safe and Trusted modes now pass frontmatter to the webview

### Changed

- Updated transpiler pipelines with remark-math, rehype-katex, rehype-shiki, and remark-github-alerts
- `compileToSafeHTML` now returns `SafeHTMLResult` with html and frontmatter fields

### Fixed

- Mermaid placeholder test assertions updated for container-based rendering

## [1.0.0-alpha.3] - 2025-01-04

### Added

- **Syntax Highlighting**: Shiki-based syntax highlighting for code blocks with theme support
- **Mermaid Diagrams**: Client-side rendering of Mermaid diagrams (flowcharts, sequence diagrams, state diagrams, etc.)
- **GitHub Alerts**: Support for GitHub-style alerts/callouts (NOTE, TIP, WARNING, CAUTION, IMPORTANT)
- **Math Expressions**: KaTeX integration for rendering inline and block math expressions (via rehype-katex and remark-math)
- **Frontmatter Display**: Visual display of YAML frontmatter metadata
- **Code Block Component**: Enhanced code block rendering with language labels and styling
- **Raw HTML Support**: rehype-raw plugin for HTML passthrough in safe mode

### Changed

- **MDX Transpiler**: Enhanced to extract and pass frontmatter metadata to webview
- **Content Security Policy**: Updated to allow inline styles for Shiki and KaTeX
- **Module Transform**: Improved handling of TypeScript and transpilation edge cases
- **Webview Components**: Integrated new rendering components for rich content
- **Build System**: Added esbuild configuration for extension bundling

### Fixed

- ESLint configuration now properly excludes .mjs files from type checking

## [1.0.0-alpha.2] - 2025-01-03

### Added

- **Table of Contents**: Automatic TOC generation from headings with collapsible sections
- **Scroll Synchronization**: Bi-directional scroll sync between editor and preview
- **Stale Content Indicator**: Visual indicator when preview content is outdated
- **Trust Banner**: Informational banner explaining trust mode differences
- **Source Position Tracking**: rehype-sourcepos plugin for accurate source mapping
- **Theme Context**: Centralized theme management for webview components
- **Heading Auto-linking**: Automatic ID generation and anchor links for all headings

### Changed

- **Module Resolution**: Enhanced error handling and logging for failed module loads
- **Babel Transpilation**: Improved error messages and configuration handling
- **Preview Manager**: Refactored to support TOC generation and scroll sync
- **Workspace Manager**: Better lifecycle management and event handler disposal
- **Test Infrastructure**: Added integration tests and webview component tests

### Fixed

- Improved error handling in module fetcher for missing dependencies
- Better workspace event cleanup on extension deactivation
- Enhanced RPC communication reliability between extension and webview

## [1.0.0-alpha.1] - 2025-01-02

### Added

- **Safe Mode**: Static HTML rendering without JavaScript execution for untrusted workspaces
- **Trusted Mode**: Full MDX component evaluation with live preview for trusted workspaces
- **Workspace Trust Integration**: Respects VS Code's workspace trust model
- **Security**: Content Security Policy (CSP) for webview protection
- **Security**: Path traversal prevention for module loading
- **Modern Build System**: Vite-based webview build with hot reload support

### Changed

- **MDX 3**: Upgraded from MDX 1/2 to MDX 3 with modern unified ecosystem
- **React 18**: Upgraded from React 16/17 to React 18 with concurrent features
- **TypeScript**: Upgraded to ES2022 target with strict mode enabled
- **Module Resolution**: Switched to enhanced-resolve for proper `exports` field and browser condition support
- **Test Infrastructure**: Unified on Vitest (removed Jest)

### Fixed

- Browser-aware module resolution now properly handles `exports` conditions
- `node:` prefixed imports are now correctly recognized as core modules
- React-DOM preloading now provides correct APIs for both `react-dom` and `react-dom/client`
- Workspace event handlers are now properly disposed on extension deactivation

### Security

- Safe Mode prevents all script execution by default
- Trusted Mode requires explicit opt-in via workspace trust + configuration
- CSP restricts script sources and prevents inline script injection

</details>

---

<details>
<summary><strong>Legacy Releases (v0.1.1 – v0.3.0)</strong></summary>

The following releases were part of the original extension by [xyc](https://github.com/xyc):

## [0.3.0] - 2020-04-30

- Upgraded TypeScript to 3.8.3
- Support SASS version `^1.26.3`
- Bug fix: Don't resolve dependency path `..` as npm module
- Updated test scripts

## [0.2.2] - 2019-09-21

- Fixed Windows path issues ([#13](https://github.com/xyc/vscode-mdx-preview/issues/13))

## [0.2.1] - 2019-05-07

- TypeScript fix: tsconfig target default to ESNext

## [0.2.0] - 2019-05-07

- Added TypeScript support ([#1](https://github.com/xyc/vscode-mdx-preview/issues/1))
- Added dynamic imports support ([#3](https://github.com/xyc/vscode-mdx-preview/pull/3))
- Added hot update for dependent files ([#5](https://github.com/xyc/vscode-mdx-preview/issues/5))

## [0.1.5] - 2019-04-13

- Added preview refresh button

## [0.1.4] - 2019-04-08

- Updated webview DOM structure (default renders to #root)

## [0.1.3] - 2019-04-08

- Fixed issue [#2](https://github.com/xyc/vscode-mdx-preview/issues/2)
- Updated default React to 16.8.6
- Documentation update

## [0.1.2] - 2019-04-02

- Fixed typo in documentation

## [0.1.1] - 2019-04-01

- Initial release

</details>
