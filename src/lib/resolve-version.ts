import fs from 'fs';
import Module from 'module';
import type { InstallOptions, InstallResult } from 'node-version-install';
import { sync as installSync } from 'node-version-install';
import path from 'path';
import semver from 'semver';

import { homedir } from '../compat.ts';

// `node -e`, `node -p` and stdin scripts define require and __filename as globals, so a typeof check alone
// sends the ESM build down the CJS branch there; only the CJS build has module-scoped bindings that differ from the globals.
const _require = typeof require !== 'undefined' && require !== global.require ? require : Module.createRequire(import.meta.url);

type NodeSemversModule = { loadSync: () => { resolve: (version: string) => string | string[] | null } };
let nodeSemvers: NodeSemversModule | null = null;

const DEFAULT_STORAGE_PATH = path.join(homedir(), '.nvu');

export type ResolvedVersion = { execPath: string; installPath: string };
export type ResolveOptions = { storagePath?: string; cachePath?: string };

function findInstalledVersion(version: string, storagePath: string): InstallResult | null {
  const installedDir = path.join(storagePath, 'installed');

  let dirs: string[];
  try {
    dirs = fs.readdirSync(installedDir);
  } catch {
    return null;
  }

  const installed = dirs.filter((d) => d[0] === 'v' && semver.valid(d));
  if (installed.length === 0) return null;

  const match = semver.maxSatisfying(installed, version);
  if (!match) return null;

  const installPath = path.join(installedDir, match);
  const isWindows = process.platform === 'win32';
  const execPath = isWindows ? path.join(installPath, 'node.exe') : path.join(installPath, 'bin', 'node');

  if (!fs.existsSync(execPath)) return null;

  return { version: match, installPath, execPath, platform: process.platform };
}

function resolveAndInstall(version: string, installOptions: InstallOptions): InstallResult {
  if (!nodeSemvers) nodeSemvers = _require('node-semvers') as NodeSemversModule;
  const semvers = nodeSemvers?.loadSync();
  const resolved = semvers.resolve(version);

  if (!resolved) {
    throw new Error(`node-version-call: version "${version}" failed to resolve`);
  }

  const targetVersion = Array.isArray(resolved) ? resolved[0] : resolved;
  if (!targetVersion) {
    throw new Error(`node-version-call: version "${version}" resolved to zero versions`);
  }

  const results = installSync(targetVersion, installOptions);
  if (!results || results.length === 0) {
    throw new Error(`node-version-call: failed to install version "${targetVersion}"`);
  }

  return results[0];
}

export default function resolveVersion(version: string, options?: ResolveOptions): ResolvedVersion {
  const storagePath = options?.storagePath || DEFAULT_STORAGE_PATH;

  const found = findInstalledVersion(version, storagePath);
  if (found) return { execPath: found.execPath, installPath: found.installPath };

  const installOptions: InstallOptions = { storagePath };
  if (options?.cachePath) installOptions.cachePath = options.cachePath;
  const installed = resolveAndInstall(version, installOptions);
  return { execPath: installed.execPath, installPath: installed.installPath };
}
