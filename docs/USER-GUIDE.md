# Aorta user guide

Aorta is a native desktop code editor written in Blood. It uses the same workbench ideas, default keybindings, command names, themes and settings files as Visual Studio Code, without a JavaScript runtime, Electron or webview.

This guide covers day-to-day use of the desktop app. **This fork is Linux x86_64 only** — macOS and Windows support have been removed, so the Windows/macOS details below are historical. Current manual verification status is tracked in [`AORTA-CHECKS.md`](../AORTA-CHECKS.md).

- [Install and launch](#install-and-launch)
- [First launch and workspace trust](#first-launch-and-workspace-trust)
- [The window at a glance](#the-window-at-a-glance)
- [Opening files and folders](#opening-files-and-folders)
- [Editing](#editing)
- [Finding and replacing](#finding-and-replacing)
- [Command Palette, Quick Open and keyboard shortcuts](#command-palette-quick-open-and-keyboard-shortcuts)
- [Settings, themes and VS Code import](#settings-themes-and-vs-code-import)
- [Source control and diffs](#source-control-and-diffs)
- [Terminal, builds and problems](#terminal-builds-and-problems)
- [Debugging and language servers](#debugging-and-language-servers)
- [Sessions, recovery and history](#sessions-recovery-and-history)
- [Local extensions](#local-extensions)
- [Command line](#command-line)
- [Where Aorta keeps its data](#where-aorta-keeps-its-data)
- [Portable Windows use](#portable-windows-use)
- [Shortcut reference](#shortcut-reference)
- [Troubleshooting and limits](#troubleshooting-and-limits)
- [Getting help and contributing](#getting-help-and-contributing)

---

## Install and launch

**Windows 10+ x64 users can [download Aorta 0.1.2](https://github.com/aarushvan/Aorta/releases/tag/v0.1.2) and run it without building.** Use the per-user installer (recommended) or the portable ZIP, or install with Scoop; the [README install section](../README.md#install) also lists the one-line PowerShell installer. The Windows preview is unsigned, so SmartScreen may warn: click **More info → Run anyway** if Windows protects your PC.

**Apple silicon Mac users can [download the Aorta 0.1.2 DMG](https://github.com/aarushvan/Aorta/releases/download/v0.1.2/Aorta-0.1.2-macos-arm64-unsigned.dmg) or install with Homebrew** (`brew install --cask aarushvan/tap/aorta`). The 0.1.2 DMG is an **unsigned preview** (ad-hoc signed, not notarized), so Gatekeeper warns on first launch; see [macOS 15+](#macos-15-apple-silicon-arm64) below. Building from the [source ZIP](../README.md#install) remains a fallback.

Use the matching version and `SHA256SUMS.txt` from the same release for every download.

### Windows 10+ (x64)

**[Download the Windows installer](https://github.com/aarushvan/Aorta/releases/download/v0.1.2/Aorta-Setup-0.1.2-x64.exe)**

- Runs as a standard user; it never requests administrator elevation.
- Installs `Aorta.exe` under `%LOCALAPPDATA%\Programs\Aorta` and adds an **Aorta** Start Menu entry.
- The desktop shortcut and the **Open with Aorta** context-menu verbs are optional tasks and off by default. Default file associations are not changed.
- Uninstalling from **Installed Apps** removes the installed files, shortcuts and any context-menu keys it created. Projects and user data under `%LOCALAPPDATA%\Aorta` are kept.

**Portable ZIP (`Aorta-<version>-windows-x64.zip`)**

- Extract the archive to any writable folder and run **`Aorta.cmd`** from the extracted `Aorta\` folder.
- `Aorta.cmd` points Aorta's data folder at `data\` beside the executable, so no install, registry, PATH or shortcut changes are made.
- See [Portable Windows use](#portable-windows-use) for the one caveat about launching `Aorta.exe` directly.

**Scoop**

```powershell
scoop bucket add aorta https://github.com/aarushvan/scoop-bucket
scoop install aorta/aorta
```

**Verify the download.** Compare `Get-FileHash .\Aorta-Setup-<version>-x64.exe -Algorithm SHA256` (or the portable ZIP) with the matching entry in `SHA256SUMS.txt` from the same release. SmartScreen may warn when you run an unsigned Windows build; click **More info → Run anyway** if Windows protects your PC.

### macOS 15+ (Apple silicon, arm64)

The 0.1.2 Mac download is an **unsigned preview**: ad-hoc signed, not notarized, and named `Aorta-0.1.2-macos-arm64-unsigned.dmg`. Only Apple-silicon Macs running macOS 15.0 or newer are supported; there is no Intel or Universal build.

**Install from the DMG**

1. Download `Aorta-<version>-macos-arm64-unsigned.dmg` and open it.
2. Drag **Aorta.app** onto the **Applications** symlink in the disk-image window, then eject the image.
3. Launch Aorta from Applications. Gatekeeper warns on first launch, and on macOS 15 Sequoia and later Control-click → **Open** no longer reliably bypasses it: try opening Aorta, then go to **System Settings → Privacy & Security** and click **Open Anyway**, or run `xattr -dr com.apple.quarantine /Applications/Aorta.app` in Terminal.
4. Open Aorta from Applications or the Dock.

**Homebrew**

```bash
brew tap aarushvan/tap
brew install --cask aarushvan/tap/aorta
```

If Homebrew requires explicit trust, review the [cask](https://github.com/aarushvan/homebrew-tap/blob/main/Casks/aorta.rb), run `brew trust --cask aarushvan/tap/aorta` after tapping, then retry the install. The cask installs the same unsigned preview; if Gatekeeper blocks first launch, allow it under **System Settings → Privacy & Security → Open Anyway**. The [one-line installer](../README.md#install) (`curl -fsSL https://aarush.tech/Aorta/install.sh | bash`) verifies the DMG’s SHA-256 and preserves quarantine. Run `bash install.sh --uninstall` from the source tree to remove the app and managed CLI link while keeping settings.

**Verify the download.** Run `shasum -a 256 Aorta-0.1.2-macos-arm64-unsigned.dmg` and compare with the matching entry in `SHA256SUMS.txt` from the same release (0.1.2: `50c1777385a3110d2fdd49e69bfb2e82761ff33e6c2daa2b1b7d92b6aba69036`).

**Signed builds are still pending.** Developer ID signing and notarization are not available yet; a future signed release will use `Aorta-<version>-macos-arm64.dmg` without the `-unsigned` suffix. Until then you can also build locally from the source ZIP with `bash mac/setup.sh` as described in the [README install and build instructions](../README.md#install).

---

## First launch and workspace trust

On a window with no folder open, Aorta shows a **Welcome** tab with starting actions, recent folders and walkthrough content. You can reopen it at any time with the **Welcome** command in the Command Palette.

When you open a folder, a `.code-workspace` file or another workspace, Aorta uses **Workspace Trust** (the same idea as VS Code's Restricted Mode):

- A new folder starts untrusted. Features that execute project-controlled code — Git, the debugger, language servers and similar integrations — ask for your decision first and show an explanatory prompt.
- Workspace settings from `.vscode/settings.json` are not applied while the workspace is untrusted.
- Your answers are stored in `trust.json` in Aorta's data folder, so a trusted folder stays trusted.
- While a folder is restricted, a **Restricted Mode** banner sits below the title bar and a trust item appears in the status bar; either opens the **Workspace Trust** page as an editor tab, where you can review and manage trusted folders. Trusting a workspace is always an explicit action; nothing in an opened project runs just because you opened it.

To stay in Restricted Mode, decline or close the prompt. You can still browse, search, edit and save files.

---

## The window at a glance

![Aorta on Windows showing a folder and a Blood file](screenshots/aorta-editor.png)

- **Menu bar** — File, Edit, Selection, View, Go, Run, Terminal and Help menus, plus back/forward navigation and a command/search field in the title area.
- **Activity bar** (far left) — switches the side bar between **Explorer**, **Search**, **Source Control**, **Run and Debug** and **Extensions**. The gear at the bottom opens settings and related actions.
- **Side bar** — Explorer (Open Editors, folder tree, Outline, Timeline), Search, Source Control, Run and Debug and Extensions views.
- **Editor area** — tabs with dirty indicators and split editor groups, breadcrumbs under the tabs, line numbers, folding, current-line highlight, selection matches, bracket pair colorisation, minimap, sticky scroll and a scrollbar with diagnostics markers.
- **Panel** (bottom, resizable) — Problems, Output, Debug Console and Terminal views. Drag the top edge to resize; double-click it to reset the height.
- **Status bar** — cursor position (click to jump to a line), indentation, encoding, line endings, language mode (click to jump to a symbol), Git branch and sync state, problem counts (click to toggle Problems), and the notifications bell. Workspace-trust state and the current Git branch are also shown here when applicable.

Themes are taken from Visual Studio Code's colour registry and token rules, so the window, editor tokens, terminal ANSI colours, menus and panels change together when you pick a theme.

---

## Opening files and folders

- **Open File** (`Ctrl+O`), **Open Folder** (`Ctrl+K Ctrl+O`) and **New File** (`Ctrl+N`) are in the File menu and Command Palette.
- You can also pass files and folders as command-line arguments, including several paths at once. See [Command line](#command-line).
- **Go to File** (`Ctrl+P`) opens the Quick Open picker, backed by a background file index that respects `.gitignore` and search excludes.
- Explorer supports creating files and folders, renaming, duplicating, moving items and sending them to the Recycle Bin, with background jobs for large folders. **Explorer: Toggle File Nesting** groups related files using VS Code-style nesting patterns, and **Toggle Git-Ignored Files** shows or hides ignored entries.
- **Workspaces: Load .code-workspace** loads a VS Code multi-root workspace file (folder list and aliases).
- External changes to open files and folders are detected while you work: clean buffers reload, and a dirty buffer is never silently overwritten when the file changed on disk.

---

## Editing

Aorta follows VS Code's editing model and implements the common editing commands under their VS Code names.

- **Carets and selections** — multi-cursor editing, add cursor above/below, add selection to next/previous find match, move selections between matches, insert cursors at the end of each selected line, column (box) selection with virtual spaces, rectangular paste, and Cursor Undo/Redo for stepping back through cursor changes.
- **Smart selection** — syntax-aware **Expand Selection** and **Shrink Selection** (bracket, word/subword, indentation and block providers, including across multiple cursors).
- **Line and text operations** — move lines up/down, copy lines up/down, insert line before/after, delete lines, expand line selection, join lines, split at selections, sort lines ascending/descending (natural order), delete duplicate lines, trim trailing whitespace, insert final newline, transpose letters, move selected text left/right.
- **Words and case** — subword movement and deletion across camelCase and snake_case, convert to camel / snake / kebab / pascal / title case, transform to uppercase/lowercase, remove unusual line terminators.
- **Brackets and markup** — auto-closing pairs, surrounding a selection with quotes or brackets, and linked editing for renaming matching HTML/XML/JSX-style tags together.
- **Comments** — toggle line comment (`Ctrl+/`) and toggle block comment (`Shift+Alt+A`).
- **Paste and indentation** — paste re-indents to match surrounding indentation, distributes text across multiple selections and preserves line endings. Indentation is detected automatically; commands convert between spaces and tabs, re-indent lines, and apply `.editorconfig` properties.
- **Unicode** — highlighting of non-basic-ASCII, ambiguous and invisible characters follows the VS Code `editor.unicodeHighlight.*` settings, with commands to disable each category.
- **Autosave** — **File: Toggle Auto Save** enables scheduled autosave.
- **Formatting** — **Format Document** (`Shift+Alt+F`), **Format Selection** and **Format Modified Lines** are available from the Command Palette.
- **Markdown** — **Markdown: Toggle Preview** (`Ctrl+Shift+V`) opens the native preview for the active Markdown file.
- **Media and colour previews** — Aorta renders inline previews for supported image files (with zoom and fit-to-window) and colour swatch pickers for colour literals in source files.

Find and replace inside the editor is covered below. VS Code editing behaviour is catalogued in [`VSCODE-EDITING-CASES.md`](../VSCODE-EDITING-CASES.md).

---

## Finding and replacing

### In the file

- **Find** (`Ctrl+F`) and **Replace** (`Ctrl+H`) open the in-editor find bar.
- Toggle case sensitivity, whole-word matching and regular expressions; search uses a bounded regex engine.
- **Find history** remembers recent queries and flags and restores your draft when you reopen the bar.
- `F3` and `Shift+F3` jump to the next/previous match of the find query, even after the find bar is closed. **Go to Line** (`Ctrl+G`) jumps to a line.

### Across the workspace

- **Search: Find in Files** (`Ctrl+Shift+F`) and **Search: Replace in Files** (`Ctrl+Shift+H`) open the Search side bar.
- Toggle `Aa`, whole-word, `.*` regular expressions and preserve-case replacement. The replace row is visible by default and can be collapsed from the chevron in the search box.
- `...` (Toggle Search Details) adds **files to include** and **files to exclude** globs. Workspace ignores come from `.gitignore` and default excludes such as `node_modules` and VCS folders.
- Results group by file (or as a tree), with counts, inline replace/dismiss actions on hover, and an **N results in M files — Open in editor** summary.
- Replacement shows deleted/inserted previews before it is applied. Replace one, Replace All in File and Replace All work per hit or per file; open dirty buffers are updated in memory as one undo step and clean files are written safely. Replace All is refused when the result set is only a subset of all matches.
- Typing in the search box starts a debounced background search and cancels the previous one; `Enter` submits immediately.

---

## Command Palette, Quick Open and keyboard shortcuts

| Action | Shortcut (Windows labels) |
| --- | --- |
| Command Palette | `Ctrl+Shift+P` |
| Go to File (Quick Open) | `Ctrl+P` |
| Go to Symbol in Editor | `Ctrl+Shift+O` |
| Go to Line | `Ctrl+G` |
| Keyboard Shortcuts editor | `Ctrl+K Ctrl+S` |
| Open Settings (UI) | `Ctrl+,` |
| Color Theme picker | `Ctrl+K Ctrl+T` |

- The **Command Palette** lists only commands Aorta actually implements, grouped by category (File, Edit, View, Explorer, Search, Git, Go, Preferences, Terminal, Problems, Compare, Merge, History, Session, LSP, and more). Type to filter; `Esc` closes.
- **Quick Open** (`Ctrl+P`) searches workspace files; typing fuzzy text narrows the list.
- **Keyboard Shortcuts** (`Ctrl+K Ctrl+S`, also in the gear menu) opens the VS Code-style shortcut editor. It shows default bindings and user overrides for commands Aorta supports, and you can search, record a new keybinding or remove one. User overrides are written to your VS Code `keybindings.json`; edits saved in Aorta take effect live.
- **VS Code keybindings.json** — at startup Aorta reads the standard VS Code user file for your platform (`%APPDATA%\Code\User\keybindings.json` on Windows, `~/Library/Application Support/Code/User/keybindings.json` on macOS, `~/.config/Code/User/keybindings.json` on Linux). Chords, exact modifier matching and common `when` clauses are supported. **Preferences: Import VS Code Keybindings** reloads it on demand and reports imported/skipped entries.

Not every VS Code command exists in Aorta. Commands with no implementation are not shown in the Command Palette, and a user keybinding that targets an unsupported command will not run it.

---

## Settings, themes and VS Code import

### Settings

- **Preferences: Open Settings (UI)** (`Ctrl+,`) opens the Settings page with settings grouped by category. Changes are written as comments-preserving edits to JSON: unknown keys and comments in your files are kept.
- Settings scopes:
  - **User** — `<data folder>/User/settings.json` (for example `%LOCALAPPDATA%\Aorta\User\settings.json` on Windows).
  - **Workspace** — `<open folder>\.vscode\settings.json`; available only when a folder is open and trusted.
- The Settings page can also open the raw `settings.json` in an editor tab.
- Examples of settings Aorta understands include editor tab size, insert spaces, word wrap and column, font size and family, line numbers, whitespace rendering, trim-auto-whitespace, trailing whitespace, final newline, end-of-line, and the `editor.unicodeHighlight.*` family.

### Themes

- **Preferences: Color Theme** (`Ctrl+K Ctrl+T`) opens the theme picker with live preview; moving through themes previews them and cancelling restores the previous one.
- Aorta's default theme is **Dark 2026**. It embeds the Visual Studio Code 1.151 default themes (Dark 2026, Light 2026 and their variants) and the built-in theme extensions (Dark Modern, Monokai, Solarized, Abyss, Kimbie, Quiet Light, Red, Tomorrow Night Blue and others) through VS Code's colour registry, plus Aorta Blood and a set of popular palettes (One Dark Pro, Dracula, Nord, Tokyo Night, Catppuccin Mocha, GitHub Dark/Light, Gruvbox Dark, Ayu Mirage, Night Owl, Material Palenight, Rose Pine and more). Imported themes are added to the picker. Applying a theme saves the choice to your User settings.
- **Preferences: Import VS Code Theme** opens a file picker; choose a `.json`/`.jsonc` VS Code colour theme file. Imports follow `include` chains and read `colors` and `tokenColors` with VS Code scope-selector rules. Unsupported `.tmTheme` references and bad colours are reported as warnings instead of failing the import. The imported theme is applied immediately and kept in your User `themes` folder so it is available after a restart.

### Importing VS Code settings

- **Preferences: Import VS Code Settings** reads a VS Code `settings.json` (`JSONC`: comments, trailing commas and a UTF-8 BOM are accepted).
- Supported flat keys are mapped to Aorta preferences; for example `editor.tabSize`, `editor.insertSpaces`, `editor.wordWrap`, `editor.wordWrapColumn`, `editor.fontSize`, `editor.fontFamily`, `editor.lineNumbers`, `editor.renderWhitespace`, `editor.trimAutoWhitespace`, `files.trimTrailingWhitespace`, `files.insertFinalNewline`, `files.eol` and `editor.unicodeHighlight.*`.
- Keys Aorta does not share with VS Code are counted and ignored, and the import message reports how many were unknown. A known key with a wrong type or out-of-range value is reported with its line and column, and that key keeps its previous/default value.

VS Code itself is never modified by imports. Imports are data-only and never execute anything from an extension.

---

## Source control and diffs

Aorta's Source Control view works on top of **your installed Git** (found on `PATH` or in standard Windows/Homebrew locations). Open a folder inside a Git work tree and trust the workspace; there is no bundled Git.

- The Source Control side bar (`Ctrl+Shift+G`) shows the current branch, sync state, grouped changes (merge conflicts, staged, changed, untracked), commit message box and Commit action.
- Stage or unstage whole files with literal pathspecs, or unfold a file to view its diff and stage/unstage a single hunk. Discard is confirmed and refuses to act on stale state.
- Create and switch branches from the branch control.
- Gutter marks in open files show added/changed lines against the committed blob; **Git: Toggle Line Blame** shows inline blame annotations.
- **Git: Show Source Control**, **Git: Refresh**, **Git: Stage All Changes**, **Git: Unstage All Changes**, **Git: Commit** and **Git: Clone** are in the Command Palette.
- **Compare** commands work without Git: **Compare: Select for Compare** then **Compare: Compare with Selected** opens a side-by-side diff; **Compare: Diff Active File With Saved** compares the buffer to disk. Diff views support next/previous change, swapping sides, ignoring leading/trailing whitespace, collapsing unchanged regions and opening the active side in the editor.
- **Merge** commands (**Accept Current Change**, **Accept Incoming Change**, **Accept Both Changes**) resolve Git conflict markers.

In a folder that is not a Git repository, Aorta shows a small notification saying so; that is expected.

---

## Terminal, builds and problems

### Integrated terminal

- Toggle the panel terminal with ``Ctrl+` `` or the **Toggle Terminal** command; add tabs, split terminals and switch shell profiles from the terminal panel toolbar.
- Profiles come from shells installed on your machine: on Windows, PowerShell (newest `pwsh` first, then Windows PowerShell), Command Prompt, Git Bash, Cygwin, MSYS2, Cmder and WSL distributions; on Unix, entries from `/etc/shells` plus your login shell.
- Terminals run real console processes and render with the same theme and font metrics as the rest of the workbench. Resize the panel by dragging its edge.
- **Find in terminal** searches scrollback and the visible screen, including soft-wrapped lines.
- `Ctrl+click` a link in terminal output to open `http(s)` URLs in your browser or to jump to a `file:line:column` target in the editor.

### Build output and problems

- **Blood: Check Current Package** (Command Palette) checks the opened folder for trust, then runs `blood check .` (using `blood` from `PATH`) as a background job. Its output is appended to the Output panel.
- Compiler and tool diagnostics in that output are parsed for MSVC, GCC/Clang/MinGW and rustc-style formats and shown as clickable entries in the Problems model and as markers in the editor. Diagnostics published by a running language server join the same Problems list.
- **View: Toggle Problems** (`Ctrl+Shift+M`) shows the Problems panel; **Problems: Next Problem** (`F8`) and **Problems: Previous Problem** (`Shift+F8`) navigate diagnostics.
- The status bar shows error and warning counts (click them to toggle Problems), and the scrollbar marks diagnostic positions.

---

## Debugging and language servers

Both are **clients with UI**; Aorta does not bundle a debug adapter or a language server.

### Run and Debug

- The **Run and Debug** side bar shows launch configurations found in `.vscode/launch.json`, with sections for **VARIABLES**, **WATCH**, **CALL STACK** and **BREAKPOINTS**, plus a floating debug toolbar and a **Debug Console**.
- Launch configurations are read from `.vscode/launch.json` in the opened folder. Only `"request": "launch"` configurations are run; `"attach"` configurations are not supported yet. A configuration needs a non-empty `program`; validation errors are reported before anything starts.
- Breakpoints can be toggled per line, enabled/disabled, given conditions, and they follow edits.
- Watch expressions can be added, edited and removed; the debug console accepts expressions and history.
- Starting a debug session requires a **trusted workspace** and an explicit run action (`F5` or the Run and Debug control). The adapter program defaults to `lldb-dap.exe`; set the `AORTA_LLDB_DAP` environment variable to point at a different adapter executable (an empty value falls back to `lldb-dap.exe`).

### Language servers (LSP)

- **LSP: Start Server** asks you to trust the workspace, then starts a stdio language server with `--stdio`; **LSP: Stop Server** stops it. No language server is bundled. Set the executable in your User `settings.json` (`<data folder>/User/settings.json`), for example `"aorta.lsp.command": "C:/Tools/clangd.exe"` (an absolute path or a program name on `PATH`). When the setting is absent Aorta looks for `aorta-lsp` on `PATH`. Workspace settings never choose the server executable, and if no executable is found a status message explains how to set `aorta.lsp.command`.
- While a server is running, diagnostics it publishes appear in Problems and as editor markers. **Peek Definition** (`Alt+F12`), **Find All References** (`Shift+F12`) and **Rename Symbol Preview** (`F2`) use the server when it offers definitions, references or rename; rename edits are shown for review before you apply them.
- When no server is running, Peek Definition / Find All References and rename report that no language server is running instead of guessing. The status text shows `LSP: off` until you start one.
- Other requests supported by the `aorta.lsp` client library (hover, completion, symbols, formatting) are not yet wired into the desktop UI. Without a server, Aorta provides its own Blood-oriented completion, word/symbol indexing, snippets, Emmet, signature help and outline.

---

## Sessions, recovery and history

- **Session restore** reopens the previous window's folder, tabs and layout on the next start. Recently closed tabs can be reopened with **View: Reopen Closed Editor** (`Ctrl+Shift+T`).
- **Crash recovery** keeps recovery snapshots for dirty buffers and offers them on the next start; a snapshot written by a newer revision is not consumed by an older save. See **Session: Save Snapshot** and **Session: Restore Last Session** commands, and the store's recovery flow if a previous session ended unexpectedly.
- **Local history** — **History: Save Snapshot** records the current file content in a per-file timeline under `<history folder>\timelines\...`; **History: Restore Latest Snapshot** restores it safely: if the file changed since, the existing bytes are saved as a backup snapshot before the restore.
- External changes are watched continuously (see [Opening files and folders](#opening-files-and-folders)).
- The store writes atomically (temporary sibling, flush, rename) and guards shared files with `store.lock`. Unreadable shared files are moved aside rather than deleted.

---

## Local extensions

Aorta has **no JavaScript extension host**. Extension support is deliberately data-only:

- The Extensions side bar scans `<data folder>\extensions` for installed extensions, reads each `package.json`, and shows name, publisher, version, description, contributions and README.
- Supported contributions are data-only: colour themes, icon themes, grammars, snippets and language definitions. Such extensions are labelled **Works in Aorta**.
- Extensions with a `main`/`browser` entry, activation events or code-backed contributions (commands, views, configuration, …) are labelled not supported: they need code to run, which Aorta does not execute.
- Installing a `.vsix` unpacks only safe `extension/` entries with size and traversal limits, validates the manifest and installs the folder. Nothing from the archive is executed, and Aorta never contacts a Marketplace.
- Extensions can be enabled/disabled (persisted in `.extview-disabled` inside the extensions folder) or uninstalled from the details page.

---

## Command line

Both the dev build (`.blood\aorta-app.exe`) and the release build (`Aorta.exe`) accept the same launch arguments:

```text
Aorta.exe [options] [paths...]
```

| Argument | Effect |
| --- | --- |
| `path` / `folder` | Open files or folders. Several operands are allowed; order is preserved. |
| `--goto <path>[:line[:column]]` | Open a file and jump to a 1-based line and column. `--goto=<target>` is also accepted. |
| `--diff <left> <right>` | Open a side-by-side diff of two files. |
| `-n`, `--new-window` | Request a new window. |
| `--` | Treat every following argument as a path, even if it starts with `-`. |

Options may appear before, between or after operands; a single `-` is treated as a path. Unknown options, empty arguments and malformed `--goto`/`--diff` values are reported as argument problems and skipped or repaired without dropping valid paths.

The **portable** build relies on `Aorta.cmd` passing the right data folder, so launch it via `Aorta.cmd --goto ...` or from a shortcut whose target is `Aorta.cmd`.

---

## Where Aorta keeps its data

Aorta keeps everything outside your project files in one **data folder**:

| Platform | Default data folder |
| --- | --- |
| Windows | `%LOCALAPPDATA%\Aorta` |
| macOS | `~/Library/Application Support/Aorta` |

Overrides and related locations:

- **`AORTA_DATA_DIR`** — if set to a non-empty path, it becomes the data folder. The portable `Aorta.cmd` sets this to `data\` beside the executable.
- **`AORTA_HISTORY_DIR`** — overrides the local-history store location (default: `history` inside the data folder).
- **`AORTA_LLDB_DAP`** — debug adapter executable (default `lldb-dap.exe`).
- `User\settings.json` — User settings edited by the Settings UI.
- `extensions\` — installed data-only local extensions.
- `snippets\` — user snippet state.
- `trust.json` — workspace trust decisions.
- `settings.json` (in the data folder) — trust/security settings such as `security.workspace.trust.*`, read live while the app runs.
- Recovery snapshots, session state, recent lists, find/search history, debug watches/breakpoints and local history live in the same folder or its subfolders.

Your VS Code `keybindings.json` is the exception: Aorta reads and writes the one in VS Code's own user folder, so the two editors share it. Workspace settings live in the project under `.vscode\settings.json`.

Deleting the data folder resets Aorta to defaults (it does not touch your projects). Back it up if you want to keep your settings and history.

---

## Portable Windows use

1. Extract `Aorta-<version>-windows-x64.zip` to a writable location (for example a USB drive or `D:\Tools\Aorta`).
2. Run **`Aorta.cmd`**. It sets `AORTA_DATA_DIR` to `data\` in that folder and starts `Aorta.exe`.
3. Settings, recovery snapshots, history and extensions are stored in `Aorta\data\`.

**Caveat:** launching `Aorta.exe` directly auto-detects the `portable` marker (or an existing `data\` folder) beside the executable for session state, recovery, settings, and history, but Workspace Trust (`trust.json`) currently checks only `AORTA_DATA_DIR`. Keep using `Aorta.cmd` (or set `AORTA_DATA_DIR` explicitly) for complete portable isolation.

---

## Shortcut reference

The table lists Windows labels shown in Aorta's Command Palette and shortcut editor. To customise any binding, open **Keyboard Shortcuts** (`Ctrl+K Ctrl+S`) and record a new key, or edit your VS Code `keybindings.json`.

### Files and windows

| Command | Shortcut |
| --- | --- |
| New File | `Ctrl+N` |
| Open File | `Ctrl+O` |
| Open Folder | `Ctrl+K Ctrl+O` |
| Save | `Ctrl+S` |
| Save As | `Ctrl+Shift+S` |
| Save All | `Ctrl+K S` |
| Close Tab | `Ctrl+W` |
| Reopen Closed Editor | `Ctrl+Shift+T` |
| View: Toggle Full Screen | `F11` |
| View: Zoom In / Out / Reset | `Ctrl+=` / `Ctrl+-` / `Ctrl+NumPad0` |

### Editing

| Command | Shortcut |
| --- | --- |
| Undo / Redo | `Ctrl+Z` / `Ctrl+Y` |
| Toggle Line Comment | `Ctrl+/` |
| Toggle Block Comment | `Shift+Alt+A` |
| Move Line Up / Down | `Alt+Up` / `Alt+Down` |
| Trim Trailing Whitespace | `Ctrl+K Ctrl+X` |
| Trigger Suggest | `Ctrl+Space` |
| Trigger Parameter Hints | `Ctrl+Shift+Space` |
| Format Document | `Shift+Alt+F` |
| Fold / Unfold | `Ctrl+Shift+[` / `Ctrl+Shift+]` |
| Go to Bracket | `Ctrl+Shift+\` |
| Markdown: Toggle Preview | `Ctrl+Shift+V` |

### Navigation, search and view

| Command | Shortcut |
| --- | --- |
| Go to File | `Ctrl+P` |
| Go to Symbol in Editor | `Ctrl+Shift+O` |
| Go to Line | `Ctrl+G` |
| Find / Replace | `Ctrl+F` / `Ctrl+H` |
| Search: Find in Files | `Ctrl+Shift+F` |
| Search: Replace in Files | `Ctrl+Shift+H` |
| Toggle Sidebar | `Ctrl+B` |
| Toggle Word Wrap | `Alt+Z` |
| Toggle Terminal | ``Ctrl+` `` |
| Toggle Problems | `Ctrl+Shift+M` |
| Next / Previous Problem | `F8` / `Shift+F8` |
| Git: Show Source Control | `Ctrl+Shift+G` |
| Peek Definition / Find All References | `Alt+F12` / `Shift+F12` |
| Rename Symbol Preview | `F2` |
| Start Debugging | `F5` |

Other editor and view toggles (minimap, sticky scroll, indentation guides, bracket pair colorisation, selection highlight, render whitespace, split editor right/down, pin tab, zoom in/out) are available by name in the Command Palette.

---

## Troubleshooting and limits

- **“This folder is not a Git repository.”** — expected when the opened folder is not inside a Git work tree. Source Control features need Git installed and a trusted workspace.
- **SmartScreen or Gatekeeper warns about the download** — Windows release builds are unsigned unless Authenticode signing is configured; click **More info → Run anyway** if Windows protects your PC. The 0.1.2 Mac DMG is an unsigned preview (ad-hoc signed, not notarized, labeled `-unsigned`), so Gatekeeper warns on first launch: allow it under **System Settings → Privacy & Security → Open Anyway** or run `xattr -dr com.apple.quarantine /Applications/Aorta.app`. Future signed Mac releases will use Developer ID signing and notarization. Verify `SHA256SUMS.txt`; only run artifacts from this repository's Releases page.
- **A VS Code extension asks for code to run** — Aorta has no JavaScript extension host. Only data-only extensions (themes, grammars, snippets, languages, icon themes) work; code extensions are marked not supported.
- **No language server or debug adapter is bundled** — LSP features stay off until you start a server with **LSP: Start Server** after setting `"aorta.lsp.command"` in your User `settings.json` (or putting `aorta-lsp` on `PATH`); debugging needs `lldb-dap.exe` or `AORTA_LLDB_DAP` plus a `"launch"` config in `.vscode/launch.json`.
- **A VS Code setting or keybinding had no effect** — the importer reports unsupported keys, and only commands Aorta implements can be bound. Check the import message and the Keyboard Shortcuts editor.
- **macOS and Windows support have been removed in this fork** — see [`AORTA-CHECKS.md`](../AORTA-CHECKS.md) for the manual checks that remain.
- **Build or test failures mentioning Blood or the linker** — verify the pinned toolchain (`Blood 0.0.23`).
- **Save conflicts** — safe saves avoid overwriting files that changed on disk, but a concurrent external write during the final rename interval can still be lost and replacement can change file ACLs or alternate streams; see [`core/disk.blood`](../core/disk.blood).

---

## Getting help and contributing

- **Bug or feature request** — use the [bug report](https://github.com/aarushvan/Aorta/issues/new?template=bug_report.yml) or [feature request](https://github.com/aarushvan/Aorta/issues/new?template=feature_request.yml) form on GitHub. Include your OS, Aorta version or commit, how you installed it and clear reproduction steps.
- **Build, test and porting rules** — see [`CONTRIBUTING.md`](../CONTRIBUTING.md) and [`mods/README.md`](../mods/README.md).
- **Parity details** — see [`port-ledger.json`](port-ledger.json) and recount with `node docs/port-ledger.mjs`; the [README](../README.md) explains the project status, architecture and benchmark location.
