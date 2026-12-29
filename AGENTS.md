# AGENTS.md

Guide for AI coding agents working in **Aorta** — a Linux x86_64-only personal fork (see `README.md` for the fork notice).

## Project Overview

- **Language:** Pure **Blood** (`0.0.23` pinned in `workspace.blood`) compiled ahead of time into a single native executable (`aorta.app.main`). No Electron, webview, or JS runtime.
- **Layout:** `app/` (desktop app), `core/` (editor library), `mods/` (feature modules), `pkg/` + `std/` (read-only vendored Blood packages). `pkg/ui/linux/` and `pkg/ui/ui_icons.h` are vendored from Blood v0.0.23 — the Linux build fails without them.
- **License:** Original Aorta code is dual-licensed **MIT OR Apache-2.0**. Vendored/ported upstream code keeps its upstream license.

## Toolchain

`blood` is not on PATH; it lives at `~/.blood/bin/blood`. The workspace pins `0.0.23`, and a newer default toolchain (e.g. 0.0.24) is rejected by the pin — always set `BLOOD_TOOLCHAIN=0.0.23`:

```bash
export PATH="$HOME/.blood/bin:$PATH"
export BLOOD_TOOLCHAIN=0.0.23
```

## Build & Test

```bash
# Typecheck/semantic gate — the main verification (the docs/ ledger & link-check tools were removed)
blood check app
blood check mods/<mod>

# Release build → bin/aorta
blood build aorta.app.main --release --opt z -o bin/aorta

# Tests (native engine)
blood test app --engine native
blood test app -k "<filter>" --engine native
blood test mods/<mod> --engine native
```

- **Test limitation:** the native test engine refuses UI-heavy modules in this environment (pre-existing; fails identically on untouched code). `blood check` is the reliable gate.
- **Headless by default:** never open GUI windows or touch the real OS clipboard during automated tests.

## Install Layout

The app reads its icon fonts (`codicon.ttf`, `seti.ttf`) from the binary's own directory (`/proc/self/exe` resolves symlinks), so keep them beside the binary:

```
bin/aorta  bin/codicon.ttf  bin/seti.ttf
~/.local/bin/aorta → /workspace/tmp/Aorta/bin/aorta   (symlink)
```

`bin/` is gitignored (build output). Rebuild after source changes; fully restart Aorta to pick up the new binary.

## File Safety

Keep all edits focused, preserve UTF-8 handling, and avoid redundant full-document clones in draw/input/idle paths.