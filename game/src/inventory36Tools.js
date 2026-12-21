// The thirty six tools, three for each chamber: a UV torch that reads the salt scrawl, a brass chain
// hook that lets the winch take the strain, and one flavour tool whose use is a real shortcut. Each
// tool sits on one of the three shelves, and the shelf height decides which tide notch drowns it.

import { CHAMBERS } from './chambers12TideboundVault.js';

/** The three shelves, with the room height of each shelf lip and the notch that floods it. */
export const TOOL_SHELVES = {
  high: { shelfY: 380, drownedAtNotch: 19, label: 'high shelf' },
  middle: { shelfY: 440, drownedAtNotch: 16, label: 'middle shelf' },
  low: { shelfY: 580, drownedAtNotch: 8, label: 'low shelf' },
};

/** The three tool shapes every chamber stocks, in the order the shelves read. */
export const TOOL_BLUEPRINTS = [
  {
    kind: 'uv-torch',
    shelf: 'high',
    title: 'UV Torch',
    use: 'read-scrawl',
    description: 'A violet lamp in a brass sleeve. It turns salt bloom into writing.',
  },
  {
    kind: 'chain-hook',
    shelf: 'middle',
    title: 'Chain Hook',
    use: 'hook-winch',
    description: 'A short brass hook on a leather loop, made to catch the winch chain.',
  },
  {
    kind: 'flavour',
    shelf: 'low',
    title: 'Brass Magnet',
    use: 'recover-clue',
    description: 'A horseshoe magnet on a cord. It fishes a drowned clue card out of the water.',
  },
];

/** The flavour tools rotate, so two chambers never stock the same shortcuts. */
const FLAVOUR_VARIANTS = [
  {
    kind: 'magnet',
    title: 'Brass Magnet',
    use: 'recover-clue',
    description: 'A horseshoe magnet on a cord. It fishes a drowned clue card out of the water.',
  },
  {
    kind: 'oil-can',
    title: 'Oil Can',
    use: 'ease-surge',
    description: 'A dented oil can. One wrong attempt will not surge the tide so hard.',
  },
  {
    kind: 'spyglass',
    title: 'Spyglass',
    use: 'read-tell',
    description: 'A short spyglass. Held to the tell surface it shows the order the locks want.',
  },
  {
    kind: 'rag',
    title: 'Rag',
    use: 'clean-paint',
    description: 'A tarred rag. It lifts grime off a painting and shows what the painter hid.',
  },
];

/** Build the thirty six tools. */
function buildTools() {
  const tools = [];
  for (const chamber of CHAMBERS) {
    const variant = FLAVOUR_VARIANTS[(chamber.ordinal - 1) % FLAVOUR_VARIANTS.length];
    const shapes = [TOOL_BLUEPRINTS[0], TOOL_BLUEPRINTS[1], { ...TOOL_BLUEPRINTS[2], ...variant }];
    for (const shape of shapes) {
      const shelf = TOOL_SHELVES[shape.shelf];
      tools.push({
        id: `${chamber.id}-${shape.kind === 'uv-torch' ? 'uv' : shape.kind === 'chain-hook' ? 'hook' : 'flavour'}`,
        index: tools.length,
        name: `${chamber.name.replace(/^The /, '').replace(/'s$/, '')} ${shape.title}`,
        shortName: shape.title,
        chamberId: chamber.id,
        chamberOrdinal: chamber.ordinal,
        kind: shape.kind,
        use: shape.use,
        shelf: shape.shelf,
        shelfY: shelf.shelfY,
        drownedAtNotch: shelf.drownedAtNotch,
        description: shape.description,
      });
    }
  }
  return tools;
}

/** All thirty six tools, chamber by chamber. */
export const TOOLS = buildTools();

/** How many tools the vault stocks. */
export const TOOL_COUNT = TOOLS.length;

/** The three tools of one chamber. */
export function toolsForChamber(chamberId) {
  return TOOLS.filter((tool) => tool.chamberId === chamberId);
}

/** The tool with a given id, or null. */
export function toolById(id) {
  return TOOLS.find((tool) => tool.id === id) ?? null;
}

/** The tool of a kind in a chamber, or null. */
export function toolOfKind(chamberId, kind) {
  return TOOLS.find((tool) => tool.chamberId === chamberId && tool.kind === kind) ?? null;
}

/** True when the shelf has not gone under at this notch, so the tool can still be lifted. */
export function isToolReachable(tool, notch) {
  return notch < tool.drownedAtNotch;
}

/** A line for the inventory bar slot, such as "UV Torch · read-scrawl". */
export function toolBarLabel(tool) {
  return `${tool.name} · ${tool.use.replace('-', ' ')}`;
}
