import { useState, useMemo, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import type { ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mountain, X } from 'lucide-react';
import { ErrorBoundary } from '../components/ErrorBoundary';
import { ReliefTexture } from '../components/Hills';
import { Monument } from '../components/Monument';
import { SiteNav, Wordmark } from '../components/PageShell';
import { SiteRow } from '../components/SiteRow';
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

const Notice3D = ({ children }: { children: ReactNode }) => (
    <div className="on-dark absolute inset-0 flex flex-col items-center justify-center gap-4 bg-ink text-white p-6" role="status">{children}</div>
);

const HimalayanMapPage = () => {
    const navigate = useNavigate();
    const { search, state } = useLocation();
    const { locations } = useLocations();
    usePageTitle('Map');

    // The view is shareable: ?q=<search>&type=<category>&district=<district>&site=<id>
    // (type and district may repeat). The filters are read once on load and then kept in sync below;
    // the open site is always the one in the URL, so Back closes it.
    const [initial] = useState(() => parseMapParams(search, locations));
    const [query, setQuery] = useState(initial.query);
    const [types, setTypes] = useState(initial.types);
    const [districts, setDistricts] = useState(initial.districts);
    const selectedId = new URLSearchParams(search).get('site');
    const [is3D, setIs3D] = useState(false);
    const panel = useRef<HTMLDivElement>(null);

    const url = mapUrl({ query, types, districts, site: selectedId ?? undefined });
    useEffect(() => {
        if (url.slice('/map'.length) !== search) navigate(url, { replace: true, state });
    }, [url, search, state, navigate]);

    const selected = useMemo(() => locations.find(site => site.id === selectedId) ?? null, [locations, selectedId]);

    // Opening a site adds one history entry; going on to another site from there replaces it
    const select = useCallback((site: Location) => {
        const params = new URLSearchParams(window.location.search);
        const open = params.has('site');
        params.set('site', site.id);
        navigate(`/map?${params}`, open ? { replace: true, state: window.history.state?.usr } : { state: { opened: true } });
    }, [navigate]);
    const closing = useRef(false); // going back takes a moment, and a second press must not leave the map
    const close = () => {
        if (closing.current) return;
        if (state?.opened) {
            closing.current = true;
            navigate(-1);
        }
        else navigate(mapUrl({ query, types, districts }), { replace: true }); // came in on a link to the site
    };

    // Keyboard and screen reader users follow the panel: to the site's name, and back to its place in the list
    const shown = useRef(selectedId);
    useEffect(() => {
        const before = shown.current;
        shown.current = selectedId;
        closing.current = false;
        if (before === selectedId) return;
        if (selectedId) {
            panel.current?.scrollTo(0, 0);
            panel.current?.querySelector('h2')?.focus({ preventScroll: true });
        } else {
            document.getElementById(`list-${before}`)?.focus();
        }
    }, [selectedId]);

    const visible = useMemo(
        // Sites with a marker first
        () => locations.filter(site => matchesFilters(site, { query, types, districts })).sort((a, b) => Number(!a.coordinates) - Number(!b.coordinates)),
        [query, types, districts, locations]
    );
    // The open site keeps its marker even when the filters in the link leave it out
    const drawn = useMemo(() => selected && !visible.includes(selected) ? [...visible, selected] : visible, [visible, selected]);
    const mappedCount = visible.filter(site => site.coordinates).length;
    const filtered = query !== '' || types.length > 0 || districts.length > 0;

    const toggleType = (type: string) => setTypes(types.includes(type) ? types.filter(t => t !== type) : [...types, type]);

    useEscapeKey(() => {
        if (selectedId !== null) close();
        else setIs3D(false);
    }, selectedId !== null || is3D);

    return (
        <main className="h-[100dvh] flex flex-col md:flex-row overflow-hidden">
            <h1 className="sr-only">Map of Khasa Malla historical sites</h1>

            <div ref={panel} className="flex-1 md:flex-none md:w-[27rem] min-h-0 overflow-y-auto bg-white">
                <header className="on-dark relative isolate bg-deep text-white px-5 pt-4 pb-5">
                    <ReliefTexture />
                    <Wordmark />
                    <SiteNav className="gap-x-5" />
                    {!selected && (
                        <div className="mt-4 grid grid-cols-[3fr_2fr] gap-2">
                            <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search sites" placeholder="Place, district or type" className="field w-full min-w-0 border-white" />
                            <select
                                aria-label="District"
                                value={districts.length > 1 ? 'several' : districts[0] ?? ''}
                                onChange={e => setDistricts(e.target.value ? [e.target.value] : [])}
                                className="field w-full min-w-0 border-white"
                            >
                                <option value="">All districts</option>
                                {districts.length > 1 && <option value="several" disabled>{districts.join(', ')}</option>}
                                {countBy(locations, site => [site.region]).map(([name, count]) => <option key={name} value={name}>{districtLabel(name)} ({count})</option>)}
                            </select>
                        </div>
                    )}
                </header>

                {selected ? (
                    <article className="pb-8">
                        <button onClick={close} className="flex items-center gap-2 px-5 min-h-11 font-semibold hover:text-sindoor">
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" /> Back to the list
                        </button>
                        <SitePhoto site={selected} className="h-60" />
                        <div className="px-5 pt-5">
                            <h2 tabIndex={-1} className="text-4xl">{selected.name}</h2>
                            <p className="mt-1 text-mute">{selected.type}, {districtLabel(selected.region)}, {selected.country}</p>
                            {!selected.coordinates && <p className="mt-4 border-l-4 border-sindoor pl-3">No coordinates were recorded, so this site has no marker on the map.</p>}
                            {[selected.description, selected.documentation].filter(Boolean).map(text => <p key={text} className="mt-4">{text}</p>)}
                            {selected.source && <p className="mt-4 text-mute text-[15px]">Source: {selected.source}</p>}
                            <Link to={`/locations/${selected.id}`} className="btn mt-6 w-full">Open the full record</Link>
                        </div>
                    </article>
                ) : (
                    <>
                        <div role="group" aria-label="Site types" className="flex md:grid md:grid-cols-6 overflow-x-auto md:overflow-visible bg-valley">
                            {countBy(locations, site => site.categories).map(([type, count]) => {
                                const on = types.includes(type);
                                return (
                                    <button
                                        key={type}
                                        onClick={() => toggleType(type)}
                                        aria-pressed={on}
                                        className={`shrink-0 w-20 md:w-auto flex flex-col items-center px-0.5 pt-3 pb-2 text-sm leading-tight text-center focus-visible:-outline-offset-4 ${on ? 'bg-deep text-white' : 'hover:bg-white/30'}`}
                                    >
                                        <Monument type={type} className="h-12" />
                                        <span className="mt-1.5 font-semibold">{type.replace(' / ', ' /\u200b')}</span>
                                        <span className="tabular-nums">{count}</span>
                                    </button>
                                );
                            })}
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
                        <ul aria-label="Sites" className="pb-6 divide-y divide-stone">
                            {visible.map(site => (
                                <li key={site.id}>
                                    <button id={`list-${site.id}`} onClick={() => select(site)} className="block w-full px-5 text-left hover:bg-stone focus-visible:-outline-offset-4"><SiteRow site={site} /></button>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>

            {/* After the panel in the page, so the keyboard reaches the search before the markers. On screen it is
                above the panel on a phone and to the right of it on a wide screen. */}
            <div className="relative h-[46dvh] md:h-auto md:flex-1 order-first md:order-last shrink-0 md:shrink">
                {/* Covered by the 3D view, so out of reach of the keyboard then */}
                <div className="h-full" inert={is3D}>
                    <MapboxCanvas locations={drawn} onLocationSelect={select} focusedLocation={selected} />
                </div>
                {is3D && (
                    <div className="absolute inset-0 z-20">
                        <ErrorBoundary fallback={
                            <Notice3D>
                                The 3D view could not be loaded. The flat map still works.
                                <button onClick={() => window.location.reload()} className="btn-gold">Reload the page</button>
                            </Notice3D>
                        }>
                            <Suspense fallback={<Notice3D>Loading the 3D view</Notice3D>}>
                                <CesiumCanvas locations={drawn} onLocationSelect={select} focusedLocation={selected} />
                            </Suspense>
                        </ErrorBoundary>
                    </div>
                )}
                <button onClick={() => setIs3D(!is3D)} className="btn-gold absolute z-30 top-3 left-3 shadow-lg">
                    {is3D ? <ArrowLeft className="w-5 h-5" aria-hidden="true" /> : <Mountain className="w-5 h-5" aria-hidden="true" />}
                    {is3D ? 'Back to flat map' : 'View in 3D'}
                </button>
            </div>
        </main>
    );
};

export default HimalayanMapPage;
