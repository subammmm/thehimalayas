import { Link, useSearchParams } from 'react-router-dom';
import { Monument } from '../components/Monument';
import { PageShell } from '../components/PageShell';
import { useLocations } from '../hooks/useLocations';
import { countBy, districtLabel, mapUrl } from '../lib/sites';

// Every site as a plain list, grouped by district or by type. ?by=type selects the grouping.
const BrowsePage = () => {
    const { locations } = useLocations();
    const [params, setParams] = useSearchParams();
    const byType = params.get('by') === 'type';
    const groups = countBy(locations, site => byType ? site.categories : [site.region]);
    const label = (group: string) => byType ? group : districtLabel(group);

    return (
        <PageShell
            title="Browse"
            heading={`All ${locations.length} sites`}
            intro={byType ? 'A site with several features is listed under each type.' : 'Including the ones without coordinates, which the map cannot show.'}
        >
            <div className="grid md:grid-cols-[13rem_1fr] gap-10 md:gap-14">
                <div className="md:sticky md:top-6 self-start">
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
                    <nav aria-label="Groups" className="mt-4 flex flex-wrap gap-x-4 md:block">
                        {groups.map(([group, count]) => (
                            <a key={group} href={`#${encodeURIComponent(group)}`} className="flex justify-between gap-2 py-1.5 leading-tight hover:text-sindoor">
                                {label(group)} <span className="tabular-nums text-mute">{count}</span>
                            </a>
                        ))}
                    </nav>
                </div>

                <div className="space-y-14">
                    {groups.map(([group, count]) => (
                        <section key={group} id={encodeURIComponent(group)} aria-label={label(group)} className="scroll-mt-6">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-2 border-ink pb-2">
                                <h2 className="text-3xl md:text-4xl">{label(group)} <span className="font-medium text-mute">{count}</span></h2>
                                <Link to={mapUrl(byType ? { types: [group] } : { districts: [group] })} className="link">Show on map</Link>
                            </div>
                            <ul className="grid lg:grid-cols-2 gap-x-10">
                                {locations.filter(site => byType ? site.categories.includes(group) : site.region === group).map(site => (
                                    <li key={site.id} className="border-b border-line">
                                        <Link to={`/locations/${site.id}`} className="flex items-center gap-3 py-3 leading-tight hover:text-sindoor">
                                            <Monument type={byType ? group : site.categories[0]} className="w-11 shrink-0" />
                                            <span className="min-w-0">
                                                <span className="block font-semibold text-lg">{site.name}</span>
                                                <span className="block text-[15px] text-mute">{byType ? districtLabel(site.region) : site.type}{site.coordinates ? '' : ' (no coordinates)'}</span>
                                            </span>
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ))}
                </div>
            </div>
        </PageShell>
    );
};

export default BrowsePage;
