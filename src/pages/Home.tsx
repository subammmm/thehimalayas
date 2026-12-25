import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Glyph } from '../components/Glyph';
import { SiteFooter, SiteHeader } from '../components/PageShell';
import { useLocations } from '../hooks/useLocations';
import { usePageTitle } from '../hooks/usePageTitle';
import { TYPE_NOTES } from '../lib/glyphs';
import { reliefPosition } from '../lib/relief';
import { countBy, districtLabel, mapUrl, markerPositions, matchesFilters } from '../lib/sites';

// Records with enough written about them to be a good way in
const START_WITH = ['site-1', 'site-3', 'site-10'];

const PLACES = [
    { name: 'Dullu', lat: 28.76, lng: 81.585, side: 'right' },
    { name: 'Sinja', lat: 29.27, lng: 81.95, side: 'left' },
    { name: 'Jumla', lat: 29.285, lng: 82.27, side: 'right' },
    { name: 'Gamgadhi', lat: 29.55, lng: 82.24, side: 'right' },
];

const Home = () => {
    usePageTitle();
    const navigate = useNavigate();
    const { locations } = useLocations();
    const [query, setQuery] = useState('');

    const types = countBy(locations, site => site.categories);
    const positions = markerPositions(locations);
    const matches = query.trim() ? locations.filter(site => matchesFilters(site, { query, types: [], districts: [] })) : [];

    return (
        <>
            <div className="md:relative md:h-[max(100svh,680px)] md:max-h-[1100px] bg-valley overflow-hidden flex flex-col">
                <SiteHeader className="relative z-20" />

                <div className="relief-frame relative order-last h-[108vw] md:absolute md:inset-0 md:h-auto overflow-hidden">
                    <div className="relief-sheet">
                        <img
                            src="/images/relief-2400.webp"
                            srcSet="/images/relief-1200.webp 1200w, /images/relief-2400.webp 2400w"
                            sizes="(max-width: 767px) 250vw, 100vw"
                            fetchPriority="high"
                            alt="Shaded relief map of western Nepal, from the plains in the south to the high Himalaya"
                            className="absolute inset-0 w-full h-full"
                        />
                        <div className="hidden md:block absolute inset-0 bg-[radial-gradient(60%_70%_at_12%_85%,#8FB3AEf2_0%,#8FB3AEd9_45%,#8FB3AE00_100%),linear-gradient(#DFE7E4d9,#DFE7E400_12%)]" />
                        {PLACES.map(place => {
                            const point = reliefPosition(place)!;
                            return (
                                <span
                                    key={place.name}
                                    aria-hidden="true"
                                    className="absolute font-display font-semibold text-lg md:text-xl leading-none -translate-y-1/2 [text-shadow:0_0_6px_#F6F8F7,0_0_6px_#F6F8F7,0_0_3px_#F6F8F7]"
                                    style={{ top: `${point.y * 100}%`, ...(place.side === 'left' ? { right: `${100 - point.x * 100}%` } : { left: `${point.x * 100}%` }) }}
                                >
                                    {place.name}
                                </span>
                            );
                        })}
                        <ul aria-label="Sites on the map">
                            {locations.map(site => {
                                const at = positions.get(site.id);
                                const point = at && reliefPosition(at);
                                if (!point) return null;
                                return (
                                    <li key={site.id}>
                                        <Link
                                            to={`/locations/${site.id}`}
                                            aria-label={`${site.name}, ${site.type}`}
                                            tabIndex={-1}
                                            className="group absolute w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-sindoor transition duration-300 hover:scale-150 hover:z-10"
                                            style={{ left: `${point.x * 100}%`, top: `${point.y * 100}%` }}
                                        >
                                            <span className="hidden group-hover:block absolute bottom-3 right-0 scale-[.667] origin-bottom-right whitespace-nowrap bg-ink text-white px-3 py-1.5 text-base leading-tight">
                                                {site.name}
                                                <span className="block text-sm text-white/70">{site.type}</span>
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>

                <div className="relative z-10 md:mt-auto w-full max-w-6xl mx-auto px-5 md:px-8 pt-8 pb-8 md:pb-12 pointer-events-none">
                    <div className="max-w-[34rem] pointer-events-auto">
                        <p lang="ne" className="font-display font-medium text-2xl text-river">खस मल्ल</p>
                        <h1 className="text-[2.75rem] sm:text-6xl lg:text-7xl mt-1">What the Khasa Malla kingdom left in the hills</h1>
                        <p className="mt-4 text-lg md:text-xl max-w-md">
                            {locations.length} pillars, temples, stupas and inscriptions linked to the kingdom (12th to 14th century) and the centuries after it.
                        </p>
                        <form
                            role="search"
                            className="relative mt-6 flex max-w-md"
                            onSubmit={e => {
                                e.preventDefault();
                                navigate(mapUrl({ query: query.trim() }));
                            }}
                        >
                            <input
                                type="search"
                                value={query}
                                onChange={e => setQuery(e.target.value)}
                                onKeyDown={e => { if (e.key === 'Escape') setQuery(''); }}
                                aria-label="Search by place, district or type"
                                placeholder="Place, district or type"
                                className="field flex-1 min-w-0 min-h-[3.25rem] border-ink border-r-0"
                            />
                            <button className="btn min-h-[3.25rem]"><Search className="w-5 h-5" aria-hidden="true" />Search</button>
                            {matches.length > 0 && (
                                <ul className="absolute z-30 left-0 right-0 bottom-full mb-1 md:mb-2 bg-white border border-ink divide-y divide-line shadow-xl">
                                    {matches.slice(0, 5).map(site => (
                                        <li key={site.id}>
                                            <Link to={`/locations/${site.id}`} className="flex items-center gap-3 px-3 py-2 leading-tight hover:bg-stone">
                                                <Glyph type={site.categories[0]} className="w-7 h-7 shrink-0" />
                                                <span className="min-w-0">
                                                    <span className="block font-semibold truncate">{site.name}</span>
                                                    <span className="block text-sm text-mute truncate">{site.type}, {districtLabel(site.region)}</span>
                                                </span>
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </form>
                        <p className="mt-3" aria-live="polite">
                            {query.trim() && matches.length === 0
                                ? 'Nothing matches that. Try a place such as Dullu or Jumla.'
                                : <Link to="/map" className="font-semibold underline decoration-2 underline-offset-4 hover:text-sindoor">Open the full map</Link>}
                        </p>
                    </div>
                </div>
            </div>

            <main>
                <section aria-labelledby="types" className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28">
                    <h2 id="types" className="text-4xl md:text-5xl">What was recorded</h2>
                    <p className="mt-4 text-lg text-mute max-w-xl">A site with several features counts under each. Pick a type to see where it is found.</p>
                    <ul className="mt-10 grid grid-cols-2 md:grid-cols-4 border-t border-l border-line">
                        {types.map(([name, count]) => (
                            <li key={name} className="border-r border-b border-line">
                                <Link
                                    to={mapUrl({ types: [name] })}
                                    className="group h-full flex flex-col p-4 md:p-6 hover:bg-sheet"
                                >
                                    <Glyph type={name} strokeWidth={0.6} className="w-20 h-20 md:w-28 md:h-28 text-ink group-hover:text-sindoor transition-colors" />
                                    <span className="mt-5 flex items-baseline justify-between gap-2">
                                        <span className="font-display font-semibold text-xl md:text-2xl leading-tight">{name}</span>
                                        <span className="font-display text-xl md:text-2xl tabular-nums text-mute">{count}</span>
                                    </span>
                                    <span className="mt-1 text-[15px] leading-snug text-mute">{TYPE_NOTES[name]}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>

                <section aria-labelledby="start" className="bg-sheet">
                    <div className="max-w-6xl mx-auto px-5 md:px-8 py-20 md:py-28">
                        <h2 id="start" className="text-4xl md:text-5xl">Three places to start</h2>
                        <div className="mt-10 divide-y divide-line border-y border-line">
                            {START_WITH.map(id => locations.find(site => site.id === id)).filter(site => site !== undefined).map(site => (
                                <Link key={site.id} to={`/locations/${site.id}`} className="group grid md:grid-cols-[7rem_16rem_1fr] gap-x-8 gap-y-3 py-8 md:py-10">
                                    <Glyph type={site.categories[0]} strokeWidth={0.7} className="w-20 h-20 group-hover:text-sindoor transition-colors" />
                                    <span>
                                        <span className="block font-display font-semibold text-2xl md:text-3xl leading-tight group-hover:text-sindoor">{site.name}</span>
                                        <span className="block mt-1 text-mute">{site.type}, {districtLabel(site.region)}</span>
                                    </span>
                                    <span className="text-lg max-w-2xl">{site.description}</span>
                                </Link>
                            ))}
                        </div>
                        <Link to="/browse" className="btn mt-10">See all {locations.length} sites</Link>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </>
    );
};

export default Home;
