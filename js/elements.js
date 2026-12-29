/**
 * Phase 3: Basic Element Database
 * Contains core elements with accurate chemical properties.
 */
export const ELEMENTS = [
  {
    number: 1,
    symbol: "H",
    name: "Hydrogen",
    atomicMass: 1.008,
    state: "Gas",
    valence: 1,
    category: "nonmetal",
    color: "#38bdf8",
  },
  {
    number: 6,
    symbol: "C",
    name: "Carbon",
    atomicMass: 12.011,
    state: "Solid",
    valence: 4,
    category: "nonmetal",
    color: "#a78bfa",
  },
  {
    number: 7,
    symbol: "N",
    name: "Nitrogen",
    atomicMass: 14.007,
    state: "Gas",
    valence: 3,
    category: "nonmetal",
    color: "#60a5fa",
  },
  {
    number: 8,
    symbol: "O",
    name: "Oxygen",
    atomicMass: 15.999,
    state: "Gas",
    valence: 2,
    category: "nonmetal",
    color: "#f87171",
  },
  {
    number: 11,
    symbol: "Na",
    name: "Sodium",
    atomicMass: 22.99,
    state: "Solid",
    valence: 1,
    category: "alkali metal",
    color: "#fbbf24",
  },
];

export function getElementBySymbol(symbol) {
  return ELEMENTS.find((el) => el.symbol === symbol) || null;
}
