# Motion Design Spec: Zainul.dev Living World

Source of truth for motion. Updated 7 Des 2026.

## 1. Reference analysis (and its limits)

- **Reel 01** (`instagram.com/reel/DfnY4hMvnl5`): opened in the browser, played, and sampled with 3 screenshots
  (about 8 s of a longer video). Caption: an architecture model turned into a real-estate website "in 30 mins".
  Observed: a top-down isometric building cutaway with numbered hotspot pins, a floating detail card
  (photo + price + CTA) anchored to the selected pin, a view switcher (Homes / Rooftop / Street), a floor selector,
  and a camera that sits high and slow. Not observed: exact easing, camera path, transitions between views,
  anything after about 8 s. Screenshots cannot show easing curves.
- **Reel 02** (`instagram.com/reel/DgSsLYrgeC4`): not analysed. The browser connection dropped while opening it.
  No local copy exists (`design-references/` is absent). Nothing is claimed about it.

Principles taken (original implementation, no assets copied):
1. One coherent high camera; content is pinned to places, not floating over them.
2. Selecting a pin moves the view and opens a detail surface tied to that place.
3. A view/mode switcher changes the *scene* (here: time of day and weather), not just a filter.

## 2. Direction

Calm, spatial, slow-in/slow-out. The camera only moves when the visitor acts, plus one intro. Idle = environment
only (wave/foam/palm frames, a bird now and then). No camera drift, no shake.

## 3. Timings and easing

| Moment | Duration | Easing |
|---|---|---|
| Intro reveal (wide, high, slightly zoomed in, then settles on the overview) | 2.8 s | `cubic-bezier(.16,1,.3,1)` (expo-out) |
| UI entrance after the camera lands | 0.6 s, 70 ms stagger | `cubic-bezier(.2,.7,.2,1)` |
| Focus a landmark | 1.15 s | `cubic-bezier(.65,0,.35,1)` (in-out) |
| Return to overview | 1.3 s | `cubic-bezier(.45,0,.2,1)` |
| Scene change (time/weather) | 1.6 s crossfade | ease |
| Pointer parallax | damped by the camera transition | follows camera easing |
| Sea ripple, glints, palm sway (WebGL, `SeaMotion.tsx`) | continuous, 30 fps | sine waves with slow gusts |

Intro rules: plays once per session on desktop, never blocks content (UI is usable the moment it appears),
skip button, `prefers-reduced-motion` and data-saver go straight to the overview. Mobile: scene fade only (no camera).

## 4. Camera

Overview = whole island. Each landmark has its own zoom and aim offset (`src/data/world.ts`): About closer and low,
Skills tighter on the lab, Work wide on the gallery, Journey on the campus, Contact on the Par Avion kiosk and pier.
Keyboard: `←/→` step through landmarks, `Esc` returns to overview. The camera never moves while idle.
Subtle pointer parallax (a few px) gives a sense of depth; it is off on touch and under reduced motion.

## 5. Depth

The scene is one image with one perspective, so there are no cut-out layers. Depth comes from the render
(atmospheric haze, shadows) plus: stage vs bird layer offset on pointer move, and a vignette outside the stage that
dims the world when a panel is open.

## 6. Environment

Stills: Blender renders (composition and camera) turned photoreal with Magnific image-to-image (Flux.2 Klein,
1344x768, free tier), one per light/weather state, all relit from the same day image so nothing moves between them.
Motion: one WebGL quad ripples the water and sways the palm crowns, limited by `public/world/mask.png`; buildings
are never resampled. Rain streaks and birds stay as CSS/SVG. Not done on purpose: moving cars and pedestrians.
The mask polygons are traced by hand in `tools/optimize_world.py`; retrace them if the composition changes.

## 7. Performance rules

- Camera = one `transform` transition on `.w-stage`. No infinite CSS animation inside the stage.
- The sea canvas starts after 1.8 s, runs at 30 fps, stops when the tab is hidden, and is off for reduced motion,
  data saver or no WebGL.
- No `backdrop-filter` over the stage. Measured on the dev machine: 60 fps with the sea running.

## 8. Entering a building

Dive: camera goes to `zoom x 1.7` (1.15 s). At 0.6 s the interior fades in (0.7 s) while scaling 1.22 -> 1
(1.9 s, expo-out), then drifts slowly. Closing reverses it. Interiors are dusk images used at any time of day.
Journey has no interior yet and only zooms. Sea motion pauses while inside.
