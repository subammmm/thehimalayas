import type { HistoricalSite, SiteImage } from '../../types';
import { Monument } from '../Monument';

const Credit = ({ image }: { image: SiteImage }) => (
    <figcaption className="mt-2 text-sm leading-relaxed text-mute">
        <span className="block text-base text-ink">{image.caption}</span>
        Photo: {image.credit}, <a href={image.licence_url} className="link" target="_blank" rel="noopener noreferrer">{image.licence}</a>,
        resized. <a href={image.source} className="link" target="_blank" rel="noopener noreferrer">Original photo</a>
    </figcaption>
);

// The site's first photograph, or, while none is published, the drawing for its type.
// Never a stand-in picture of somewhere else.
export const SitePhoto = ({ site, className = '' }: { site: HistoricalSite; className?: string }) => {
    const image = site.images[0];
    return image ? (
        <figure>
            <img src={image.src} alt={image.alt} width={image.width} height={image.height} className={`w-full object-cover ${className}`} />
            <div className="px-5"><Credit image={image} /></div>
        </figure>
    ) : (
        <div className={`flex items-end justify-center bg-valley pt-6 ${className}`}>
            <Monument type={site.categories[0]} className="h-full w-auto" />
        </div>
    );
};

// Every photograph of a site, uncropped and never enlarged. Side by side they share one height.
export const SiteGallery = ({ images }: { images: SiteImage[] }) => (
    <section aria-label="Photographs" className="max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-14 flex flex-col md:flex-row md:items-start gap-x-4 gap-y-8 print:pt-4">
        {images.map(image => (
            <figure key={image.src} className="min-w-0 w-full print:max-w-xs" style={{ flex: `${image.width / image.height} 1 0%`, maxWidth: Math.min(image.width, 960) }}>
                <img src={image.src} alt={image.alt} width={image.width} height={image.height} className="w-full h-auto" />
                <Credit image={image} />
            </figure>
        ))}
    </section>
);
