// The pointer and the keyboard. A click in the room becomes a game action, a click on the door opens
// the close up, a click on the bar opens the map or the journal, and the number keys punch the
// keypad while the arrow keys turn the dial.

import { roomHotspotRects } from './roomSceneRenderer.js';
import { hudButtonRects, inventorySlotRects } from './interfaceHudOverlay.js';
import { closeUpRects, dialNumberAtPoint } from './vaultDoorCloseUp.js';
import { isToolReachable } from './inventory36Tools.js';
import { holdsMagnet } from './floodedGrateDrain.js';

/** True when a point is inside a rectangle. */
export function pointInRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** The rectangle under a point, or null. */
export function rectAt(rects, x, y) {
  return rects.find((rect) => pointInRect(rect, x, y)) ?? null;
}

/** The first tool on a shelf the tide has not taken, or null. */
export function nextLiftableTool(state) {
  return state.escape.tools.find((tool) => !state.toolsTaken.includes(tool.id) && isToolReachable(tool, state.notch)) ?? null;
}

/** What a click in the room means, as an action or a screen change. */
export function actionForRoomPoint(state, x, y) {
  const hit = rectAt(roomHotspotRects(state), x, y);
  if (!hit) return null;
  if (hit.id === 'vault-keypad' || hit.id === 'vault-dial') return { kind: 'ui', screen: 'closeup' };
  if (hit.id === 'vault-winch') return { kind: 'hoist-pull' };
  if (hit.id === 'vault-hatch') return { kind: 'open-hatch' };
  if (hit.id === 'tool-shelf') {
    const tool = nextLiftableTool(state);
    return tool ? { kind: 'take-tool', toolId: tool.id } : { kind: 'inspect', targetId: 'tool-shelf' };
  }
  if (hit.id === 'grate') {
    const magnet = state.inventory.find((tool) => tool.kind === 'magnet');
    return magnet ? { kind: 'use-tool', toolId: magnet.id, targetId: 'grate' } : { kind: 'inspect', targetId: 'grate' };
  }
  return { kind: 'inspect', targetId: hit.id };
}

/** What a click on the bottom bar means: a button, a tool slot or nothing. */
export function actionForHudPoint(state, x, y) {
  const button = rectAt(hudButtonRects(), x, y);
  if (button) {
    if (button.id === 'map') return { kind: 'ui', screen: 'map' };
    if (button.id === 'journal') return { kind: 'ui', screen: 'journal' };
    if (button.id === 'hint') return { kind: 'hint' };
  }
  const slot = rectAt(inventorySlotRects(), x, y);
  if (slot) {
    const index = inventorySlotRects().indexOf(slot);
    const tool = state.inventory[index];
    if (!tool) return null;
    if (tool.use === 'read-scrawl') return { kind: 'use-tool', toolId: tool.id, targetId: 'wall-scrawl' };
    if (tool.use === 'recover-clue') return { kind: 'use-tool', toolId: tool.id, targetId: 'grate' };
    return { kind: 'use-tool', toolId: tool.id, targetId: 'vault-door' };
  }
  return null;
}

/** What a click in the close up means: a key, the dial ring or a footer button. */
export function actionForCloseUpPoint(state, x, y) {
  const number = dialNumberAtPoint(state, x, y);
  if (number !== null) return { kind: 'dial-turn', number };
  const hit = rectAt(closeUpRects(state), x, y);
  if (!hit) return null;
  if (hit.id === 'closeup-back') return { kind: 'ui', screen: 'room' };
  if (hit.id === 'closeup-submit-keypad') return { kind: 'keypad-submit' };
  if (hit.id === 'closeup-submit-dial') return { kind: 'dial-submit' };
  if (hit.id === 'closeup-hint') return { kind: 'hint' };
  if (hit.id === 'key-CLR') return { kind: 'keypad-clear' };
  if (hit.id === 'key-OK') return { kind: 'keypad-submit' };
  if (hit.id.startsWith('key-')) return { kind: 'keypad-digit', digit: Number(hit.id.slice(4)) };
  return null;
}

/** What a key press means in a given screen. */
export function actionForKey(state, screen, key) {
  if (key === 'Escape') return { kind: 'ui', screen: screen === 'room' ? 'room' : 'room' };
  if (key === 'm' || key === 'M') return { kind: 'ui', screen: screen === 'map' ? 'room' : 'map' };
  if (key === 'j' || key === 'J') return { kind: 'ui', screen: screen === 'journal' ? 'room' : 'journal' };
  if (key === 'h' || key === 'H') return { kind: 'hint' };
  if (screen === 'closeup') {
    if (key >= '0' && key <= '9') return { kind: 'keypad-digit', digit: Number(key) };
    if (key === 'Enter') return { kind: 'keypad-submit' };
    if (key === 'Backspace') return { kind: 'keypad-back' };
    if (key === 'ArrowUp' || key === 'ArrowRight') return { kind: 'dial-turn', number: nextDialNumber(state, 1) };
    if (key === 'ArrowDown' || key === 'ArrowLeft') return { kind: 'dial-turn', number: nextDialNumber(state, -1) };
  }
  if (key === 'k' || key === 'K') return { kind: 'ui', screen: 'closeup' };
  return null;
}

/** The next number the arrow keys would turn the dial to. */
export function nextDialNumber(state, step) {
  const current = state.dialState.numbers[state.dialState.numbers.length - 1] ?? 0;
  const next = ((current + step - 1 + 20) % 20) + 1;
  return next;
}

/** A hint of what the pointer is over, for the cursor and the hover ring. */
export function hoverIdForPoint(state, screen, x, y) {
  if (screen === 'room') {
    const hit = rectAt(roomHotspotRects(state), x, y);
    if (hit) return hit.id;
    const button = rectAt(hudButtonRects(), x, y);
    if (button) return `button-${button.id}`;
    return null;
  }
  if (screen === 'closeup') {
    const hit = rectAt(closeUpRects(state), x, y);
    if (hit) return `closeup-${hit.id.replace('closeup-', '')}`;
    if (dialNumberAtPoint(state, x, y) !== null) return 'closeup-dial-ring';
    return null;
  }
  return null;
}

/** True when the point is on the inventory bar, so a room click cannot fall through it. */
export function isOnInventoryBar(y) {
  return y >= 700;
}

/** True when a click would pick up a tool the magnet can use, for the cursor hint. */
export function shelfHasMagnetWork(state) {
  return holdsMagnet(state.inventory);
}
