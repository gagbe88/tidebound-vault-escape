// The UV torch and the salt scrawl. Salt bloom on the wall is invisible in ordinary light, and the
// torch turns it into the last two digits of the cipher. Without the torch the wall is just salt.

export const UV_TORCH_KINDS = ['uv-torch'];

export function holdsUvTorch(inventory) {
  return inventory.some((tool) => UV_TORCH_KINDS.includes(tool.kind));
}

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

export function scrawlGlowLines(digits) {
  return [`the salt writes ${digits[0]}`, `then ${digits[1]}`, 'last two of the cipher'];
}

export function scrawlGlowStrength(revealed, clockSeconds) {
  if (!revealed) return 0;
  return 0.72 + 0.28 * Math.sin(clockSeconds * 2.4);
}

export function uvRevealCaption(revealed) {
  return revealed ? 'UV TORCH ON · SALT SCRAWL READ' : 'UV TORCH OFF · SALT SCRAWL HIDDEN';
}
