<p align="center">
  <img src="brand/aorta-banner.png" alt="Aorta — Native VS Code-class editor written in Blood" width="100%">
</p>

> **Linux-only fork — read this first.**
>
> This is a personal fork of [Aorta](https://github.com/aarushvan/Aorta) stripped down to **Linux x86_64** and cut back to a minimal editor focused on **file browsing, editing, and search**. It is not the full-featured upstream editor.
>
> **What was removed:**
> - **Platforms & extensions:** macOS, Windows, and VSIX extension support (code, website, CI, and docs); deleted the `mac/`, `windows/`, and `bench/` trees along with the Windows/macOS tooling.
> - **Features:** integrated terminal, Markdown preview, Test Explorer, Tasks, snippets, the Help menu & About dialog, the Welcome screen, the automatic updater, Git source-control operations (stage/commit/push/branch/blame/merge — *change decorations and diff views are kept*), Remote Window/SSH, and the interactive debugger.
> - **Repo cruft:** the `docs/` folder, Windows PowerShell tooling (`*.ps1`), and external CI/CD (`.coderabbit.yaml`).
>
> **What remains:** Explorer & file browsing, the editing model (multi-cursor, box selection, splits, tabs, completion, Emmet, signature help, hover, inlay hints), Find in Files, Git change decorations & diff views, an optional LSP client, Settings/themes (including VS Code import), and Workspace Trust.
>
> - **We're not expecting anyone except Linux users to use this.** If you're on macOS, Windows, or non-x86_64 Linux — or you want the full feature set — please use the [upstream project](https://github.com/aarushvan/Aorta) instead.
> - **We're not merging back upstream, and we're not pulling updates from upstream.** This is a one-way fork: it diverges permanently and will not track upstream releases or changes.
> - **We're not supporting this for anyone else.** We won't fix, test, review, or accept issues/PRs targeting anything other than Linux x86_64.
> - **We're not accepting contributions.** This is a personal fork maintained for our own Linux use; we're not looking for collaborators and won't review or merge external pull requests.

---

## Install

This fork is **built from source** — no releases are published here. See [Build & test from source](#build--test-from-source) below.

The upstream project publishes Linux x86_64 AppImage / `.deb` / `.tar.gz` binaries; those are the full-featured editor, not this trimmed fork.

---

## Why Aorta

- **Tiny native binary.** No JavaScript engine, Electron, or webview — pure Blood compiled ahead of time to a single stripped executable.
- **Fast, focused editing.** Default keybinding table, chords and `when` clauses, Command Palette, Quick Open, splits, tabs, breadcrumbs, minimap, Explorer, Find in Files with replace preview, Git change decorations & diff views, Settings UI, and themes.
- **Deep editing model.** Multi-cursor & box selection, smart select, linked tag rename, surround, sort/join/case/subword ops, comment toggling, indent detection, `.editorconfig`, Unicode highlighting, autosave, and encoding detection.
- **Language smarts without a server.** ~40 bundled TextMate grammars (Oniguruma), built-in lexers (Blood included), outline, completion, Emmet, signature help, hover, inlay hints, formatters, and an optional LSP client (`aorta.lsp`).
- **Bring your VS Code setup.** Import supported `settings.json`, `keybindings.json`, and themes from VS Code.
- **Careful with your files.** Workspace Trust, safe saves, post-save integrity checks, crash recovery, local history, and zero telemetry.

---

## Known limitations

- **Minimal by design.** This fork has been cut back to file browsing, editing, and search — see the notice at the top for exactly what was removed.
- **No JS extension host & no bundled LSP/DAP servers.** Local extension support is data-only (themes, grammars, languages, icon themes).
- **Linux is the only target.** Window minimize/toggle-maximize currently use stubs and Trash uses `$HOME/.Trash`.
- **Experimental toolchain.** Aorta is pinned to the pre-release Blood `0.0.23` toolchain.
- **Atomic save race window.** See [`core/disk.blood`](core/disk.blood).

---

## Build & test from source

Linux x86_64 requires **Blood `0.0.23`** on `PATH` (or `BLOOD_HOME`), clang, and the Linux desktop libraries listed in [`pkg/ui/package.blood`](pkg/ui/package.blood) (Wayland/X11, wgpu/Vulkan, HarfBuzz, FreeType).

```bash
# Type-check the workspace
blood check app

# Optimised, stripped release build
blood load --stage-only .
blood build aorta.app.main --release --opt z -o aorta
./aorta .
```

Packaging (AppImage / `.deb` / portable `.tar.gz`) lives in [`linux/`](linux/).

---

## How it was built

Aorta started as a bet: can you build a genuinely fast, VS Code-class desktop editor **purely in Blood** — no Electron, no webview, no JS runtime? This fork takes that further: a single-platform, minimal editor trimmed to the parts that matter for day-to-day file browsing, editing, and search.

---

## Contributing

**We're not accepting contributions.** This is a personal fork maintained for our own Linux x86_64 use; we're not looking for collaborators and won't review or merge external pull requests.

## License & Acknowledgements

Original Aorta code is dual-licensed under **[MIT](LICENSE-MIT)** OR **[Apache-2.0](LICENSE-APACHE)** at your option. Ported and third-party components (VS Code / Code - OSS, RSCode, Codicons, Seti UI, Oniguruma, `vscode-textmate`, grammars, themes, and vendored Blood `pkg/`/`std/`) remain under their upstream licenses.

Aorta is not affiliated with or endorsed by Microsoft.