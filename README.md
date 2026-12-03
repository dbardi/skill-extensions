# <img src=".claude-plugin/icon.png" alt="" width="48" align="absmiddle"> Skill extensions

A Claude Code plugin that adds your own instructions to a skill each time it loads, without editing the skill.

Skills from plugins are replaced when the plugin updates, and built-in skills have no file to edit. An **extension** is a Markdown file in your own extensions folder. When the skill loads, whether you typed it as a slash command or Claude started it through the Skill tool, the plugin's hook sends the extension along with it. Claude follows the extension together with the skill, and where a line in the extension differs from the skill, it follows the extension.

## Who it's for

Anyone who uses skills from a plugin or Claude Code's own skills and wants them to follow their team's tracker, branch names, review rules or templates.

| | Without extensions | With extensions |
| --- | --- | --- |
| Changing a plugin skill | Edit its files in the plugin cache, lost on the next update | Write an extension in your extensions folder, kept across updates |
| Changing a built-in skill | Not possible, it has no file | Write an extension for it, unless it runs [forked](#forked-skills) |
| After the plugin updates | Reapply every edit by hand | A drift warning flags an extension whose `targets:` names a version that isn't installed |

## How it works

Each time a skill loads, the hook looks for extension files in your extensions folder, described under [Where extensions go](#where-extensions-go), and sends what it finds along with the skill. The paths in the chart are inside that folder.

```mermaid
flowchart TD
    A["You type /skill"] -->|UserPromptExpansion| C["Hook reads the skill name"]
    B["Claude calls the Skill tool"] -->|PreToolUse| C
    C --> D{"Which kind of skill?"}
    D -->|"#lt;plugin#gt;:#lt;skill#gt;"| E["plugins/#lt;plugin#gt;/PLUGIN.md<br>plugins/#lt;plugin#gt;/#lt;skill#gt;/EXTENSION.md"]
    D -->|"#lt;path/with/slashes#gt;:#lt;skill#gt;"| F["scoped/#lt;path#gt;/#lt;skill#gt;/EXTENSION.md"]
    D -->|"bare name, local skill"| G["skills/#lt;skill#gt;/EXTENSION.md"]
    D -->|"bare name, anything else"| H["builtin/#lt;skill#gt;/EXTENSION.md"]
    E --> I{"Any extension files?"}
    F --> I
    G --> I
    H --> I
    I -->|No| J["Skill loads unchanged"]
    I -->|Yes| K["Lead line, then a drift warning for a plugin skill<br>when targets: names a version that isn't installed"]
    K --> L{"Text over 9,000 characters?"}
    L -->|No| M["Extension text sent inline"]
    L -->|Yes| N["File paths sent for Claude to read"]
    M --> O["Claude follows the skill and the extension"]
    N --> O
```

## Requirements

Node on your `PATH`. The hook is a Node script run with `node`.

## Install

Add the marketplace from GitHub, then install the plugin from it:

```
claude plugin marketplace add dbardi/skill-extensions
claude plugin install skill-extensions@dbardi
```

A clone hosted elsewhere works too: pass its full git URL to `claude plugin marketplace add` instead.

## Where extensions go

Your extensions folder is `$CLAUDE_CONFIG_DIR/extensions`, or `~/.claude/extensions` when `CLAUDE_CONFIG_DIR` is not set. Everything below is relative to it.

The folder depends on where the skill comes from:

| Skill kind | Loads as | Extension file |
| --- | --- | --- |
| Plugin skill | `<plugin>:<skill>` | `plugins/<plugin>/<skill>/EXTENSION.md`, and `plugins/<plugin>/PLUGIN.md` for every skill in the plugin |
| Local skill | `<skill>` | `skills/<skill>/EXTENSION.md` |
| Scoped skill | `<path>:<skill>`, such as `apps/web:deploy` | `scoped/apps/web/deploy/EXTENSION.md` |
| Built-in skill | `<skill>` | `builtin/<skill>/EXTENSION.md` |

- A bare name is a local skill when the config folder, or the `.claude` folder of the working folder or any folder above it, holds `skills/<skill>/SKILL.md` or `commands/<skill>.md`. Otherwise it is a built-in skill.
- A plugin skill with both files gets `PLUGIN.md` first, then `EXTENSION.md`. Either can exist alone.
- A skill never reads another kind's folder, so a local skill named like a built-in or plugin skill keeps its own extension.

[`skills/extend-skill/writing-standard.md`](skills/extend-skill/writing-standard.md) holds the full layout and the rules for writing an extension.

## Forked skills

No extension reaches a forked skill, one with `context: fork` that runs in a subagent of its own, such as the built-in `code-review`. The standard's [Forked skills](skills/extend-skill/writing-standard.md#forked-skills) section says why.

## Version check

A plugin extension can start with frontmatter naming the plugin version it was written for:

```markdown
---
targets: acme-skills 2.1.0
---
```

The frontmatter is not sent to Claude. When the version differs from every installed version of that plugin recorded in `plugins/installed_plugins.json` under the config folder, the hook adds a warning listing the installed versions and asking Claude to check that the sections the extension names still exist. That is drift. The warning appears once per out-of-date version, so two files naming the same version give one warning.

No warning appears when the extension has no `targets:` line, names a different plugin, or the plugin has no install record. Local, scoped and built-in extensions have no version to check, so they need no frontmatter. Once you have checked an extension against the new version, update its `targets:` line.

## Size limit

Claude Code caps hook context at 10,000 characters. Extension text up to 9,000 characters is sent inline. The count covers the files for one skill joined together, after frontmatter is stripped. Past that, the hook sends the paths of the files and Claude reads them. Keep large material, such as a template, in its own file that `EXTENSION.md` points to.

## Example

To add a rule to the skill `setup-acme` of a plugin named `acme-skills`, version 2.1.0, create `plugins/acme-skills/setup-acme/EXTENSION.md` in your extensions folder:

```markdown
---
targets: acme-skills 2.1.0
---

### 2. Choose the tracker

- **Plain files.** Keep issues as Markdown files in `docs/issues/`, one file per issue.
```

The next time `acme-skills:setup-acme` loads, Claude receives this ahead of the extension text:

> Required: these instructions are part of skill `acme-skills:setup-acme`. Read them before acting, and follow them together with the skill, section by section. Where a line here differs from the skill, follow this one.

If `acme-skills` is installed at version 2.2.0, a drift warning follows the lead line and the text comes after it.

## Writing extensions with Claude

The plugin's `extend-skill` skill writes an extension for you. Ask Claude to extend a skill, name the skill, and it reads the skill, agrees the changes with you, writes the file in the right folder, checks the size and runs the hook to confirm the extension loads.

## License

[MIT](LICENSE)
