import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function driftWarningsFor(extensions, plugin, configRoot) {
  if (!plugin) {
    return [];
  }
  const installedVersions = installedVersionsOf(plugin, configRoot);
  if (installedVersions.length === 0) {
    return [];
  }
  const staleVersions = new Set(extensions
    .map((extension) => extension.target)
    .filter((target) => target?.plugin === plugin && !installedVersions.includes(target.version))
    .map((target) => target.version));
  return [...staleVersions].map((version) => driftWarning(plugin, version, installedVersions));
}

function driftWarning(plugin, targetVersion, installedVersions) {
  return `Warning: these instructions were written for ${plugin} ${targetVersion}, `
    + `but the installed version is ${installedVersions.join(', ')}. Check that the sections they name still `
    + 'exist before following them, and tell the user about any that no longer fit.';
}

// Install records are keyed <plugin>@<marketplace>, each holding one entry per installed scope.
// A missing, malformed or shapeless record counts as no install record.
function installedVersionsOf(plugin, configRoot) {
  const recordPath = join(configRoot, 'plugins', 'installed_plugins.json');
  if (!existsSync(recordPath)) {
    return [];
  }
  try {
    const record = JSON.parse(readFileSync(recordPath, 'utf8'));
    return Object.entries(record.plugins)
      .filter(([id]) => id.split('@')[0] === plugin)
      .flatMap(([, installs]) => installs.map((install) => install.version));
  } catch {
    return [];
  }
}
