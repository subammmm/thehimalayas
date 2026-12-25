import { useState, useMemo, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mountain, X } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { Glyph } from '../components/Glyph';
import { Wordmark } from '../components/PageShell';
import { SitePhoto } from '../components/location/SitePhoto';
import { MapboxCanvas } from '../components/map/MapboxCanvas';
import { useLocations } from '../hooks/useLocations';
import { useEscapeKey } from '../hooks/useEscapeKey';
import { usePageTitle } from '../hooks/usePageTitle';
import { countBy, districtLabel, mapUrl, matchesFilters, parseMapParams } from '../lib/sites';
import type { Location } from '../types';

// Cesium is only needed for the 3D view, so fetch it on first use.
// In production builds vite-plugin-cesium expects the prebuilt script as window.Cesium.
const CesiumCanvas = lazy(async () => {
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/cesium/Widgets/widgets.css';
    document.head.append(css);
    if (import.meta.env.PROD) {
        await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = '/cesium/Cesium.js';
            script.onload = resolve;
            script.onerror = () => reject(new Error('Cesium.js could not be downloaded'));
            document.head.append(script);
        });
    }
    const module = await import('../components/map/CesiumCanvas');
    return { default: module.CesiumCanvas };
});

const Notice3D = ({ children }: { children: string }) => (
    <div className="absolute inset-0 flex items-center justify-center bg-ink text-white p-6" role="status">{children}</div>
);

