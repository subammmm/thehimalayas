import type { HistoricalSite } from '../../types';
import { Glyph } from '../Glyph';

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
        <div className={`flex items-center justify-center bg-valley ${className}`}>
            <Glyph type={site.categories[0]} strokeWidth={0.5} className="h-[78%] w-auto" />
        </div>
    );
};
