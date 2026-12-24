import type { HistoricalSite } from '../types';
import { RELIEF_RATIO, reliefPosition } from '../lib/relief';

const ZOOM = 3.2; // width of the relief image relative to the frame

// Where a site lies in the hills: the relief drawing, cropped around it.
export const Locator = ({ site, className = '' }: { site: HistoricalSite; className?: string }) => {
    const point = site.coordinates && reliefPosition(site.coordinates);
    if (!point) return null;
    return (
        <div className={`relative overflow-hidden aspect-[4/3] bg-valley ${className}`} role="img" aria-label={`Relief map of the hills around ${site.name}`}>
            <img
                src="/images/relief-2400.webp"
                alt=""
                className="absolute max-w-none"
                style={{ width: `${ZOOM * 100}%`, left: `${50 - point.x * ZOOM * 100}%`, top: `${50 - point.y * ZOOM * 100 / RELIEF_RATIO * 4 / 3}%` }}
            />
            <span className="absolute left-1/2 top-1/2 w-4 h-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sindoor ring-4 ring-sheet/80" />
        </div>
    );
};
