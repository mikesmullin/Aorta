# AGENTS.md

Guide for AI coding agents and contributors working in **Aorta**.

## Project Overview

- **Language:** Pure **Blood** (`0.0.23` pinned) compiled ahead of time into a single native executable (`aorta.app.main`). No Electron, webview, or JS runtime.
- **License:** Original Aorta code is dual-licensed **MIT OR Apache-2.0**. Vendored/ported upstream code keeps its upstream license (`THIRD-PARTY-NOTICES.md`, `CODE-OSS-NOTICES.md`).
- **Layout:** See [`ARCHITECTURE.md`](ARCHITECTURE.md). `pkg/` and `std/` are read-only vendored Blood packages.

## Build & Test Rules

Run `blood` directly against the workspace. `workspace.blood` pins the `0.0.23` toolchain; if your local checkout differs, set `BLOOD_TOOLCHAIN=0.0.23` (and install that toolchain) so the pin is satisfied:

```bash
# Desktop app
blood check app
blood test app --engine native
blood test app -k "<filter>" --engine native

# Feature module
blood check mods/<mod>
blood test mods/<mod> --engine native

# Ledger & README link validation (Node only)
node docs/port-ledger.mjs --check --check-md
node docs/check-links.mjs
```

- **Headless by default:** Never open GUI windows or touch the real OS clipboard during automated tests.
- **Keep `docs/port-ledger.json` and `docs/PORT-LEDGER.md` in sync:** Edit `port-ledger.json`, regenerate with `node docs/port-ledger.mjs --write-md`, and verify with `--check --check-md`.
- **File safety:** Keep all edits focused, preserve UTF-8 handling, and avoid redundant full-document clones in draw/input/idle paths.
