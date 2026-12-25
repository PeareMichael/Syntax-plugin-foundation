# Hostile ZIP Binary Corpus — CI-Generated Test Inputs

Status: Generated transiently in CI and hash-compared; no binary archives are committed or uploaded.

The normative named case list is ../package.rejection-cases.json (42 cases). The generator creates one deterministic archive per indexed case from a minimal positive control and applies the defined mutation. Record generator/version, source fixture SHA-256, mutation parameters, archive SHA-256, expected rejection phase and diagnostic class in a corpus manifest.

Every test must assert no execution, no installed-package/data mutation, no permission grant and safe staging cleanup. Include positive controls and fuzz seeds. Do not use real signing keys or publish signed packages; publisher trust and signing approval remain separate gates.

See the Contract Validation Plan at ../../../docs/contracts/CONTRACT_VALIDATION_PLAN.md, section 3.


The reproducible generator is `tools/generate_hostile_zip_corpus.py`. GitHub Actions run [51658834316](https://github.com/PeareMichael/Syntax/actions/runs/51658834316) generated all 42 indexed ZIP vectors twice and hash-compared each pair. The positive control passed the standard-library ZIP CRC check. The archives were held only in the CI runner's temporary directory and were not uploaded or committed. The candidate Commons Compress structural probe rejected 26 cases before extraction and deferred 16 to the Python package-stage reference checks. This is test-harness evidence only; no production parser, extractor, signature verification or plugin runtime was executed.
