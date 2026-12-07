// Where everything stands on the islands. World units: one Kenney city tile = 1.
// Islands run along +x so the chain reads top-left to bottom-right on screen.
import type { DistrictId } from "@/data/world";

export type IslandId = Exclude<DistrictId, "home">;

export type Prop = {
  m: string; // model path under /world3d, without .glb
  x: number; // offset from the island centre
  z: number;
  h?: number; // target height in world units (scale is computed from the model)
  w?: number; // or target footprint width
  r?: number; // rotation in degrees around y
  sway?: boolean; // palms and trees lean in the wind
};

export type Island = {
  id: IslandId;
  x: number;
  z: number;
  w: number; // size along x
  d: number; // size along z
  grass: string;
  props: Prop[];
  home: [number, number]; // where the avatar stands when the island opens
  wander: [number, number][]; // free spots it strolls to
  sit?: { x: number; z: number; r: number }; // a chair to sit on
  view: { dist: number; yaw: number }; // camera when the island is open
};

const palms = (spots: [number, number, number?][]): Prop[] =>
  spots.map(([x, z, r = 0], i) => ({
    m: `nature/${["tree_palmTall", "tree_palmBend", "tree_palmDetailedShort", "tree_palmShort"][i % 4]}`,
    x,
    z,
    h: 3.2 + (i % 3) * 0.5,
    r: r + i * 47,
    sway: true,
  }));

