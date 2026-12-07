import { interiors, type DistrictId } from "@/data/world";

// Close-up views shown after the camera dives into a building. They sit above
// the map; the camera keeps zooming underneath while they fade in.
export function Interiors({ active, load }: { active: DistrictId; load: boolean }) {
  return (
    <div className="w-insides" aria-hidden>
      {interiors.map((id) =>
        load || active === id ? (
          <picture key={id} className="w-inside" data-on={active === id}>
            <source
              type="image/avif"
              srcSet={`/world/inside-${id}-960.avif 960w, /world/inside-${id}-1344.avif 1344w`}
              sizes="(min-width: 1024px) max(100vw, 178vh), 150vw"
            />
            {/* Pre-optimised by tools/optimize_world.py. */}
            <img src={`/world/inside-${id}-1344.webp`} alt="" width={1344} height={756} decoding="async" draggable={false} />
          </picture>
        ) : null,
      )}
    </div>
  );
}
