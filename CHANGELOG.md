# Changelog

## [3.2.3] - 2026-12-28

### Fixed

- Depends on semver 5.7.3, which fixes a ReDoS in range parsing (GHSA-rfgr-cjwv-66j6).

## [3.2.0] - 2026-10-09

### Fixed

Preserve nested Error instances, messages, stacks and custom fields when
callback workers report combined failures across Node process boundaries.
