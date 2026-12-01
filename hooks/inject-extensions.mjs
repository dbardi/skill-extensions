import { readFileSync } from 'node:fs';
import { configFolder } from './config-folder.mjs';
import { extensionContextFor } from './extension-context.mjs';
import { skillNameFrom } from './skill-name.mjs';

const event = JSON.parse(readFileSync(0, 'utf8'));
const skillName = skillNameFrom(event);
const context = skillName
  ? extensionContextFor(skillName, { configRoot: configFolder(process.env), projectRoot: event.cwd })
  : '';
if (context) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: { hookEventName: event.hook_event_name, additionalContext: context },
  }));
}
