import { Link } from 'react-router-dom';
import { MonumentTile } from '../components/Monument';
import { PageShell } from '../components/PageShell';
import { useLocations } from '../hooks/useLocations';
import { countBy, districtLabel, mapUrl } from '../lib/sites';

// One measure per chart, so one colour; every bar carries its label and value as text.
const Bars = ({ rows, label, icon, href }: { rows: [string, number][]; label: (name: string) => string; icon?: boolean; href: (name: string) => string }) => {
    const max = Math.max(...rows.map(([, count]) => count));
    return (
        <ul className="mt-6">
            {rows.map(([name, count]) => (
                <li key={name}>
                    <Link to={href(name)} title={`Show on map: ${label(name)}, ${count} ${count === 1 ? 'site' : 'sites'}`} className="group grid grid-cols-[9.5rem_1fr] md:grid-cols-[12rem_1fr] items-center gap-3 min-h-[3.25rem] leading-tight">
                        <span className="flex items-center gap-3 group-hover:text-sindoor">{icon && <MonumentTile type={name} className="w-10 h-11" />}{label(name)}</span>
                        <span className="flex items-center gap-2">
                            <span className="h-7 rounded-r-[4px] bg-river group-hover:bg-sindoor transition-colors" style={{ width: `${count / max * 88}%` }} />
                            <span className="tabular-nums font-semibold">{count}</span>
                        </span>
                    </Link>
                </li>
            ))}
        </ul>
    );
};

const StatsDashboard = () => {
    const { locations } = useLocations();
    const total = locations.length;
    const coverage: [string, number][] = [
        ['were visited in person, with a date', locations.filter(site => site.visit_date).length],
        ['have coordinates and appear on the map', locations.filter(site => site.coordinates).length],
        ['name the source they draw on', locations.filter(site => site.source).length],
        ['have a published photograph', locations.filter(site => site.images.length > 0).length],
    ];

    return (
        <PageShell title="Numbers" heading="The atlas in numbers" intro="Where the sites are, what they are, and how complete the records are. Select a bar to see those sites on the map.">
            <div className="grid lg:grid-cols-2 gap-16">
                <section aria-labelledby="by-district" className="border-t-2 border-ink pt-6">
                    <h2 id="by-district" className="text-4xl md:text-5xl">Sites by district</h2>
                    <p className="mt-2 text-mute">Tibet, Uttarakhand and Bihar are regions outside Nepal.</p>
                    <Bars rows={countBy(locations, site => [site.region])} label={districtLabel} href={name => mapUrl({ districts: [name] })} />
                </section>
                <section aria-labelledby="by-type" className="border-t-2 border-ink pt-6">
                    <h2 id="by-type" className="text-4xl md:text-5xl">Sites by type</h2>
                    <p className="mt-2 text-mute">A site with several features counts under each type.</p>
                    <Bars rows={countBy(locations, site => site.categories)} label={name => name} icon href={name => mapUrl({ types: [name] })} />
                </section>
            </div>

            <section aria-labelledby="coverage" className="mt-20 bg-stone -mx-5 md:mx-0 px-5 md:px-10 py-10 md:py-12">
                <h2 id="coverage" className="text-4xl md:text-5xl">How complete the records are</h2>
                <dl className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
                    {coverage.map(([label, count]) => (
                        <div key={label} className="flex flex-col-reverse justify-end border-t-4 border-sindoor pt-4">
                            <dt className="text-mute">of {total} {label}</dt>
                            <dd className="font-display font-semibold text-7xl md:text-8xl leading-[0.9] text-river">{count}</dd>
                        </div>
                    ))}
                </dl>
            </section>
        </PageShell>
    );
};

export default StatsDashboard;
