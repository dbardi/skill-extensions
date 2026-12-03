# Extension writing standard

An extension is a file in the user's extensions folder that the plugin's hook adds to a skill each time the skill loads, whether it was typed as a slash command or started through the Skill tool. A subagent that loads the skill gets the same extension in its own context.

## Extensions folder

`$CLAUDE_CONFIG_DIR/extensions`, or `~/.claude/extensions` when `CLAUDE_CONFIG_DIR` is not set. Everything below is relative to it. In this document the config folder means the folder holding `extensions/`.

## Layout

```
extensions/
├── plugins/<plugin>/
│   ├── PLUGIN.md                    applies to every skill in the plugin
│   └── <skill>/
│       ├── EXTENSION.md             applies to this plugin skill
│       └── <any file EXTENSION.md points to>
├── skills/<skill>/EXTENSION.md      a local skill
├── scoped/<path>/<skill>/EXTENSION.md   a scoped skill, such as apps/web:deploy
└── builtin/<skill>/EXTENSION.md     a built-in skill
```

The folder depends on where the extended skill comes from:

- **Plugin skill.** It loads as `<plugin>:<skill>`, so `acme-skills:setup-acme` uses `plugins/acme-skills/setup-acme/`. Where the skill sits inside the plugin plays no part, so it can move between versions. When both files exist, `PLUGIN.md` comes first and `EXTENSION.md` last. Either can exist without the other.
- **Local skill.** A bare name uses `skills/<skill>/` when the config folder, or the `.claude` folder of the working folder or any folder above it, holds `skills/<skill>/SKILL.md` or `commands/<skill>.md`.
- **Scoped skill.** A name with a path before the colon, such as `apps/web:deploy`, uses `scoped/apps/web/deploy/`, so two scoped skills with the same name keep separate extensions.
- **Built-in skill.** A bare name that no local skill holds uses `builtin/<skill>/`.

A skill never reads another kind's folder, so a local skill named like a built-in or a plugin skill keeps its own extension.

## Forked skills

A forked skill, one with `context: fork` in its frontmatter, runs in a subagent of its own that starts from the skill's text and its arguments alone. The hook's text goes to the conversation that started the skill, not to that subagent, so no extension reaches a forked skill. Some built-in skills run this way, such as `code-review`.

## Format

A plugin extension starts with frontmatter naming the plugin version it was written for:

```markdown
---
targets: acme-skills 2.1.0
---
```

The hook strips frontmatter before sending the text. Local and built-in extensions need none.

## Writing an extension

The hook sends the extension straight after a lead line that marks it as a required part of the skill and says that where a line differs from the skill, the extension's line is followed. Write it the way the skill's author would have written the same feature into the skill:

1. **Read the skill first**, along with the files it ships, such as its templates.
2. **Use the skill's own headings**, exactly as they appear, such as `### 2. Present findings and ask` and `**Section A: Issue tracker.**`. Include only the headings the extension adds to.
3. **Match how the skill treats its existing options.** Use the same list format, wording and level of detail. A new tracker gets one bullet in the tracker list, worded like the bullets beside it, and the same kind of setup and done-check lines they get.
4. **State instructions, not reasons.** Leave out anything that talks about the skill from outside: "extends", "in addition to", "unlike", comparisons with the original, or why the change was made.
5. **Add work that happens while the skill is loaded.** An extension loads only when its skill does, and the skill's description decides when that is, which an extension cannot change. Work needed at other moments, such as marking a pull request ready when the skill loads only to write a body, goes in its own skill with its own description.
6. **Give a new option what its neighbors get.** A tracker added to a list of trackers gets the same kind of setup, templates and steps as the trackers already there, no more and no less.
7. **Change a line by restating it** under the same heading, as it should now read. That is the only place a conflict needs settling.
8. **Mirror the skill's supporting files.** A new template copies the shape of the skill's own templates, holds the detailed commands the way they do, and is linked by its full path, such as `<extensions folder>/plugins/<plugin>/<skill>/<file>` with the extensions folder written out.

A `PLUGIN.md` follows the same rules for instructions that hold across every skill in the plugin.

## Drift

When a plugin extension's `targets:` version differs from every installed version of that plugin in `plugins/installed_plugins.json` under the config folder, the hook adds a warning, and Claude checks that the headings the extension names still exist. Update `targets:` once the extension has been checked against the new version. Local and built-in extensions have no version to check.

## Size

The files for one skill together stay under 9,000 characters, since hook context is capped at 10,000. Past that, the hook sends their paths for Claude to read. Large material such as a template goes in its own file, referenced from `EXTENSION.md`.
