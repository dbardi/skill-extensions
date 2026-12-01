import { join } from 'node:path';
import { isLocalSkill } from './local-skill.mjs';

// Plugin skills load as <plugin>:<skill> and scoped skills as <path>:<skill>.
// A bare name is a local skill when a skills or commands folder holds it, and a built-in when none does.
export function extensionSourceFor(skillName, roots) {
  const parts = skillName.split(':');
  const skill = parts.at(-1);
  if (parts.length > 2 || !isFolderName(skill)) {
    return { files: [] };
  }
  const extensionsRoot = join(roots.configRoot, 'extensions');
  if (parts.length === 1) {
    const kind = isLocalSkill(skill, roots) ? 'skills' : 'builtin';
    return { files: [join(extensionsRoot, kind, skill, 'EXTENSION.md')] };
  }
  return scopedSourceFor(parts[0], skill, extensionsRoot);
}

function scopedSourceFor(scope, skill, extensionsRoot) {
  if (isFolderName(scope)) {
    const pluginFolder = join(extensionsRoot, 'plugins', scope);
    return { plugin: scope, files: [join(pluginFolder, 'PLUGIN.md'), join(pluginFolder, skill, 'EXTENSION.md')] };
  }
  const scopeFolders = scope.split('/');
  const files = scopeFolders.every(isFolderName) ? [join(extensionsRoot, 'scoped', ...scopeFolders, skill, 'EXTENSION.md')] : [];
  return { files };
}

function isFolderName(text) {
  return text !== '' && text !== '.' && text !== '..' && !/[/\\]/.test(text);
}
