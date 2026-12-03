---
name: extend-skill
description: Write or change an extension, the instructions the extension hook adds to a skill whenever it loads. Use when asked to extend, add to or change a plugin skill, a built-in skill or a local skill without editing its own files, unless the skill runs forked, or to fix an existing extension.
---

# Extend a skill

An extension is a file in the user's extensions folder that the hook sends with a skill each time it loads, marked as a required part of it. Read [writing-standard.md](writing-standard.md), beside this file, before step 1. It holds the extensions folder, the layout per skill kind, the format and the writing rules.

## Steps

### 1. Name and read the skill

Take the target skill from the request, by the name it loads under: `<plugin>:<skill>`, `<path>:<skill>` or a bare name. With no skill named, ask which one through `AskUserQuestion` first.

Find its own files:

- **Plugin skill:** under the `installPath` that `plugins/installed_plugins.json` in the config folder records for `<plugin>@<marketplace>`. Note its `version`.
- **Local skill:** `skills/<skill>/SKILL.md` or `commands/<skill>.md` in the config folder, or in the `.claude` folder of the working folder or any folder above it.
- **Built-in skill:** no file. `code-review` runs forked, so skip to the forked check below without loading it. For any other, tell the user that loading a forked built-in runs it in full, then load it with the Skill tool and read what it prints.

Read its `SKILL.md`, every file it ships and links, and any extension it already has in the folder the standard's Layout section gives for its kind. The step is done when you can list the skill's headings.

A forked skill takes no extension, as the standard's Forked skills section says: a plugin or local skill whose frontmatter has `context: fork`, `code-review`, or a built-in whose load ran a subagent instead of printing instructions. Tell the user the skill runs forked and no extension reaches it, and end here.

### 2. Agree the brief

The brief lists each change the extension makes. For each one it says what the skill does after it, which situations it covers, whether it adds to the skill or replaces one of its lines, and the heading it goes under: an existing heading, or a new one placed next to the heading it follows.

Take what the request supplies. Ask for the rest through `AskUserQuestion`, one round at a time, each question naming the skill's headings and lines it touches and giving a recommended answer drawn from them. Keep asking until every change is pinned to a heading.

Restate the brief as one block and get the user's approval before writing.

### 3. Write the extension

Create the skill's folder from the standard's Layout section if it doesn't exist. Write `EXTENSION.md` there, or edit the one there, following every rule in the standard's "Writing an extension" section. A change that holds for every skill in a plugin goes in that plugin's `PLUGIN.md`.

A plugin extension starts with the `targets:` frontmatter, set to the plugin and the version step 1 noted. Supporting files sit beside `EXTENSION.md` and are linked by their full path.

### 4. Check the size

Count the characters of `PLUGIN.md`, where the plugin has one, and `EXTENSION.md` joined together, after the frontmatter is stripped and each text trimmed. Over 9,000, move the largest block, such as a template, into its own file and link it.

### 5. Verify

Run the plugin's hook script as it runs when the Skill tool loads the skill. The script sits two folders above this skill's base directory, in `hooks/inject-extensions.mjs`. Leave `CLAUDE_CONFIG_DIR` as the user has it, and pipe the event in on stdin:

    printf '%s' '{"hook_event_name":"PreToolUse","tool_input":{"skill":"<name>"},"cwd":"<working folder>"}' | node "${CLAUDE_SKILL_DIR}/../../hooks/inject-extensions.mjs"

Done when the output's `additionalContext` starts with the lead line `Required: these instructions are part of skill` naming the skill and holds the extension's text, with no version warning for a plugin extension.

Then go through the skill's steps with the extension against one sample request from the brief, and confirm each change reads as part of the skill at its heading.

## Report

Name the files written and the verification output's first line.
