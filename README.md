<p align="center">
  <img src="brand/aorta-banner.png" alt="Aorta — Native VS Code-class editor written in Blood" width="100%">
</p>

> **Linux-only fork — read this first.**
>
> This repository is a personal fork of [Aorta](https://github.com/aarushvan/Aorta) stripped down to **Linux x86_64 only**. We removed **macOS support**, **Windows support**, and **extension (VSIX) support** from the codebase, the website, the CI, and the docs, and deleted the `mac/`, `windows/`, and `bench/` trees along with the Windows/macOS tooling.
>
> - **We're not expecting anyone except Linux users to use this.** If you're on macOS, Windows, or non-x86_64 Linux, this is not for you — please use the [upstream project](https://github.com/aarushvan/Aorta) instead.
> - **We're not merging back upstream, and we're not pulling updates from upstream.** This is a one-way fork: it will diverge permanently and will not track upstream releases or changes.
> - **We're not supporting this for anyone else.** We won't fix, test, review, or accept issues/PRs targeting macOS, Windows, or any platform other than Linux x86_64.
> - **We're not accepting contributions.** This is a personal fork maintained for our own Linux use; we're not looking for collaborators and won't review or merge external pull requests.

---

<p align="center">
  <a href="#install"><b>Download &amp; set up</b></a> &middot;
  <a href="docs/USER-GUIDE.md">User guide</a> &middot;
  <a href="ARCHITECTURE.md">Architecture</a> &middot;
  <a href="SECURITY.md">Security</a>
</p>

<p align="center"><sub>For download verification details, see the <a href="SECURITY.md">security policy</a>.</sub></p>

![Aorta editing Blood source with Explorer, breadcrumbs and minimap](docs/screenshots/aorta-editor-hero.png)

---

## Install

**Linux · x86_64** — **[AppImage (6.85 MiB)](https://github.com/aarushvan/Aorta/releases/download/v0.1.3.5/Aorta-0.1.3.5-x86_64.AppImage)** · [Debian/Ubuntu `.deb` (4.87 MiB)](https://github.com/aarushvan/Aorta/releases/download/v0.1.3.5/aorta_0.1.3.5_amd64.deb) · [Portable `.tar.gz` (6.12 MiB)](https://github.com/aarushvan/Aorta/releases/download/v0.1.3.5/Aorta-0.1.3.5-linux-x86_64.tar.gz)

Built and smoke-tested on Ubuntu 24.04 (Wayland/X11 + Vulkan). Verify against [`SHA256SUMS.txt`](https://github.com/aarushvan/Aorta/releases/download/v0.1.3.5/SHA256SUMS.txt). [Browse all releases](https://github.com/aarushvan/Aorta/releases) · [Release verification](SECURITY.md) · [Linux packaging](docs/LINUX-PACKAGING.md)

---

## Progress

<p align="center">
  <img src="brand/progress-card.svg" alt="Aorta progress: 406/406 VS Code 1.151.0 port ledger rows, 105/105 desktop modules wired" width="100%">
</p>

Tracked against **Visual Studio Code 1.151.0** (`527` total rows: `306 ported`, `100 alike`, `0 partial`, `0 missing`, `121 left_out`). Recount anytime with:

```bash
node docs/port-ledger.mjs --check --check-md   # validates docs/port-ledger.json and docs/PORT-LEDGER.md
```

The ledger measures **mapped code coverage**, not feature-for-feature identity with Electron VS Code. All **105 / 105** modules under [`mods/`](mods/) are wired into `app/package.blood`.

---

## Why Aorta

- **Tiny native binary.** No JavaScript engine, Electron, or webview — pure Blood compiled ahead of time to a single stripped executable.
- **VS Code workflows.** Default keybinding table, chords and `when` clauses, Command Palette, Quick Open, splits, tabs, breadcrumbs, minimap, Explorer, Find in Files with replace preview, integrated terminal, Git source control & diff views, Run and Debug UI, Settings UI, and themes.
- **Deep editing model.** Multi-cursor & box selection, smart select, linked tag rename, surround, sort/join/case/subword ops, comment toggling, indent detection, `.editorconfig`, Unicode highlighting, autosave, and encoding detection.
- **Language smarts without a server.** ~40 bundled TextMate grammars (Oniguruma), built-in lexers (Blood included), outline, completion, snippets, Emmet, signature help, hover, inlay hints, formatters, and an optional LSP client (`aorta.lsp`).
- **Bring your VS Code setup.** One-click **Import from VS Code** on the Welcome screen imports supported `settings.json`, `keybindings.json`, and themes.
- **Careful with your files.** Workspace Trust, safe saves, post-save integrity checks, crash recovery, local history, and zero telemetry.

---

## Known limitations

- **No JS extension host & no bundled LSP/DAP servers.** Local extension support is data-only (themes, grammars, snippets, languages, icon themes). See [`docs/LSP-DAP-GUIDE.md`](docs/LSP-DAP-GUIDE.md) to connect external stdio servers or `lldb-dap`.
- **Linux is the only target.** Windows and macOS support have been removed from this tree. Window minimize/toggle-maximize currently use stubs and Trash uses `$HOME/.Trash` — see [`docs/LINUX-READINESS.md`](docs/LINUX-READINESS.md).
- **Experimental toolchain.** Aorta is pinned to the pre-release Blood `0.0.23` toolchain.
- **Atomic save race window.** See [`SECURITY.md`](SECURITY.md) and [`core/disk.blood`](core/disk.blood).
- **Intentionally left out.** Notebooks, agents/chat window, telemetry, surveys, auto-update, and Electron/DOM-only pieces are `left_out` in [`docs/port-ledger.json`](docs/port-ledger.json).

---

## Build & test from source

Linux x86_64 requires **Blood `0.0.23`** on `PATH` (or `BLOOD_HOME`), clang, and the Linux desktop libraries listed in [`pkg/ui/package.blood`](pkg/ui/package.blood) (Wayland/X11, wgpu/Vulkan, HarfBuzz, FreeType).

```bash
# Type-check and test the whole workspace
blood check app
blood test app --engine native

# Optimised, stripped release build
blood load --stage-only .
blood build aorta.app.main --release --opt z -o aorta
./aorta .
```

Packaging (AppImage / `.deb` / portable `.tar.gz`) lives in [`linux/`](linux/) — see [`docs/LINUX-PACKAGING.md`](docs/LINUX-PACKAGING.md).

---

## How it was built

Aorta started as a bet: can you build a genuinely fast, VS Code-class desktop editor **purely in Blood** — no Electron, no webview, no JS runtime — and track every single module honestly against VS Code 1.151.0?

The codebase was built with parallel AI coding agents, with every port verified by native tests and tracked in [`docs/port-ledger.json`](docs/port-ledger.json). Automated checks validate the ledger and README links.

See [`ARCHITECTURE.md`](ARCHITECTURE.md) for how the layers, concurrency model, and repository layout fit together.

---

## Contributing

**We're not accepting contributions.** This is a personal fork maintained for our own Linux x86_64 use; we're not looking for collaborators and won't review or merge external pull requests. Original Aorta code remains dual-licensed under **MIT OR Apache-2.0** — see [`CONTRIBUTING.md`](CONTRIBUTING.md), [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) and [`CODE-OSS-NOTICES.md`](CODE-OSS-NOTICES.md) for the upstream licensing and attribution details.

## License & Acknowledgements

Original Aorta code is dual-licensed under **[MIT](LICENSE-MIT)** OR **[Apache-2.0](LICENSE-APACHE)** at your option. Ported and third-party components (VS Code / Code - OSS, RSCode, Codicons, Seti UI, Oniguruma, `vscode-textmate`, grammars, themes, and vendored Blood `pkg/`/`std/`) remain under their upstream licenses documented in [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) and [`CODE-OSS-NOTICES.md`](CODE-OSS-NOTICES.md).

Aorta is not affiliated with or endorsed by Microsoft.