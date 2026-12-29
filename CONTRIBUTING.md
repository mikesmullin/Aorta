# Contributing to Aorta

Thank you for contributing to Aorta.

## Licensing (Inbound = Outbound)

Original contributions to Aorta are dual-licensed under **MIT OR Apache-2.0** ([`LICENSE-MIT`](LICENSE-MIT) and [`LICENSE-APACHE`](LICENSE-APACHE)).

Unless you explicitly state otherwise, any contribution intentionally submitted for inclusion in this repository shall be dual-licensed as **MIT OR Apache-2.0**, without any additional terms or conditions.

Ported code from Visual Studio Code (Code - OSS) remains under its upstream MIT License, and other third-party code/assets remain under their original licenses as recorded in [`CODE-OSS-NOTICES.md`](CODE-OSS-NOTICES.md) and [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md). Do not remove upstream source headers or license notices from ported files.

## Development & Headless Testing

- Use the pinned Blood `0.0.23` toolchain (set `BLOOD_TOOLCHAIN=0.0.23` if your local checkout differs).
- Do not edit vendored `pkg/` or `std/` sources except as part of a reviewed compiler upgrade (currently Blood `v0.0.23`, commit `f3fc22cb`).
- Keep changes focused on Blood where applicable (no JS, Electron, or webview runtime).
- Compile and run headless tests with `blood` directly:

```bash
# Check and test the desktop app
blood check app
blood test app --engine native

# Check and test a single module
blood check mods/<mod>
blood test mods/<mod> --engine native
```

- For module-level conventions and layout expectations, see [`mods/README.md`](mods/README.md).

## Keeping the Port Ledger & Notices Accurate

- When you port code or tests from upstream Visual Studio Code, RSCode, or another third-party project:
  1. Keep an attribution header at the top of each ported/translated file naming its upstream source.
  2. Update [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md) (and [`CODE-OSS-NOTICES.md`](CODE-OSS-NOTICES.md) if applicable) with accurate credit and license details.
  3. Update [`docs/port-ledger.json`](docs/port-ledger.json) and validate totals with:

     ```bash
     node docs/port-ledger.mjs --check --check-md
     node docs/check-links.mjs
     ```

- Only mark rows as `ported` when the corresponding upstream tests have been ported to Blood and pass in this repository. Never fabricate metrics, test results, or attributions.

## Docs, site and release copy

- Keep [`README.md`](README.md), [`SECURITY.md`](SECURITY.md), [`docs/USER-GUIDE.md`](docs/USER-GUIDE.md), [`docs/RELEASING.md`](docs/RELEASING.md) and [`site/index.html`](site/index.html) consistent with the port ledger.
- Do not invent download links, checksums, signing claims, or unreleased platform assets. Keep pending-release wording accurate until the matching GitHub release and package manifests are live.
- Before opening a PR that touches docs or the site, run:

  ```bash
  node docs/check-links.mjs
  node docs/port-ledger.mjs --check --check-md
  ```
