import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { Monument } from '../components/Monument';
import { SiteFooter, SiteHeader } from '../components/PageShell';
import { SiteRow } from '../components/SiteRow';
import { useLocations } from '../hooks/useLocations';
import { usePageTitle } from '../hooks/usePageTitle';
import { TYPE_NOTES } from '../lib/glyphs';
import { reliefPosition } from '../lib/relief';
import type { HistoricalSite } from '../types';
import { countBy, districtLabel, fold, mapUrl, markerPositions, matchesFilters } from '../lib/sites';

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
    // Only five suggestions fit, so sites of that name, type or district go before records that mention it
    const named = (site: HistoricalSite) => Number(fold(`${site.name} ${site.type} ${site.region}`).includes(fold(query.trim())));
    matches.sort((a, b) => named(b) - named(a));

    return (
        <div className="relative">
            <SiteHeader className="absolute z-20 inset-x-0 top-0" />
            <main>
            <div className="lg:relative lg:h-[max(100svh,680px)] lg:max-h-[900px] xl:max-h-[1100px] on-dark bg-deep text-white overflow-hidden flex flex-col">
                <div className="h-24 md:h-20 lg:hidden" />

                <div className="relief-frame relative order-last h-[108vw] md:h-[76vw] lg:absolute lg:inset-0 lg:h-auto overflow-hidden">
                    {/* Fixed to the screen, not to the sheet, so it always lies behind the text. Labels and markers are above it. */}
                    <div className="hidden lg:block absolute z-[1] inset-0 pointer-events-none bg-[linear-gradient(90deg,#0F424D_12%,#0F424De0_36%,#0F424D00_66%),linear-gradient(#0F424D_6%,#0F424D00_17%)]" />
                    <div className="relief-sheet">
                        <img
                            src="/images/relief-2400.webp"
                            srcSet="/images/relief-1200.webp 1200w, /images/relief-2400.webp 2400w"
                            sizes="(max-width: 767px) 250vw, (max-width: 1023px) 170vw, 100vw"
                            fetchPriority="high"
                            alt="Shaded relief map of western Nepal, from the plains in the south to the high Himalaya"
                            className="absolute inset-0 w-full h-full"
                        />
                        {PLACES.map(place => {
                            const point = reliefPosition(place)!;
                            return (
                                <span
                                    key={place.name}
                                    aria-hidden="true"
                                    className="absolute z-[2] font-display font-semibold text-ink text-lg md:text-2xl leading-none -translate-y-1/2 [text-shadow:0_0_6px_#F6F8F7,0_0_6px_#F6F8F7,0_0_3px_#F6F8F7]"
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
                                            className="group absolute z-[2] w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white bg-sindoor transition duration-300 hover:scale-150 hover:z-10"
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

                <div className="relative z-10 lg:mt-auto w-full max-w-6xl mx-auto px-5 md:px-8 pt-8 pb-8 lg:pb-12 pointer-events-none">
                    <div className="max-w-[34rem] pointer-events-auto">
                        <p lang="ne" className="font-display font-medium text-3xl text-turmeric">खस मल्ल</p>
                        <h1 className="text-5xl sm:text-6xl lg:text-[5.25rem] mt-1 !leading-[0.98]">What the Khasa Malla kingdom left in the hills</h1>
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
                                className="field flex-1 min-w-0 min-h-[3.25rem] border-white border-r-0"
                            />
                            <button className="btn-gold min-h-[3.25rem]"><Search className="w-5 h-5" aria-hidden="true" />Search</button>
                            {matches.length > 0 && (
                                <ul className="absolute z-30 left-0 right-0 bottom-full mb-1 md:mb-2 text-ink bg-white border border-ink divide-y divide-line shadow-xl">
                                    {matches.slice(0, 5).map(site => (
                                        <li key={site.id}>
                                            <Link to={`/locations/${site.id}`} className="block px-3 hover:bg-stone focus-visible:-outline-offset-4"><SiteRow site={site} /></Link>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </form>
                        <p className="mt-3" aria-live="polite">
                            {query.trim() && matches.length === 0
                                ? 'Nothing matches that. Try a place such as Dullu or Jumla.'
                                : <Link to="/map" className="font-semibold underline decoration-2 underline-offset-4 hover:text-turmeric">Open the full map</Link>}
                        </p>
                    </div>
                </div>
            </div>

                <section aria-labelledby="types" className="on-dark relative isolate overflow-hidden bg-[linear-gradient(#F7C66B,#F2D9A8_30%,#BFD5CF_62%)]">
                    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-16 md:pt-20 text-ink">
                        <h2 id="types" className="text-5xl md:text-6xl">What was recorded</h2>
                        <p className="mt-3 text-lg md:text-xl max-w-xl">Pick a kind of monument to see where it is found. A site with several counts under each.</p>
                    </div>
                    <div className="relative mt-8 pt-10 md:pt-24">
                        <svg viewBox="0 0 1440 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="mountains">
                            <path fill="#FBF3E2" d="M0 250 120 150l70 60 130-140 60 70 60-40 120 140 90-70 80 60 160-190 70 90 60-50 130 150 90-80 90 70 110-60v300H0z" />
                            <path fill="#D9CDB9" d="m320 70 60 70 60-40 120 140 30-20-50 90-90-60-60 40-40-90zM890 40l70 90 60-50 130 150 40-30-60 90-100-70-70 30-40-110z" />
                            <path fill="#8FB3AE" d="M0 300q160-90 320-40t340-30 330 20 450-50v240H0z" /><path fill="#5E948C" d="M0 350q220-70 460-20t500-20 480-20v150H0z" />
                        </svg>
                    <ul className="terraces">
                        {types.map(([name, count]) => (
                            <li key={name}>
                                <Link to={mapUrl({ types: [name] })} title={TYPE_NOTES[name]}>
                                    <Monument type={name} />
                                    <span>
                                        <strong className="block font-display font-semibold text-lg md:text-2xl leading-tight">{name}</strong>
                                        <span className="block font-display text-2xl md:text-4xl text-turmeric tabular-nums">{count}</span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                    </div>
                    <div className="h-10 bg-[#0F3C40]" />
                </section>

                <section aria-labelledby="start" className="pt-20 md:pt-28">
                    <div className="max-w-6xl mx-auto px-5 md:px-8">
                        <h2 id="start" className="text-5xl md:text-6xl">Three places to start</h2>
                        <p className="mt-3 text-lg text-mute">The drawings show a kind of monument, not the sites themselves.</p>
                    </div>
                    <div className="on-dark mt-10 md:mt-14 grid lg:grid-cols-3">
                        {START_WITH.map(id => locations.find(site => site.id === id)).filter(site => site !== undefined).map((site, i) => (
                            <Link key={site.id} to={`/locations/${site.id}`} className={`group flex flex-col md:flex-row lg:flex-col ${['bg-sindoor text-white', 'bg-turmeric text-ink', 'bg-river text-white'][i]}`}>
                                <span className="flex-1 px-5 md:px-8 xl:px-10 pt-10 md:py-12 lg:pt-14 lg:pb-0">
                                    <span className="block font-display font-semibold text-4xl md:text-5xl lg:text-4xl xl:text-5xl leading-none group-hover:underline decoration-[3px] underline-offset-8">{site.name}</span>
                                    <span className="block mt-3 font-semibold">{site.type}, {districtLabel(site.region)}</span>
                                    <span className="block mt-4 text-lg leading-relaxed">{site.description}</span>
                                </span>
                                <Monument type={site.categories[0]} className="w-56 lg:w-[62%] mx-auto md:mr-12 lg:mr-auto mt-10 block shrink-0 self-end lg:self-auto" />
                                <span className="block md:hidden lg:block h-6 bg-black/20" />
                            </Link>
                        ))}
                    </div>
                    <div className="bg-stone text-center px-5 py-16 md:py-20">
                        <Link to="/browse" className="btn text-lg min-h-14 px-8">See all {locations.length} sites</Link>
                    </div>
                </section>
            </main>
            <SiteFooter />
        </div>
    );
};

export default Home;
