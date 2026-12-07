// Accepts "https://open.spotify.com/(intl-xx/)<type>/<id>?..." or "spotify:<type>:<id>".
// The embed URL is rebuilt from the two validated parts only, never from raw input.
const LINK =
  /^(?:https:\/\/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?|spotify:)(track|album|playlist|artist|episode|show)[/:]([A-Za-z0-9]{22})(?:[?#].*)?$/;

export function parseSpotify(input: string): { src: string; height: number } | null {
  const m = LINK.exec(input.trim());
  if (!m) return null;
  const [, type, id] = m;
  return { src: `https://open.spotify.com/embed/${type}/${id}`, height: type === "track" ? 152 : 352 };
}
