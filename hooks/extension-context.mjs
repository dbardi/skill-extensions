import { driftWarningsFor } from './drift-warnings.mjs';
import { readExtensions } from './extension-file.mjs';
import { extensionSourceFor } from './extension-source.mjs';

// Claude Code caps additionalContext at 10,000 characters; this limit leaves room for the lead line and warnings.
const INLINE_LIMIT = 9_000;

export function extensionContextFor(skillName, roots) {
  const source = extensionSourceFor(skillName, roots);
  const extensions = readExtensions(source.files);
  if (extensions.length === 0) {
    return '';
  }
  return [
    leadLine(skillName),
    ...driftWarningsFor(extensions, source.plugin, roots.configRoot),
    body(extensions),
  ].join('\n\n');
}

function leadLine(skillName) {
  return `Required: these instructions are part of skill \`${skillName}\`. Read them before acting, and follow them `
    + 'together with the skill, section by section. Where a line here differs from the skill, follow this one.';
}

function body(extensions) {
  const inline = extensions.map((extension) => extension.content).join('\n\n');
  if (inline.length <= INLINE_LIMIT) {
    return inline;
  }
  const paths = extensions.map((extension) => `- ${extension.path}`).join('\n');
  return `Read these files for the rest of this skill's instructions:\n${paths}`;
}
