// The UV torch and the salt scrawl. Salt bloom on the wall is invisible in ordinary light, and the
// torch turns it into the last two digits of the cipher. Without the torch the wall is just salt.

/** The kinds of tool that count as a UV torch. */
export const UV_TORCH_KINDS = ['uv-torch'];

/** True when the inventory holds a UV torch. */
export function holdsUvTorch(inventory) {
  return inventory.some((tool) => UV_TORCH_KINDS.includes(tool.kind));
}

/** Read the wall with the torch, if one is in hand. */
export function readScrawlWithTorch(inventory, scrawlAnswer) {
  if (!holdsUvTorch(inventory)) {
    return { ok: false, digits: [], message: 'The wall is only salt in this light. A UV torch would say more.' };
  }
  return {
    ok: true,
    digits: [...scrawlAnswer],
    message: `The torch finds green writing: ${scrawlAnswer.join(' and ')}.`,
  };
}

/** The two lines of glowing salt, for the close up panel. */
export function scrawlGlowLines(digits) {
  return [`the salt writes ${digits[0]}`, `then ${digits[1]}`, 'last two of the cipher'];
}

/** How strongly the scrawl glows, from 0 to 1, so the panel can pulse. */
export function scrawlGlowStrength(revealed, clockSeconds) {
  if (!revealed) return 0;
  return 0.72 + 0.28 * Math.sin(clockSeconds * 2.4);
}

/** A caption for the wall panel, whether the writing is showing or not. */
export function uvRevealCaption(revealed) {
  return revealed ? 'UV TORCH ON · SALT SCRAWL READ' : 'UV TORCH OFF · SALT SCRAWL HIDDEN';
}
