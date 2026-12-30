# Changelog

## [3.2.4] - 2026-12-29

### Fixed

- Importing the ES module build from node -e, node -p or a script piped to Node no longer resolves files and dependencies from the current directory (or crashes); it now behaves as it does from a script file.

## [3.2.3] - 2026-12-28

### Fixed

- Depends on semver 5.7.3, which fixes a ReDoS in range parsing (GHSA-rfgr-cjwv-66j6).

## [3.2.1] - 2026-11-16

### Added

- A `cachePath` option sets where downloaded Node release archives are cached.

## [3.2.0] - 2026-10-09

### Fixed

Preserve nested Error instances, messages, stacks and custom fields when
callback workers report combined failures across Node process boundaries.
