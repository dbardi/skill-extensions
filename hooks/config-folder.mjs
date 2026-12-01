import { homedir } from 'node:os';
import { join } from 'node:path';

export function configFolder(environment) {
  return environment.CLAUDE_CONFIG_DIR || join(homedir(), '.claude');
}
