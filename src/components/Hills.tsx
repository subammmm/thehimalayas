import type { CSSProperties } from 'react';
import type { HistoricalSite } from '../types';
import { RELIEF_RATIO, reliefPosition } from '../lib/relief';

// The relief map behind a page title.
export const ReliefTexture = () => (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden print:hidden">
        <img
            src="/images/relief-1200.webp"
            srcSet="/images/relief-1200.webp 1200w, /images/relief-2400.webp 2400w"
            sizes="100vw"
            alt=""
            className="absolute inset-0 w-full h-full object-cover object-[70%_30%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,#0F424D_20%,#0F424Dd9_55%,#0F424D80)]" />
    </div>
);

// The hills around one site, with the site marked. The sheet is slid so the site sits right of the
// title, or below it on a phone, and never past its own edge. Sizes are in units of the frame.
export const SiteHills = ({ site }: { site: HistoricalSite }) => {
    const point = site.coordinates && reliefPosition(site.coordinates);
    if (!point) return null;
    return (
        <div className="site-hills absolute inset-0 -z-10 overflow-hidden print:hidden" style={{ '--x': point.x, '--y': point.y, '--ratio': RELIEF_RATIO } as CSSProperties} role="img" aria-label={`Relief map of the hills around ${site.name}`}>
            <img src="/images/relief-2400.webp" alt="" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,#0F424D_calc(100%-58vw),#0F424D00_calc(100%-36vw))] md:bg-[linear-gradient(90deg,#0F424D_45%,#0F424De6_63%,#0F424D1a_90%)] xl:bg-[linear-gradient(90deg,#0F424D_22%,#0F424De6_45%,#0F424D1a_72%)]" />
            <div className="absolute inset-x-0 top-0 h-36 bg-[linear-gradient(#0F424D_45%,#0F424D00)]" />
            <span className="site-dot" />
        </div>
    );
};
