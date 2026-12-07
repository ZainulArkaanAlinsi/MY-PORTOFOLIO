// Layout of the miniature world: where each district sits on the hero render
// (public/world/island-*.avif). x/y are percentages of the image, measured on
// the source render. Change a position here and the hotspot, camera focus and
// mobile anchor all follow.

export type DistrictId = "home" | "about" | "skills" | "work" | "journey" | "contact";

export type Hotspot = {
  id: Exclude<DistrictId, "home">;
  x: number;
  y: number;
  // Camera zoom when this district is focused.
  zoom: number;
};

export const WORLD_ASPECT = 1344 / 768;

export const hotspots: readonly Hotspot[] = [
  { id: "about", x: 43.9, y: 59, zoom: 1.7 },
  { id: "skills", x: 59.1, y: 35, zoom: 1.7 },
  { id: "work", x: 72.5, y: 46, zoom: 1.7 },
  { id: "journey", x: 59.1, y: 54, zoom: 1.7 },
  { id: "contact", x: 83.5, y: 65.5, zoom: 1.8 },
] as const;

// The tower is the studio itself: a landmark pin, not a navigation target.
export const landmark = { x: 32.2, y: 13 } as const;
