import { existsSync, readFileSync } from 'node:fs';

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/;
const TARGETS = /^targets:\s*(\S+)\s+(\S+)/m;

export function readExtensions(paths) {
  return paths.filter((path) => existsSync(path)).map(readExtension);
}

function readExtension(path) {
  const text = readFileSync(path, 'utf8');
  const frontmatter = text.match(FRONTMATTER);
  const targets = frontmatter?.[1].match(TARGETS);
  return {
    path,
    target: targets && { plugin: targets[1], version: targets[2] },
    content: text.slice(frontmatter?.[0].length ?? 0).trim(),
  };
}
