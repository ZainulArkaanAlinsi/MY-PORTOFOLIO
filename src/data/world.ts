// Layout of the miniature world: where each district sits on the 3D island
// (components/world/island3d/scene.ts). x/y are percentages of the stage; in dev,
// window.__islandAnchors prints them after the scene changes. Change a position here and the hotspot, camera focus and
// mobile anchor all follow.

export type DistrictId = "home" | "about" | "skills" | "work" | "journey" | "contact";

export type Hotspot = {
  id: Exclude<DistrictId, "home">;
  x: number;
  y: number;
  // Camera zoom when this district is focused.
  zoom: number;
};

export const WORLD_ASPECT = 1600 / 900;

export const hotspots: readonly Hotspot[] = [
  { id: "about", x: 31.8, y: 68, zoom: 1.5 },
  { id: "skills", x: 62, y: 56.5, zoom: 1.6 },
  { id: "work", x: 63.2, y: 65, zoom: 1.4 },
  { id: "journey", x: 50.9, y: 49, zoom: 1.5 },
  { id: "contact", x: 54.2, y: 75.5, zoom: 1.55 },
] as const;

// The tower is the studio itself: a landmark pin, not a navigation target.
export const landmark = { x: 36.2, y: 10.5 } as const;

/** Districts that have a close-up "inside" image (public/world/inside-<id>-*). */
export const interiors = ["about", "skills", "work", "contact"] as const;
