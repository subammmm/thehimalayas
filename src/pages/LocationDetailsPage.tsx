import { useState } from 'react';
import type { ReactNode } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Copy, Printer, Quote, Share2 } from 'lucide-react';
import { useLocations } from '../hooks/useLocations';
import { CitationModal } from '../components/location/CitationModal';
import { SiteGallery, SitePhoto } from '../components/location/SitePhoto';
import { ReliefTexture, SiteHills } from '../components/Hills';
import { Monument, MonumentTile } from '../components/Monument';
import { PageShell, Section, SiteFooter, SiteHeader } from '../components/PageShell';
import { SiteRow } from '../components/SiteRow';
import { usePageTitle } from '../hooks/usePageTitle';
import { reliefPosition } from '../lib/relief';
import { districtLabel, mapUrl, nearestSites } from '../lib/sites';
import { datumLabel, siteCitation } from '../lib/citation';
import project from '../data/project.json';
import type { Location } from '../types';

const longDate = (date: string) => new Date(date).toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="border-t border-ink/30 pt-2.5 pb-5 print:pb-2">
        <dt className="text-mute">{label}</dt>
        <dd className="min-w-0 text-xl leading-snug">{children}</dd>
    </div>
);

const distance = (km: number) => km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;

const Record = ({ site, locations }: { site: Location; locations: Location[] }) => {
    usePageTitle(`${site.name} (${site.entry_no})`);
    const [showCitation, setShowCitation] = useState(false);
    const [copied, setCopied] = useState<'link' | 'coordinates' | null>(null);

    // Previous and next in the order of the dataset (entry number)
    const index = locations.findIndex(other => other.id === site.id);
    const previous = locations[index - 1];
    const next = locations[index + 1];
    // The five nearest mapped sites; for a site without coordinates, others in its district
    const related = nearestSites(site, locations, 5);
    const possiblyRelated = locations.filter(other => site.possibly_related.includes(other.entry_no));

    const onRelief = site.coordinates && reliefPosition(site.coordinates);
    const coordinates = site.coordinates && `${site.coordinates.lat.toFixed(6)}, ${site.coordinates.lng.toFixed(6)}`;

    // Without a place on the relief, the drawing stands in the header instead
    const photographed = site.images.length > 0;
    const pictured = onRelief && !photographed;
    const drawingNote = <p className="mt-2 text-sm text-mute print:hidden">The drawing shows this kind of monument, not the site itself.</p>;

    const copy = async (what: 'link' | 'coordinates', text: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(what);
        setTimeout(() => setCopied(null), 2000);
    };

    const share = async () => {
        if (!navigator.share) return copy('link', window.location.href);
        try {
            await navigator.share({ title: `${site.name}, ${site.type}`, url: window.location.href });
        } catch {
            // closed without sharing
        }
    };

    return (
        <div className="relative min-h-screen flex flex-col">
            <CitationModal location={site} isOpen={showCitation} onClose={() => setShowCitation(false)} />
            <SiteHeader className="absolute z-20 inset-x-0 top-0" />

            <main className="flex-1">
                <p className="hidden print:block text-sm px-5 md:px-8">{project.siteName}: {project.datasetTitle}</p>
                <header className="on-dark relative isolate overflow-hidden bg-deep text-white print:bg-white print:text-ink">
                    {onRelief ? <SiteHills site={site} /> : <ReliefTexture />}
                    <div className={`max-w-6xl mx-auto px-5 md:px-8 pt-32 md:pt-36 md:min-h-[34rem] print:pt-4 print:min-h-0 flex flex-col md:flex-row md:items-end md:justify-between gap-8 ${onRelief ? 'pb-[60vw] md:pb-16 print:pb-0' : ''}`}>
                    <div className={`md:max-w-[36rem] ${onRelief ? '' : 'md:pb-16'}`}>
                        <p className="text-lg">{site.type}, {districtLabel(site.region)}, {site.country}</p>
                        <h1 className="text-5xl md:text-7xl mt-2 break-words">{site.name}</h1>
                        <div className="mt-6 grid grid-cols-3 sm:flex gap-2 print:hidden">
                            <Link to={mapUrl({ site: site.id })} className="btn-gold col-span-3">{site.coordinates ? 'See it on the map' : 'Open the map'}</Link>
                            <button onClick={() => setShowCitation(true)} className="btn-ghost px-2 sm:px-4"><Quote className="w-4 h-4" aria-hidden="true" />Cite</button>
                            <button onClick={share} className="btn-ghost px-2 sm:px-4">
                                {copied === 'link' ? <Check className="w-4 h-4" aria-hidden="true" /> : <Share2 className="w-4 h-4" aria-hidden="true" />}
                                <span aria-live="polite">{copied === 'link' ? 'Copied' : 'Share'}</span>
                            </button>
                            <button onClick={() => window.print()} className="btn-ghost px-2 sm:px-4"><Printer className="w-4 h-4" aria-hidden="true" />Print</button>
                        </div>
                    </div>
                    {!onRelief && <Monument type={site.categories[0]} className="w-52 md:w-80 shrink-0 self-end md:self-auto print:hidden" />}
                    </div>
                </header>

                {photographed && <SiteGallery images={site.images} />}

                <div className="max-w-6xl mx-auto px-5 md:px-8 py-12 md:py-16 space-y-12 text-xl md:text-2xl leading-snug md:leading-snug whitespace-pre-line print:py-4 print:space-y-4 print:text-base">
                    {site.description && <Section title="Description">{site.description}</Section>}
                    {site.documentation && <Section title="Field notes">{site.documentation}</Section>}
                    {!site.description && !site.documentation && <p className="text-lg text-mute">No notes were recorded for this site beyond its place and type.</p>}
                    {site.language && <Section title="Language">{site.language}</Section>}
                    {site.translation && <Section title="Translation">{site.translation}</Section>}
                    {site.source && <Section title="Source">{site.source}</Section>}
                    {possiblyRelated.length > 0 && (
                        <Section title="Possibly related">
                            {possiblyRelated.map((other, i) => (
                                <span key={other.id}>
                                    {i > 0 && ', '}
                                    <Link to={`/locations/${other.id}`} className="link">{other.name}, {other.type} ({other.entry_no})</Link>
                                </span>
                            ))}
                            {' '}has the same place name and coordinates. Both records are kept as written.
                        </Section>
                    )}
                </div>

                <div className="bg-stone print:bg-white">
                    <div className={`max-w-6xl mx-auto px-5 md:px-8 py-10 md:py-14 grid gap-x-14 gap-y-8 print:block print:py-0 ${pictured ? 'md:grid-cols-[18rem_minmax(0,1fr)]' : ''}`}>
                        {pictured && (
                            <div className="print:hidden">
                                <SitePhoto site={site} className="h-72" />
                                {drawingNote}
                            </div>
                        )}
                        <div>
                            <dl className={`grid grid-cols-2 gap-x-6 md:gap-x-10 [&>:last-child]:col-span-2 lg:[&>:last-child]:col-span-1 ${pictured ? '' : 'lg:grid-cols-none lg:grid-flow-col lg:auto-cols-fr'}`}>
                                <Fact label="Entry">{site.entry_no}</Fact>
                                <Fact label="District">{districtLabel(site.region)}</Fact>
                                {site.visit_date && <Fact label="Visited">{longDate(site.visit_date)}</Fact>}
                                {site.phase && <Fact label="Research phase">{site.phase}</Fact>}
                                <Fact label="Coordinates">
                                    {site.coordinates && coordinates ? (
                                        <>
                                            <span className="block tabular-nums">{coordinates}</span>
                                            <span className="block text-sm text-mute">{datumLabel}</span>
                                            <span className="flex flex-wrap gap-x-4 mt-1 text-[15px] print:hidden">
                                                <button onClick={() => copy('coordinates', coordinates)} className="link inline-flex items-center gap-1">
                                                    {copied === 'coordinates' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                                                    <span aria-live="polite">{copied === 'coordinates' ? 'Copied' : 'Copy'}</span>
                                                </button>
                                                <a className="link" target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${site.coordinates.lat},${site.coordinates.lng}`}>Google Maps</a>
                                                <a className="link" target="_blank" rel="noopener noreferrer" href={`https://www.openstreetmap.org/?mlat=${site.coordinates.lat}&mlon=${site.coordinates.lng}#map=16/${site.coordinates.lat}/${site.coordinates.lng}`}>OpenStreetMap</a>
                                            </span>
                                        </>
                                    ) : 'Not recorded'}
                                </Fact>
                            </dl>
                            {!onRelief && drawingNote}
                        </div>
                    </div>
                </div>

                <div className="max-w-6xl mx-auto px-5 md:px-8 pb-20">
                {related.length > 0 && (
                    <section aria-labelledby="related" className="mt-16 md:mt-20 print:hidden">
                        <h2 id="related" className="text-4xl md:text-5xl">{site.coordinates ? 'Nearby' : `Also in ${site.region === 'N/A' ? 'this group' : site.region}`}</h2>
                        {related.length < 3 ? (
                            <ul className="mt-6 divide-y divide-line border-y border-line">
                                {related.map(({ site: other }) => (
                                    <li key={other.id}><Link to={`/locations/${other.id}`} className="block hover:text-sindoor"><SiteRow site={other} /></Link></li>
                                ))}
                            </ul>
                        ) : (
                            // Two to a row on a phone, where an odd one out leads across the full width
                            <ul className={`mt-6 grid grid-cols-2 gap-x-4 gap-y-7 ${related.length === 4 ? 'md:grid-cols-4' : `[&>:first-child]:col-span-2 md:[&>:first-child]:col-span-1 ${related.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-5'}`}`}>
                                {related.map(({ site: other, km }) => (
                                    <li key={other.id}>
                                        <Link to={`/locations/${other.id}`} className="group block leading-tight">
                                            <MonumentTile type={other.categories[0]} className="h-40 group-hover:bg-turmeric transition-colors" />
                                            <span className="block mt-3 font-display font-semibold text-xl leading-tight break-words group-hover:text-sindoor">{other.name}</span>
                                            <span className="block mt-1 text-mute">{other.type}</span>
                                            <span className="block text-mute tabular-nums">{km === null ? other.entry_no : `${distance(km)} away`}</span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                )}

                <nav aria-label="Previous and next site" className="mt-12 flex justify-between gap-6 print:hidden">
                    {previous ? <Link to={`/locations/${previous.id}`} className="flex items-center gap-2 min-w-0 min-h-11 font-semibold hover:text-sindoor"><ArrowLeft className="w-5 h-5 shrink-0" aria-hidden="true" /><span className="truncate">{previous.name}</span></Link> : <span />}
                    {next && <Link to={`/locations/${next.id}`} className="flex items-center gap-2 min-w-0 min-h-11 font-semibold hover:text-sindoor"><span className="truncate">{next.name}</span><ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" /></Link>}
                </nav>

                <footer className="hidden print:block border-t border-line mt-8 pt-4 text-sm">
                    <p className="font-semibold">Cite as</p>
                    <p>{siteCitation(site)}</p>
                    <p className="mt-2">Licence: {project.licence}.</p>
                </footer>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
};

const LocationDetailsPage = () => {
    const { id } = useParams();
    const { locations, loading } = useLocations();
    const site = locations.find(other => other.id === id);

    if (site) return <Record key={site.id} site={site} locations={locations} />;
    if (loading) return <p className="min-h-screen flex items-center justify-center text-mute" role="status">Loading</p>;
    return (
        <PageShell title="Site not found" intro="No record has this address. Every site in the atlas is on the browse page.">
            <Link to="/browse" className="btn">Browse the sites</Link>
        </PageShell>
    );
};

export default LocationDetailsPage;
