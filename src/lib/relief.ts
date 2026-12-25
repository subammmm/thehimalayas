import type { Coordinates } from '../types';

// Area of public/images/relief-*.webp (Web Mercator). Keep in step with scripts/build-relief.mjs.
const BOUNDS = { west: 80.18, east: 82.72, south: 28.3, north: 29.82 };
export const RELIEF_RATIO = 2400 / 1643;

const mercator = (lat: number) => Math.asinh(Math.tan(lat * Math.PI / 180));

// Position on the relief image as fractions of its width and height; null when outside it.
export function reliefPosition({ lat, lng }: Coordinates): { x: number; y: number } | null {
    const x = (lng - BOUNDS.west) / (BOUNDS.east - BOUNDS.west);
    const y = (mercator(BOUNDS.north) - mercator(lat)) / (mercator(BOUNDS.north) - mercator(BOUNDS.south));
    return x >= 0 && x <= 1 && y >= 0 && y <= 1 ? { x, y } : null;
}
