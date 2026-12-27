import { useState } from 'react';
import { Copy, Download } from 'lucide-react';
import { PageShell, Section } from '../components/PageShell';
import { useLocations } from '../hooks/useLocations';
import { countBy, mapUrl } from '../lib/sites';
import { datasetCitation, datumLabel } from '../lib/citation';
import project from '../data/project.json';
import type { HistoricalSite } from '../types';

// Files written to public/data/ by scripts/build-sites-json.py
const DOWNLOADS = [
    ['sites.geojson', 'GeoJSON', 'FeatureCollection, one feature per site. Sites without coordinates have a null geometry.'],
    ['sites.csv', 'CSV', 'One row per site, UTF-8, with a header row.'],
    ['sites.json', 'JSON', 'An array of site records with the same fields as the CSV.'],
    ['datapackage.json', 'Data package', 'Frictionless Data descriptor: the files above and the type of every CSV column.'],
];

// Read-only map for other websites; the page behind it is EmbedPage.
const EmbedCode = ({ locations }: { locations: HistoricalSite[] }) => {
    const [district, setDistrict] = useState('');
    const [type, setType] = useState('');
    const [copied, setCopied] = useState(false);
    const path = mapUrl({ districts: district ? [district] : [], types: type ? [type] : [] }).replace('/map', '/embed');
    const code = `<iframe src="${project.siteUrl}${path.replace(/&/g, '&amp;')}" title="${project.datasetTitle}: map" width="100%" height="480" style="border:0" loading="lazy"></iframe>`;
    const select = (label: string, value: string, onChange: (value: string) => void, options: [string, number][]) => (
        <label className="text-mute">
            {label}{' '}
            <select value={value} onChange={e => onChange(e.target.value)} className="field ml-1">
                <option value="">All</option>
                {options.map(([option, count]) => <option key={option} value={option}>{option} ({count})</option>)}
            </select>
        </label>
    );
    const mapped = locations.filter(site => site.coordinates);

    return (
        <Section id="embed" title="Embed the map">
            <p className="max-w-3xl mb-4">
                A read-only map of the sites with coordinates, for use on another website. It carries a credit and a link back to this atlas.
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 mb-3">
                {select('District', district, setDistrict, countBy(mapped, site => [site.region]))}
                {select('Type', type, setType, countBy(mapped, site => site.categories))}
            </div>
            <p className="bg-sheet border border-line p-4 text-[15px] select-all break-all">{code}</p>
            <button
                onClick={async () => {
                    await navigator.clipboard.writeText(code);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                }}
                className="mt-3 inline-flex items-center gap-2 font-semibold link"
            >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span aria-live="polite">{copied ? 'Copied' : 'Copy embed code'}</span>
            </button>
        </Section>
    );
};

const DataPage = () => {
    const { locations } = useLocations();
    const mapped = locations.filter(site => site.coordinates).length;

    return (
        <PageShell title="Data" heading="Take the data" intro={<>The full dataset behind this atlas: {locations.length} sites, {mapped} with coordinates and {locations.length - mapped} without.</>}>
            <div className="space-y-16 md:space-y-20">
            <Section id="downloads" title="Downloads">
                <ul className="grid gap-4 md:grid-cols-2">
                    {DOWNLOADS.map(([file, label, note]) => (
                        <li key={file} className="flex">
                            <a href={`/data/${file}`} download className="group flex-1 bg-stone p-5 md:p-6 hover:bg-deep hover:text-white transition-colors">
                                <span className="flex items-center justify-between gap-3 font-display font-semibold text-2xl leading-tight">{label}<Download className="w-6 h-6 shrink-0" aria-hidden="true" /></span>
                                <span className="block font-semibold">{file}</span>
                                <span className="block mt-2 text-mute group-hover:text-white">{note}</span>
                            </a>
                        </li>
                    ))}
                </ul>
                <p className="text-mute mt-4 max-w-3xl">
                    For Wikimedia projects, the repository holds draft exports for manual review (a Wikidata QuickStatements batch and
                    a Commons description sheet): <a href={`${project.repository}/tree/main/exports`} className="link">exports/</a>.
                    Nothing is uploaded automatically.
                </p>
            </Section>

            <Section id="licence" title="Author, licence and datum">
                {/* The values and their TODO notes live in src/data/project.json. */}
                <dl className="space-y-1">
                    <div><dt className="inline text-mute">Author: </dt><dd className="inline">{project.author}</dd></div>
                    <div><dt className="inline text-mute">Licence: </dt><dd className="inline">{project.licence}</dd></div>
                    <div><dt className="inline text-mute">Coordinate datum: </dt><dd className="inline">{datumLabel}</dd></div>
                </dl>
                <p className="text-mute mt-3 max-w-3xl">
                    These three entries are provisional until the author confirms them. Until a licence is named, please ask before reusing the data.
                </p>
                <p className="text-mute mt-3 max-w-3xl">
                    The photographs are not part of this. Each belongs to its photographer and has its own licence, shown under the photo and listed
                    in the images field of the JSON files.
                </p>
            </Section>

            <Section id="citation" title="Suggested citation">
                <p className="bg-sheet border border-line p-4 text-[15px] select-all break-words">
                    {datasetCitation()}
                </p>
                <p className="text-mute mt-3">
                    Machine-readable: <a href={`${project.repository}/blob/main/CITATION.cff`} className="link">CITATION.cff</a> in the repository.
                </p>
            </Section>

            <EmbedCode locations={locations} />

            <Section id="dictionary" title="Data dictionary">
                <dl className="divide-y divide-line border-y border-line">
                    {project.fields.map(({ name, description }) => (
                        <div key={name} className="py-3 md:grid md:grid-cols-4 md:gap-6">
                            <dt className="font-semibold break-words">{name}</dt>
                            <dd className="md:col-span-3">{description}</dd>
                        </div>
                    ))}
                </dl>
            </Section>

            <Section id="notes" title="Notes on the data">
                <ul className="list-disc pl-5 space-y-2 max-w-3xl">
                    <li>Records are transcribed from the project documentation. Descriptions and sources are published as recorded.</li>
                    <li>The monuments are not individually dated in the dataset, so the atlas does not offer a timeline.</li>
                    <li>Two pairs of records share the same coordinates (N.D.D.120 and N.D.D.125; N.D.D.126 and N.D.D.127). Each record carries a "possibly related" cross-reference to the other; none are merged. The map draws them about 30 m apart so both can be selected; the data files keep the recorded values.</li>
                    <li>No photographs of the sites have been published yet, so the atlas shows none.</li>
                    <li>Coordinate datum: {datumLabel}.</li>
                </ul>
            </Section>
            </div>
        </PageShell>
    );
};

export default DataPage;
