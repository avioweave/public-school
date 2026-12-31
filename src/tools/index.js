// Interactive tools: on-screen instruments the learner drags or turns.
// A course asks for one by name in a prompt's answer:
//   answer: { type: 'interactive', tool: 'dial', options: {...} }
// To add a tool, write src/tools/<name>/index.js (see dial/) and add one line here.
import dial from './dial/index.js';
import typing from './typing/index.js';

export const TOOLS = { dial, typing };

export function toolByName(name) {
  return TOOLS[name] || null;
}
