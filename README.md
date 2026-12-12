# Clear Matrix

A local disclosure inspector for one published SAT matrix construction.

[Open the inspector](https://harsh23kashyap.github.io/clear-matrix/) · [Findings](FINDINGS.md) · [Frozen protocol](PROTOCOL.md)

The inspector shows how known auxiliary-column positions can expose the masking matrix in Section III-B of Duan and Al-Shaer's *Outsourcing SAT-based Verification Computations in Network Security*. An exact certificate reconstructs the original encoded equations from the transmitted matrix and right-hand side. The demonstrated layout assumption is explicit; unsupported inputs are never labelled private.

The finite study contains 1,168 transmissions over 292 formulas. Independent elimination agrees on all cases. The checker covers 24,320 original assignments and 130,560 full extended assignments on the small-instance subset; larger cases have a factorized existential check. Original results, controls and the unchanged mutation are retained. This is a model analysis, not a test against an actual service or a new cryptographic result.

## Run and verify

Python 3.11 or later and Node 22 or later; no Python packages are needed.

```sh
python3 check_study.py
node check_browser.mjs
python3 check_release.py
python3 -m http.server 4434 --bind 127.0.0.1 --directory website
```

Protocol, cohort generator, runner, independent checker and inputs were frozen at `31ec9b5` before the first run. The first outcome commit is `929102c`. `freeze.json` preserves those scientific files. `study.py` refuses to overwrite the saved first output; use a separate copy if reproducing execution, retaining the original first file. `prepare_inputs.py` deterministically generates the full formula cohort. `build_site.py` projects the saved outcomes to a deterministic gzip file; the browser checks its SHA-256 before parsing it.

The browser uses separate BigInt rational elimination and checks all 1,168 cases and 148 mutations against the saved numerical records in `check_browser.mjs`. It accepts local JSON matrices, highlights the anchors, provides an authored policy-planning example, keeps notes on the device when saved, and exports evidence with user notes separate from measured records. The full demonstration includes original equations for comparison; the pure checker receives only the transmitted matrix and right-hand side.

## Boundaries

This covers a known column layout, not secret column permutations, the combined F2 variable transformation, real-world confidentiality or the original paper's runtime tables. The conventional reference ties the candidate. A reconstruction certificate does not establish a secure random generator or replace a cryptosystem. User-entered values are not uploaded. No email, cloud solve, network probe, paid API or model inference is used.

Own code and authored fixtures are MIT licensed. Paper PDFs and downloaded author pages are excluded from the public repository. Fonts retain their SIL OFL notices. See [third-party sources](THIRD_PARTY.md).
