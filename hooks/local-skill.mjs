import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';

export function isLocalSkill(name, { configRoot, projectRoot }) {
  return localConfigFolders(configRoot, projectRoot).some((folder) =>
    existsSync(join(folder, 'skills', name, 'SKILL.md')) || existsSync(join(folder, 'commands', `${name}.md`)));
}

// Claude Code reads project skills from the .claude folder of the working folder and each folder above it.
function localConfigFolders(configRoot, projectRoot) {
  const folders = [configRoot];
  let folder = projectRoot;
  while (folder) {
    folders.push(join(folder, '.claude'));
    const parent = dirname(folder);
    folder = parent === folder ? undefined : parent;
  }
  return folders;
}
