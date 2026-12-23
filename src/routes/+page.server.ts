import { importWorld, readWorld } from '$lib/server/world';

export function load() {
  const { directory } = importWorld(readWorld());
  return { directory };
}