export const ISLANDS: Island[] = [
  {
    id: "about",
    x: -29,
    z: -3,
    w: 10,
    d: 9,
    grass: "#7cc46a",
    props: [
      { m: "suburb/building-type-c", x: -1, z: -1.9, w: 5.2, r: 0 },
      { m: "suburb/fence-1x3", x: -3.6, z: 0.9, w: 2.6, r: 90 },
      { m: "suburb/fence-1x3", x: 1.4, z: 0.9, w: 2.6, r: 90 },
      { m: "suburb/path-stones-long", x: -1.1, z: 1.6, w: 1.2, r: 0 },
      { m: "suburb/planter", x: 1.9, z: -1.6, w: 0.9 },
      { m: "suburb/tree-large", x: 2.9, z: -2.4, h: 2.8 },
      { m: "nature/flower_redA", x: 0.4, z: 1.9, h: 0.6 },
      { m: "nature/flower_yellowA", x: -2.4, z: 2.1, h: 0.6 },
      { m: "nature/flower_purpleA", x: 0.9, z: 2.6, h: 0.6 },
      { m: "nature/plant_bushLarge", x: -3.7, z: -2.6, h: 0.9 },
      { m: "nature/rock_largeA", x: 4.2, z: 2.9, h: 0.7 },
      ...palms([
        [-4.2, 3.1],
        [3.9, 0.9],
        [-4.3, -0.3],
      ]),
    ],
    home: [-0.6, 2.4],
    wander: [
      [1.6, 2.6],
      [-2.4, 3.2],
      [2.6, 0.4],
      [-0.2, 3.4],
    ],
    view: { dist: 34, yaw: 0 },
  },
  {
    id: "skills",
    x: -14.5,
    z: 2.5,
    w: 9.5,
    d: 8.5,
    grass: "#86c96e",
    props: [
      { m: "suburb/building-type-k", x: -1.6, z: -2.1, w: 3.8, r: 0 },
      { m: "city/detail-parasol-a", x: 1.8, z: 0.6, h: 2.2 },
      { m: "furniture/desk", x: 1.3, z: 0.6, w: 1.25, r: 0 },
      { m: "furniture/computerScreen", x: 1.75, z: 0.45, h: 0.42, r: 0 },
      { m: "furniture/laptop", x: 2.15, z: 0.7, h: 0.12, r: -20 },
      { m: "furniture/chairDesk", x: 1.85, z: 1.35, h: 0.9, r: 180 },
      { m: "furniture/bookcaseClosed", x: 3.3, z: -1.2, h: 1.6, r: -90 },
      { m: "furniture/lampRoundFloor", x: 0.3, z: 0.4, h: 1.4 },
      { m: "nature/log_stack", x: -3.4, z: 1.8, h: 0.6, r: 30 },
      { m: "nature/plant_bush", x: 0.1, z: 2.8, h: 0.6 },
      ...palms([
        [3.6, 2.9],
        [-3.7, -2.9],
        [-3.9, 2.9],
      ]),
    ],
    home: [0.4, 2.2],
    wander: [
      [-1.3, 2.4],
      [2.9, 2.2],
      [-0.6, 0.6],
    ],
    sit: { x: 1.85, z: 1.3, r: 180 },
    view: { dist: 32, yaw: 0 },
  },
  {
    id: "work",
    x: 0.5,
    z: -2.5,
    w: 12,
    d: 11,
    grass: "#8fcf7a",
    props: [
      { m: "city/building-skyscraper-a", x: -2.2, z: -2.2, w: 2.2 },
      { m: "city/building-skyscraper-b", x: 0.6, z: -2.6, w: 2.2 },
      { m: "city/building-skyscraper-e", x: 3.2, z: -1.9, w: 2 },
      { m: "city/building-skyscraper-c", x: -2.4, z: 0.6, w: 2 },
      { m: "city/building-c", x: 1.2, z: 0.4, w: 2.2, r: 180 },
      { m: "roads/light-square", x: -5.2, z: 3.9, h: 1.4, r: 45 },
      { m: "roads/light-square", x: 5.6, z: 3.8, h: 1.4, r: -45 },
      { m: "nature/tree_default", x: 4.1, z: 1.4, h: 1.6 },
      { m: "nature/tree_oak", x: -0.8, z: 1.4, h: 1.4 },
      ...palms([
        [-5.2, -4.4],
        [5.1, -4.3],
      ]),
    ],
    home: [-0.6, 4],
    wander: [
      [3, 4.4],
      [-3.4, 4.3],
      [0.8, 4.5],
    ],
    view: { dist: 38, yaw: 0 },
  },
  {
    id: "journey",
    x: 15.5,
    z: 3,
    w: 10.5,
    d: 9,
    grass: "#7fc76d",
    props: [
      { m: "city/building-h", x: 0, z: -2.2, w: 4.6, r: 0 },
      { m: "nature/sign", x: -3.2, z: 1.2, h: 1, r: 20 },
      { m: "nature/sign", x: -1.1, z: 2.3, h: 1, r: 10 },
      { m: "nature/sign", x: 1.1, z: 2.3, h: 1, r: -10 },
      { m: "nature/sign", x: 3.2, z: 1.2, h: 1, r: -20 },
      { m: "furniture/books", x: 3.6, z: -0.4, h: 0.35, r: 30 },
      { m: "nature/tree_fat", x: -3.9, z: -2.6, h: 2 },
      { m: "nature/statue_obelisk", x: 4.1, z: -2.8, h: 1.6 },
      ...palms([
        [-4.4, 3.2],
        [4.4, 3.1],
      ]),
    ],
    home: [0, 3.2],
    wander: [
      [-3.2, 2.2],
      [-1.1, 3.3],
      [1.1, 3.3],
      [3.2, 2.2],
    ],
    view: { dist: 34, yaw: 0 },
  },
  {
    id: "contact",
    x: 29,
    z: -1.5,
    w: 8.5,
    d: 7.5,
    grass: "#86cc72",
    props: [
      { m: "nature/tent_detailedOpen", x: -1.6, z: -1.4, h: 1.5, r: 20 },
      { m: "nature/campfire_logs", x: -0.2, z: 0.4, h: 0.4 },
      { m: "nature/log_stack", x: -1.3, z: 1.2, h: 0.4, r: 80 },
      { m: "nature/rock_tallA", x: 3.3, z: 1.6, h: 1.1 },
      { m: "nature/rock_smallA", x: 2.6, z: 2.4, h: 0.4 },
      ...palms([
        [-3.3, 2.4],
        [-3.1, -2.6],
        [2.9, -0.2],
      ]),
    ],
    home: [0.8, 1.6],
    wander: [
      [1.6, 2.4],
      [-0.9, 2.4],
      [1.2, -0.8],
    ],
    view: { dist: 30, yaw: 0 },
  },
];

export const byId = Object.fromEntries(ISLANDS.map((i) => [i.id, i])) as Record<IslandId, Island>;
export const ORDER: IslandId[] = ISLANDS.map((i) => i.id);
