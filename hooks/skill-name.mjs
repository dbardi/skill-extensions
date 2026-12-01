export function skillNameFrom(event) {
  const name = event.hook_event_name === 'UserPromptExpansion' ? event.command_name : event.tool_input?.skill;
  return name || undefined;
}
