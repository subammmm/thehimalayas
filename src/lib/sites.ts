import type { Coordinates, HistoricalSite } from '../types';

export interface SiteFilters {
    query: string;
    types: string[];     // normalised categories
    districts: string[];
}

// Lower case without accents: "Bhurtī" and "bhurti" are the same. Devanagari signs are kept.
export const fold = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Other spellings readers use, by the spelling in the records (folded)
const ALSO_WRITTEN: Record<string, string> = {
    ghamgadhi: 'gamgadhi गमगढी',
    baazar: 'bazaar bazar बजार',
    dullu: 'दुल्लु दुल्लू',
    sinja: 'सिञ्जा सिंजा',
    dailekh: 'दैलेख',
    jumla: 'जुम्ला',
    mugu: 'मुगु',
    surkhet: 'सुर्खेत',
    kalikot: 'कालिकोट',
    achham: 'अछाम',
    bajhang: 'बझाङ',
    kaski: 'कास्की',
    nepal: 'नेपाल',
    india: 'भारत',
    tibet: 'तिब्बत',
};

const searchText = (site: HistoricalSite) => {
    const text = fold([
        site.name, site.region, site.country, site.type, ...site.categories, site.entry_no, site.description, site.documentation,
    ].join(' '));
    const others = Object.entries(ALSO_WRITTEN).filter(([spelling]) => text.includes(spelling)).map(([, other]) => fold(other));
    return [text, ...others].join(' ');
};

// Every word of the search has to appear somewhere in the record
export function matchesFilters(site: HistoricalSite, { query, types, districts }: SiteFilters): boolean {
    const text = searchText(site);
    return fold(query).split(/[\s,;/()"“”]+/).every(word => text.includes(word)) &&
        (types.length === 0 || site.categories.some(category => types.includes(category))) &&
        (districts.length === 0 || districts.includes(site.region));
}

// Distinct values with how many sites carry each, most common first.
export function countBy(sites: HistoricalSite[], values: (site: HistoricalSite) => string[]): [string, number][] {
    const counts = new Map<string, number>();
    for (const site of sites) {
        for (const value of values(site)) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

// Link to the map with a shareable filter state. See HimalayanMapPage for the parameters.
export function mapUrl({ query = '', types = [], districts = [], site }: Partial<SiteFilters> & { site?: string }): string {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    types.forEach(type => params.append('type', type));
    districts.forEach(district => params.append('district', district));
    if (site) params.set('site', site);
    const search = params.toString();
    return search ? `/map?${search}` : '/map';
}

// Reads the state written by mapUrl back out of a query string. Types and districts are matched to
// the ones the sites have, whatever their case; unknown ones are dropped, as no control could show them.
export function parseMapParams(search: string, sites: HistoricalSite[]): SiteFilters & { site?: string } {
    const params = new URLSearchParams(search);
    const known = (name: string, values: string[]) => {
        const byLowerCase = new Map(values.map(value => [value.toLowerCase(), value]));
        return params.getAll(name).map(asked => byLowerCase.get(asked.toLowerCase())).filter(value => value !== undefined);
    };
    return {
        query: params.get('q') ?? '',
        types: known('type', sites.flatMap(site => site.categories)),
        districts: known('district', sites.map(site => site.region)),
        site: params.get('site') ?? undefined,
    };
}

const DECIMAL = /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/;
const DMS = /^\s*(\d+)°(\d+)'(\d+(?:\.\d+)?)"([NS])\s+(\d+)°(\d+)'(\d+(?:\.\d+)?)"([EW])\s*$/;

// '28.85, 81.60' or 29°16'18.1"N 82°09'24.5"E. Same rules as parse_coordinates in
// scripts/build-sites-json.py; only needed for Supabase rows without latitude/longitude.
export function parseCoordinates(text: string | null): Coordinates | null {
    const decimal = text?.match(DECIMAL);
    if (decimal) return { lat: Number(decimal[1]), lng: Number(decimal[2]) };
    const dms = text?.match(DMS);
    if (!dms) return null;
    const lat = Number(dms[1]) + Number(dms[2]) / 60 + Number(dms[3]) / 3600;
    const lng = Number(dms[5]) + Number(dms[6]) / 60 + Number(dms[7]) / 3600;
    return { lat: dms[4] === 'S' ? -lat : lat, lng: dms[8] === 'W' ? -lng : lng };
}

export function haversineKm(a: Coordinates, b: Coordinates): number {
    const rad = Math.PI / 180;
    const h = Math.sin((b.lat - a.lat) * rad / 2) ** 2 +
        Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin((b.lng - a.lng) * rad / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
}

// The nearest mapped sites; for a site without coordinates, others in its district (km is null).
export function nearestSites(site: HistoricalSite, sites: HistoricalSite[], count: number): { site: HistoricalSite; km: number | null }[] {
    const origin = site.coordinates;
    if (!origin) {
        return sites.filter(s => s.region === site.region && s.id !== site.id).slice(0, count).map(s => ({ site: s, km: null }));
    }
    return sites
        .filter(s => s.coordinates && s.id !== site.id)
        .map(s => ({ site: s, km: haversineKm(origin, s.coordinates!) }))
        .sort((a, b) => a.km - b.km)
        .slice(0, count);
}

// Some records give no place or no district; the data says "N/A".
export const placeLabel = (place: string) => place === 'N/A' ? 'Place not recorded' : place;
export const districtLabel = (district: string) => district === 'N/A' ? 'District not recorded' : district;

// A site as named in a citation; the district is left out when none is recorded
export const siteTitle = (site: HistoricalSite) => `${site.name} (${site.entry_no})${site.region === 'N/A' ? '' : `, ${site.region}`}`;

// Where to draw each mapped site. Sites recorded at exactly the same point are spread on a
// ~15 m circle so every marker can be clicked; the stored coordinates are not changed.
export function markerPositions(sites: HistoricalSite[]): Map<string, Coordinates> {
    const stacks = new Map<string, HistoricalSite[]>();
    for (const site of sites) {
        if (!site.coordinates) continue;
        const key = `${site.coordinates.lat},${site.coordinates.lng}`;
        stacks.set(key, [...(stacks.get(key) ?? []), site]);
    }
    const positions = new Map<string, Coordinates>();
    for (const stack of stacks.values()) {
        stack.sort((a, b) => a.id.localeCompare(b.id)).forEach((site, i) => {
            const { lat, lng } = site.coordinates!;
            const angle = 2 * Math.PI * i / stack.length;
            positions.set(site.id, stack.length === 1
                ? { lat, lng }
                : { lat: lat + 0.00015 * Math.sin(angle), lng: lng + 0.00015 * Math.cos(angle) });
        });
    }
    return positions;
}
