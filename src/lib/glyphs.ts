// One line drawing per site category: 24 x 24, stroked. The same drawings are used in the pages,
// on the 2D map and in the 3D view, so a site type looks the same everywhere without relying on colour.
export const GLYPHS: Record<string, string> = {
    Pillar: 'M7 21h10M8.5 21v-2.2h7V21M10 18.8V7.5h4v11.3M8.8 7.5h6.4M9.4 7.5V5.6h5.2v1.9M10.4 5.6a1.6 1.8 0 0 1 3.2 0M10 10.2h4M10 16.2h4M12 12v2.4',
    Stele: 'M6.5 21V8.5a5.5 5.5 0 0 1 11 0V21M4.5 21h15M12 5.6a1.7 1.7 0 1 1 0 3.4 1.7 1.7 0 0 1 0-3.4M9.3 11.6h5.4M9.3 14.2h5.4M9.3 16.8h5.4',
    Inscription: 'M4 5.5h16v13H4zM7 9h10M7 12h10M7 15h6',
    Deval: 'M6 21v-8c0-5 3-7.8 6-9.5 3 1.7 6 4.5 6 9.500v8M4 21h16M10 21v-4.500h4V21M6 13h12M7.3 9.3h9.400M12 3.500V2',
    Temple: 'M7 7.500h10L14 4h-4zM9 7.500V10M15 7.500V10M4 13.500h16L16.5 10h-9zM6.5 13.500V21M17.5 13.500V21M4 21h16M10.5 21v-4.500h3V21M12 4V2',
    Stupa: 'M4 21h16M5.5 21v-2.500h13V21M6.5 18.500a5.5 6.5 0 0 1 11 0M10 12.400V10h4v2.400M10.8 10L12 3l1.2 7',
    Fountain: 'M4.5 21V6h15v15M3 6h18M3 21h18M8 10.500h5a2 2 0 0 1 2 2M15 14.800v1.200M15 18v1',
    'Fort / Palace': 'M4 21V8h3v2.500h3.500V8h3v2.500H17V8h3v13M3 21h18M10 21v-4a2 2 0 0 1 4 0v4',
    'Monastery / Vihara': 'M4.5 21V11h15v10M3 11l3-4h12l3 4M3 21h18M8 14.500v2.500M16 14.500v2.500M10.5 21v-5h3v5M9.5 7V4.500h5V7',
    Sculpture: 'M12 3a2.6 2.6 0 1 1 0 5.200A2.6 2.6 0 0 1 12 3zM6.5 18c0-5 2-7.5 5.5-7.500s5.5 2.5 5.5 7.500M5 18h14v3H5z',
    Remains: 'M3.5 21h17M6 21V11l2.5 2L10 10v11M13.5 21v-4H19v4M15 17l1-2.500h3',
    Other: 'M12 4l7 8-7 8-7-8z',
};

// What each type is, for readers who do not know the terms.
export const TYPE_NOTES: Record<string, string> = {
    Pillar: 'Free-standing stone shafts, some carved, many in groups.',
    Stele: 'Upright inscribed or carved slabs.',
    Inscription: 'Writing on stone, copper or gold plate.',
    Deval: 'Small stone temples, often built in clusters.',
    Temple: 'Shrines and temple complexes.',
    Stupa: 'Solid Buddhist monuments.',
    Fountain: 'Stone water spouts and spring houses.',
    'Fort / Palace': 'Seats of power and their ruins.',
    'Monastery / Vihara': 'Buddhist monasteries.',
    Sculpture: 'Carved stones and figures.',
    Remains: 'Foundations, scattered stones and mounds.',
    Other: 'Museums, pavilions and water receptacles.',
};

export const glyphPath = (category: string | undefined) => GLYPHS[category ?? 'Other'] ?? GLYPHS.Other;

// A map marker as SVG markup: the drawing on a round tile.
export function markerSvg(category: string | undefined, { fill = '#F6F8F7', stroke = '#14262E', size = 28 } = {}): string {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="-5 -5 34 34" fill="none"><circle cx="12" cy="12" r="15.5" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/><path d="${glyphPath(category)}" stroke="${fill === '#F6F8F7' ? stroke : '#fff'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
