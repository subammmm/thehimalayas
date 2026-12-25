import type { HistoricalSite } from '../../types';
import { Monument } from '../Monument';

// The site's first photograph, or, while none is published, the drawing for its type.
// Never a stand-in picture of somewhere else.
export const SitePhoto = ({ site, className = '' }: { site: HistoricalSite; className?: string }) => {
    const image = site.images[0];
    return image ? (
        <figure className={`relative ${className}`}>
            <img src={image.src} alt={image.alt} className="w-full h-full object-cover" />
            <figcaption className="absolute bottom-0 left-0 px-2 py-0.5 bg-ink/80 text-xs text-white">{image.credit}, {image.licence}</figcaption>
        </figure>
    ) : (
        <div className={`flex items-end justify-center bg-valley pt-6 ${className}`}>
            <Monument type={site.categories[0]} className="h-full w-auto" />
        </div>
    );
};
