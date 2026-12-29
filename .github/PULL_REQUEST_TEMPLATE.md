## Summary

<!-- What does this change do, and why? Link the issue it fixes, if any. -->

## Scope

<!-- Which folders/modules does this PR touch? Note anything intentionally left out. -->

## Verification

<!-- Paste the exact commands you ran and their results, for example: -->

```text
blood check mods/<mod>
blood test mods/<mod> --engine native
```

## Checklist

- [ ] Original code is contributed under **MIT OR Apache-2.0** (inbound = outbound), and no upstream license or attribution headers were removed.
- [ ] Changes are limited to the relevant folders; vendored `pkg/` and `std/` sources were not edited.
- [ ] If upstream Visual Studio Code / RSCode code or tests were ported, [THIRD-PARTY-NOTICES.md](https://github.com/aarushvan/Aorta/blob/main/THIRD-PARTY-NOTICES.md) and [CODE-OSS-NOTICES.md](https://github.com/aarushvan/Aorta/blob/main/CODE-OSS-NOTICES.md) were updated.
- [ ] If upstream coverage changed, [docs/port-ledger.json](https://github.com/aarushvan/Aorta/blob/main/docs/port-ledger.json) was updated and recounted with `node docs/port-ledger.mjs`.
- [ ] Documentation (`README.md`, `docs/USER-GUIDE.md`, module READMEs) was updated where behaviour changed.
- [ ] No fabricated metrics, benchmark numbers or test results were added.
