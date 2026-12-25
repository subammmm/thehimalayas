import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { SiteRow } from '../components/SiteRow';
import { useLocations } from '../hooks/useLocations';
import { countBy, districtLabel, mapUrl, matchesFilters } from '../lib/sites';

// Every site as a plain list, grouped by district or by type. ?by=type selects the grouping.
const BrowsePage = () => {
    const { locations } = useLocations();
    const [params, setParams] = useSearchParams();
    const [query, setQuery] = useState('');
    const found = locations.filter(site => matchesFilters(site, { query, types: [], districts: [] }));
    const byType = params.get('by') === 'type';
    const groups = countBy(found, site => byType ? site.categories : [site.region]);
    const label = (group: string) => byType ? group : districtLabel(group);

    return (
        <PageShell
            title="Browse"
            heading={`All ${locations.length} sites`}
            intro={byType ? 'A site with several features is listed under each type.' : 'Including the ones without coordinates, which the map cannot show.'}
        >
            <div className="md:grid md:grid-cols-[13rem_1fr] md:gap-14">
                {/* "contents" on a phone, so that the group links can stick for the length of the list */}
                <div className="contents md:block md:sticky md:top-6 self-start">
                    <input type="search" value={query} onChange={e => setQuery(e.target.value)} aria-label="Search sites" placeholder="Place, district or type" className="field w-full mb-3" />
                    <div role="group" aria-label="Group by" className="grid grid-cols-2 border border-ink">
                        {(['district', 'type'] as const).map(by => {
                            const on = byType === (by === 'type');
                            return (
                                <button key={by} onClick={() => setParams(by === 'type' ? { by } : {}, { replace: true })} aria-pressed={on} className={`min-h-11 font-semibold ${on ? 'bg-ink text-white' : 'hover:bg-stone'}`}>
                                    {by === 'type' ? 'Type' : 'District'}
                                </button>
                            );
                        })}
                    </div>
                    <nav aria-label="Groups" className="sticky top-0 z-10 -mx-5 px-5 my-4 flex gap-x-5 overflow-x-auto bg-white border-b border-line md:static md:mx-0 md:px-0 md:mb-0 md:block md:border-0">
                        {groups.map(([group, count]) => (
                            <a key={group} href={`#${encodeURIComponent(group)}`} className="flex shrink-0 items-center justify-between gap-2 min-h-11 md:min-h-0 md:py-1.5 leading-tight whitespace-nowrap md:whitespace-normal hover:text-sindoor focus-visible:-outline-offset-2">
                                {label(group)} <span className="tabular-nums text-mute">{count}</span>
                            </a>
                        ))}
                    </nav>
                </div>

                <div className="pt-4 md:pt-0">
                    <p role="status" className={found.length > 0 ? 'sr-only' : 'text-lg'}>
                        {found.length > 0 ? `${found.length} sites` : 'No sites match. Try a shorter search, or a place such as Dullu or Jumla.'}
                    </p>
                    <div className="space-y-14">
                        {groups.map(([group, count]) => (
                            <section key={group} id={encodeURIComponent(group)} aria-label={label(group)} className="scroll-mt-16 md:scroll-mt-6">
                                <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-ink pb-2">
                                    <h2 className="text-4xl md:text-5xl">{label(group)} <span className="font-medium text-mute">{count}</span></h2>
                                    <Link to={mapUrl({ query: query.trim(), ...(byType ? { types: [group] } : { districts: [group] }) })} className="link">Show on map</Link>
                                </div>
                                <ul className="grid lg:grid-cols-2 gap-x-10">
                                    {found.filter(site => byType ? site.categories.includes(group) : site.region === group).map(site => (
                                        <li key={site.id} className="border-b border-line">
                                            <Link to={`/locations/${site.id}`} className="block hover:text-sindoor">
                                                <SiteRow site={site} type={byType ? group : undefined} note={byType ? districtLabel(site.region) : site.type} />
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        ))}
                    </div>
                </div>
            </div>
        </PageShell>
    );
};

export default BrowsePage;
