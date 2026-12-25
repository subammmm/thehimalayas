import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { useLocations } from '../hooks/useLocations';
import project from '../data/project.json';

const SOURCES = [
    ['David C. Andolfatto, “The Country of the Hundred and Twenty-Five Thousand Mountains” (thesis abstract), European Bulletin of Himalayan Research 54, 2020', 'https://journals.openedition.org/ebhr/306'],
    ['David C. Andolfatto, “Recent publications on central Himalayan arts and architecture”, European Bulletin of Himalayan Research 55, 2020', 'https://journals.openedition.org/ebhr/247'],
    ['Ian Alsop, “The Metal Sculpture of the Khasa Mallas of West Nepal/West Tibet”, Asianart.com, 2005', 'https://asianart.com/articles/khasa/index.html'],
    ['Christopher Evans and David Gibson, “The Sinja Valley Excavation in 2000 A.D.”, Ancient Nepal 153', 'https://d1i1jdw69xsqx0.cloudfront.net/digitalhimalaya/collections/journals/ancientnepal/pdf/ancient_nepal_153_02.pdf'],
    ['Mohan Prasad Khanal, “An Inscription of Aditya Malla, 1321 A.D.”, Regmi Research Series 4 (8), 1972', 'https://ecommons.cornell.edu/server/api/core/bitstreams/1da30c21-1729-4f29-abb6-f56de8423675/content'],
    ['“Sinja valley”, UNESCO Tentative Lists, submitted 30 January 2008', 'https://whc.unesco.org/en/tentativelists/5263/'],
];

const Cite = ({ n }: { n: number }) => (
    <sup><a href={`#source-${n}`} aria-label={`Source ${n}`} className="link px-0.5">{n}</a></sup>
);

const AboutPage = () => {
    const { locations } = useLocations();
    const mapped = locations.filter(site => site.coordinates).length;

    return (
        <PageShell title="About" heading="About the atlas" intro="A digital atlas of historical sites linked to the Khasa Malla kingdom (12th to 14th century) in western Nepal, with related sites in India and Tibet.">
            <div className="grid md:grid-cols-[1fr_20rem] gap-14">
                <div className="space-y-5 text-lg max-w-[62ch]">
                    <p>
                        It records {locations.length} sites: pillars, steles, devals, stupas, temples, fountains and inscriptions.
                        Of these, {mapped} have recorded coordinates and appear on the <Link to="/map" className="link">map</Link>. The
                        others are listed with the information available on the <Link to="/browse" className="link">browse page</Link>.
                    </p>
                    <p>
                        Most records keep their field notes and name the source they draw on. Records carry the date of the site visit
                        where there was one. Most of the monuments are not dated in the dataset, and some are later than the kingdom,
                        so the atlas does not present a timeline.
                    </p>
                    <h2 className="text-3xl pt-6">The kingdom</h2>
                    <p>
                        The Khasa Malla kingdom was centred on the Karnali basin of western Nepal between the 12th and 14th
                        centuries.<Cite n={1} /> Later inscriptions name its founder as Nagaraja. The first firmly dated king is Krachalla,
                        whose inscription of 1223 records a conquest in Kumaon, now in India.<Cite n={2} /><Cite n={3} /> Sinja, near
                        Jumla, is identified as the summer capital and Dullu, in Dailekh, as the winter one.<Cite n={3} /><Cite n={4} />
                    </p>
                    <p>
                        The kings also appear in Tibetan chronicles, where their kingdom is called Yatse. Some scholars think the
                        family came from Tibet; others disagree.<Cite n={1} /><Cite n={3} /> Between 1287 and 1290 King Jitarimalla attacked
                        the Kathmandu Valley three times.<Cite n={5} /> The kings were strong supporters of Buddhism, and Hindu influence
                        grew later. In the mid-14th century Prithvimalla set up the pillar at Dullu that lists his ancestors.<Cite n={3} />
                    </p>
                    <p>
                        By the end of that century much of the kingdom had broken into smaller states, whose rulers went on building temples
                        and stupas, including some recorded here.<Cite n={2} /> Khasa Malla inscriptions are among the earliest written
                        examples of the Nepali language.<Cite n={3} /> Sinja Valley has been on Nepal’s Tentative List for UNESCO World
                        Heritage since 2008. It is not yet a World Heritage Site.<Cite n={6} />
                    </p>
                    <ol className="list-decimal pl-6 space-y-2 text-base text-mute">
                        {SOURCES.map(([text, url], i) => (
                            <li key={url} id={`source-${i + 1}`} className="scroll-mt-24"><a href={url} target="_blank" rel="noopener noreferrer" className="link">{text}</a></li>
                        ))}
                    </ol>
                    <h2 className="text-3xl pt-6">The drawings</h2>
                    <p>
                        No photographs of the sites have been published yet. Until they are, each record shows a line drawing for
                        its type of site, not a picture of the site itself.
                    </p>
                    <p>
                        The terrain on the home page is drawn from open elevation data (Terrain Tiles on AWS, by Mapzen, from SRTM and other
                        sources). The contour lines are 1,000 metres apart.
                    </p>
                </div>
                <div className="self-start flex flex-col gap-3">
                    <Link to="/map" className="btn">Open the map</Link>
                    <Link to="/data" className="btn-quiet">Download the data</Link>
                    <a href={project.repository} target="_blank" rel="noopener noreferrer" className="btn-quiet">Source on GitHub</a>
                </div>
            </div>
        </PageShell>
    );
};

export default AboutPage;
