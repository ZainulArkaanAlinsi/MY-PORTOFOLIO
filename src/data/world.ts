// Layout of the miniature world: where each district sits on the hero render
// (public/world/scene-*.avif, from tools/world3d). x/y are percentages of the image, measured on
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

export const WORLD_ASPECT = 1600 / 900;

export const hotspots: readonly Hotspot[] = [
  { id: "about", x: 32, y: 59, zoom: 1.5 },
  { id: "skills", x: 60.4, y: 56, zoom: 1.6 },
  { id: "work", x: 60, y: 67, zoom: 1.4 },
  { id: "journey", x: 52.3, y: 50.5, zoom: 1.5 },
  { id: "contact", x: 54, y: 80, zoom: 1.55 },
] as const;

// The tower is the studio itself: a landmark pin, not a navigation target.
export const landmark = { x: 37.3, y: 9 } as const;

/** Districts that have a close-up "inside" image (public/world/inside-<id>-*). */
export const interiors = ["about", "skills", "work", "contact"] as const;
