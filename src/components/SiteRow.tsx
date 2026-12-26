import type { HistoricalSite } from '../types';
import { districtLabel } from '../lib/sites';
import { MonumentTile } from './Monument';

// One site in a list. The entry number tells apart sites that share a name.
export const SiteRow = ({ site, type = site.categories[0], note = `${site.type}, ${districtLabel(site.region)}`, end = site.entry_no }: {
    site: HistoricalSite;
    type?: string;
    note?: string;
    end?: string;
}) => (
    <span className="flex items-center gap-4 py-2.5 leading-tight">
        <MonumentTile type={type} />
        <span className="min-w-0 flex-1">
            <span className="block font-semibold text-lg leading-tight break-words">{site.name}</span>
            <span className="block mt-0.5 text-[15px] leading-snug text-mute">{note}</span>
        </span>
        <span className="shrink-0 text-right text-sm text-mute tabular-nums">
            {end}
            {!site.coordinates && <span className="block w-fit ml-auto mt-1 px-1.5 border border-mute/50">Not on map</span>}
        </span>
    </span>
);