const HimalayanMapPage = () => {
    const navigate = useNavigate();
    const { search } = useLocation();
    const { locations } = useLocations();
    usePageTitle('Map');

    // The view is shareable: ?q=<search>&type=<category>&district=<district>&site=<id>
    // (type and district may repeat). Read once on load, then kept in sync below.
    const [initial] = useState(() => parseMapParams(search));
    const [query, setQuery] = useState(initial.query);
    const [types, setTypes] = useState(initial.types);
    const [districts, setDistricts] = useState(initial.districts);
    const [selectedId, setSelectedId] = useState(initial.site ?? null);
    const [is3D, setIs3D] = useState(false);
    const panel = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const next = mapUrl({ query, types, districts, site: selectedId ?? undefined });
        if (next.slice('/map'.length) !== window.location.search) navigate(next, { replace: true });
    }, [query, types, districts, selectedId, navigate]);

    const selected = useMemo(() => locations.find(site => site.id === selectedId) ?? null, [locations, selectedId]);
    const select = useCallback((site: Location) => {
        setSelectedId(site.id);
        panel.current?.scrollTo(0, 0);
    }, []);

    const visible = useMemo(
        () => locations.filter(site => matchesFilters(site, { query, types, districts })),
        [query, types, districts, locations]
    );
    const mappedCount = visible.filter(site => site.coordinates).length;
    const filtered = query !== '' || types.length > 0 || districts.length > 0;

    const toggleType = (type: string) => setTypes(types.includes(type) ? types.filter(t => t !== type) : [...types, type]);

    useEscapeKey(() => {
        if (selectedId !== null) setSelectedId(null);
        else setIs3D(false);
    }, selectedId !== null || is3D);

    return (
        <main className="h-[100dvh] flex flex-col md:flex-row overflow-hidden">
            <h1 className="sr-only">Map of Khasa Malla historical sites</h1>

            {/* The map comes first on a phone, on the right on a wide screen */}
            <div className="relative h-[46dvh] md:h-auto md:flex-1 md:order-last shrink-0 md:shrink">
                <MapboxCanvas locations={visible} onLocationSelect={select} focusedLocation={selected} />
                {is3D && (
                    <div className="absolute inset-0 z-20">
                        <ErrorBoundary fallback={<Notice3D>The 3D view could not be loaded. The flat map still works.</Notice3D>}>
                            <Suspense fallback={<Notice3D>Loading the 3D view</Notice3D>}>
                                <CesiumCanvas locations={visible} onLocationSelect={select} focusedLocation={selected} />
                            </Suspense>
                        </ErrorBoundary>
                    </div>
                )}
                <button onClick={() => setIs3D(!is3D)} className="btn absolute z-30 top-3 left-3">
                    {is3D ? <ArrowLeft className="w-5 h-5" aria-hidden="true" /> : <Mountain className="w-5 h-5" aria-hidden="true" />}
                    {is3D ? 'Back to flat map' : 'View in 3D'}
                </button>
            </div>

            <div ref={panel} className="flex-1 md:flex-none md:w-[25rem] min-h-0 overflow-y-auto bg-stone md:border-r border-ink/20">
                <div className="flex items-center justify-between px-5 py-4 border-b border-line">
                    <Wordmark />
                    <Link to="/browse" className="link">Browse</Link>
                </div>

                {selected ? (
                    <article className="pb-8">
                        <button onClick={() => setSelectedId(null)} className="flex items-center gap-2 px-5 min-h-11 font-semibold hover:text-sindoor">
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to the list
                        </button>
                        <SitePhoto site={selected} className="h-44" />
                        <div className="px-5 pt-5">
                            <h2 className="text-3xl">{selected.name}</h2>
                            <p className="mt-1 text-mute">{selected.type}, {districtLabel(selected.region)}, {selected.country}</p>
                            {!selected.coordinates && <p className="mt-4 border-l-4 border-sindoor pl-3">No coordinates were recorded, so this site has no marker on the map.</p>}
                            {[selected.description, selected.documentation].filter(Boolean).map(text => <p key={text} className="mt-4">{text}</p>)}
                            {selected.source && <p className="mt-4 text-mute text-[15px]">Source: {selected.source}</p>}
                            <Link to={`/locations/${selected.id}`} className="btn mt-6 w-full">Open the full record</Link>
                        </div>
                    </article>
                ) : (
                    <>
                        <div className="p-5 space-y-4 border-b border-line">
                            <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search sites" placeholder="Place, district or type" className="field w-full" />
                            <select
                                aria-label="District"
                                value={districts.length > 1 ? 'several' : districts[0] ?? ''}
                                onChange={e => setDistricts(e.target.value ? [e.target.value] : [])}
                                className="field w-full"
                            >
                                <option value="">All districts</option>
                                {districts.length > 1 && <option value="several" disabled>{districts.join(', ')}</option>}
                                {countBy(locations, site => [site.region]).map(([name, count]) => <option key={name} value={name}>{districtLabel(name)} ({count})</option>)}
                            </select>
                            {/* Doubles as the legend: these are the drawings on the markers */}
                            <div role="group" aria-label="Site types" className="flex flex-wrap gap-1.5">
                                {countBy(locations, site => site.categories).map(([type, count]) => (
                                    <button
                                        key={type}
                                        onClick={() => toggleType(type)}
                                        aria-pressed={types.includes(type)}
                                        className={`inline-flex items-center gap-1.5 min-h-9 pl-1.5 pr-2.5 text-[15px] border transition-colors ${types.includes(type) ? 'bg-ink border-ink text-white' : 'bg-sheet border-line hover:border-ink'}`}
                                    >
                                        <Glyph type={type} className="w-5 h-5" />{type}
                                        <span className="opacity-70 tabular-nums">{count}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-center justify-between px-5 min-h-12 text-mute">
                            <p aria-live="polite">{visible.length} {visible.length === 1 ? 'site' : 'sites'}, {mappedCount} on the map</p>
                            {filtered && (
                                <button onClick={() => { setQuery(''); setTypes([]); setDistricts([]); }} className="inline-flex items-center gap-1 min-h-11 font-semibold text-ink hover:text-sindoor">
                                    <X className="w-4 h-4" aria-hidden="true" /> Clear
                                </button>
                            )}
                        </div>
                        {visible.length === 0 && <p className="px-5 pb-8">No sites match. Clear the filters or try a shorter search.</p>}
                        <ul aria-label="Sites" className="pb-6">
                            {visible.map(site => (
                                <li key={site.id}>
                                    <button onClick={() => select(site)} className="w-full flex items-center gap-3 px-5 py-2 text-left leading-tight hover:bg-sheet">
                                        <Glyph type={site.categories[0]} className="w-8 h-8 shrink-0" />
                                        <span className="min-w-0">
                                            <span className="block font-semibold truncate">{site.name}</span>
                                            <span className="block text-[15px] text-mute truncate">{site.type}, {districtLabel(site.region)}{site.coordinates ? '' : ' (not on map)'}</span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </main>
    );
};

export default HimalayanMapPage;
