# Aorta Architecture

Aorta is **Blood all the way down**: editor logic, window chrome, text layout, and the UI toolkit are Blood compiled ahead of time into one native executable. A JavaScript engine, browser, Electron, and webview are not part of the binary.

## Layers

| Layer | Where | What it does |
| --- | --- | --- |
| **Vendored platform & toolkit** | [`pkg/`](pkg/), [`std/`](std/) (pinned Blood revision `2d107f1`) | `ui`, `ui.app`, `ui.View`, `ui.desktop` windowing and drawing; `ui.terminal`, `vt`, and `pty` for real terminals; `syntax` for fast built-in language lexers; `walk` and `watch` for filesystem traversal and change events; standard library. Read-only inputs, never edited. Bundled TextMate grammars and the Oniguruma engine live in `mods/textmate`. |
| **Desktop application** | [`app/`](app/) — package `aorta.app`, entry `aorta.app.main` | `ui.app.Runner` window loop and `Msg` handling, app state, layout, input/keymap routing, editor surface, Explorer, search, terminal, Source Control, debugger UI, LSP/DAP wiring, Settings, and theme UI. |
| **Core editor library** | [`core/`](core/) — root package `aorta`, 43 `.blood` files | Shared editor primitives: document/position helpers, selection and viewport math, folding, find flags, trust, autosave/save state, the safe-save disk protocol, LSP framing, formatting, diagnostics, and more. |
| **Feature modules** | [`mods/`](mods/) — 107 packages named `aorta.<name>` | One folder per feature, each with its own `package.blood` and tests (most also have a README). All 107 are wired into the app (106 direct + 1 transitive `shellintegration`). |
| **Build & packaging** | [`linux/`](linux/), [`tools/`](tools/) | Linux AppImage/`.deb`/portable packaging scripts and metadata, plus utility scripts. |
| **Tracking** | [`docs/`](docs/), [`dashboard/`](dashboard/) | VS Code port ledger (`port-ledger.json`, `port-ledger.mjs`, `PORT-LEDGER.md`), screenshots, and a local-only Node 22+ progress dashboard. |

## Concurrency model

The UI thread never blocks on long work. After the first painted frame (`StartupGate`, `STARTUP_SETTLE_MS = 800`), the app runs worker tasks for Quick Open indexing, text search, Git, blame, syntax tokenisation, diff computation, Explorer file operations, LSP, and DAP. Workers exchange messages over channels and are polled each frame. Plain owned state lives inside the `ui.app.Runner` state (`std.Storable`); linear resources such as process handles and channels live beside the runner. Language servers and debug adapters are started only by explicit user action.

## Extension model

Aorta never executes code from an extension. `aorta.extensions` / `aorta.extview` parse manifests, unpack VSIX archives with path-traversal and size limits, and expose only data-driven contributions (themes, grammars, snippets, languages, icon themes). Extensions with a `main`/`browser` entry or code-backed contributions are shown as not supported.

## Repository layout

| Path | Contents |
| --- | --- |
| [`app/`](app/) | Desktop application (`aorta.app`): window loop, state, palette, search, terminal, themes, debugger, SCM, and LSP wiring. |
| [`core/`](core/) | Core editor library (`aorta`): text/position helpers, trust, viewport, folding, find, and safe disk-save logic (43 `.blood` files). |
| [`mods/`](mods/) | 105 feature module directories, each with its own `package.blood` and tests. See [`mods/README.md`](mods/README.md). |
| [`pkg/`](pkg/), [`std/`](std/) | Vendored Blood packages and standard library (read-only, pinned at `2d107f1`). |
| [`linux/`](linux/) | Linux packaging: AppImage/`.deb`/portable `.tar.gz` builders, `.desktop` entry, AppStream metadata, and verification scripts. |
| [`tools/`](tools/) | Utility scripts (`check-commands.mjs`, `check-downloads.mjs`). |
| [`docs/`](docs/) | Port ledger ([`port-ledger.json`](docs/port-ledger.json), [`port-ledger.mjs`](docs/port-ledger.mjs), [`PORT-LEDGER.md`](docs/PORT-LEDGER.md)), screenshots, and the [user guide](docs/USER-GUIDE.md). |
| [`dashboard/`](dashboard/) | Local progress dashboard (`./dashboard/Open.ps1`, requires Node 22+). |
| [`brand/`](brand/), [`assets/`](assets/) | Aorta Byte icons, banner, progress SVG, and artwork (see [`brand/README.md`](brand/README.md)). |
| [`.github/`](.github/) | Issue forms, PR template, labeler, and CI workflows (`checks.yml`). |

For module conventions see [`mods/README.md`](mods/README.md); for contribution rules see [`CONTRIBUTING.md`](CONTRIBUTING.md).
