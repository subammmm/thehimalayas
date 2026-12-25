import { Link } from 'react-router-dom';
import { PageShell } from '../components/PageShell';
import { useLocations } from '../hooks/useLocations';
import project from '../data/project.json';

const AboutPage = () => {
    const { locations } = useLocations();
    const mapped = locations.filter(site => site.coordinates).length;

    return (
        <PageShell title="About" heading="About the atlas" intro="A digital atlas of historical sites of the Khasa Malla kingdom (12th to 14th century) across western Nepal, India and Tibet.">
            <div className="grid md:grid-cols-[1fr_20rem] gap-14">
                <div className="space-y-5 text-lg max-w-[62ch]">
                    <p>
                        It records {locations.length} sites: pillars, steles, devals, stupas, temples, fountains and inscriptions.
                        Of these, {mapped} have recorded coordinates and appear on the <Link to="/map" className="link">map</Link>. The
                        others are listed with the information available on the <Link to="/browse" className="link">browse page</Link>.
                    </p>
                    <p>
                        Each record keeps its field notes, and most name the source they draw on. Records carry the date of the site visit
                        where there was one. The monuments themselves are not individually dated in the dataset, so the atlas does not
                        present a timeline.
                    </p>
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
