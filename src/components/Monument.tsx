import type { ReactNode } from 'react';

// Drawings of the site types, for large sizes. They show a kind of monument, not a particular site.
// One light, from the left: lit stone, stone, shadow. Every drawing stands on y = 150.
const LIT = '#EFE7D6';
const STONE = '#CDC1AB';
const SHADE = '#9A8C78';
const DARK = '#3A2F2A';
const RED = '#C4301C';
const DEEP_RED = '#8E2315';
const GOLD = '#F0B32E';
const WHITE = '#FBFAF6';
const SNOW_SHADE = '#C5CFD3';

const DRAWINGS: Record<string, ReactNode> = {
    Pillar: <>
        <path fill={STONE} d="M36 138h48v12H36zM42 128h36v10H42z" /><path fill={SHADE} d="M66 138h18v12H66zM64 128h14v10H64z" />
        <path fill={LIT} d="M48 40h24v88H48z" /><path fill={STONE} d="M56 40h16v88H56z" /><path fill={SHADE} d="M65 40h7v88h-7z" />
        <path fill={STONE} d="M43 32h34v8H43z" /><path fill={SHADE} d="M65 32h12v8H65z" /><path fill={LIT} d="M43 32h34v2H43z" />
        <path fill={STONE} d="M48 32c0-9 5-14 12-18 7 4 12 9 12 18z" /><path fill={SHADE} d="M60 14c7 4 12 9 12 18h-9c1-7 0-13-3-18z" />
        <path fill="none" stroke={SHADE} strokeWidth="2" d="M48 52h24M48 112h24" /><path fill={RED} d="M55 60h10v8c0 6-10 6-10 0z" />
        <path fill="none" stroke={SHADE} strokeWidth="1.5" d="M53 80h14M53 86h14M53 92h11M53 98h14" />
    </>,
    Stele: <>
        <path fill={SHADE} d="M36 144V58c0-22 12-36 28-36s26 14 26 36v86z" />
        <path fill={STONE} d="M30 144V58c0-22 12-36 27-36s27 14 27 36v86z" /><path fill={LIT} d="M36 138V60c0-18 9-31 21-31s21 13 21 31v78z" />
        <path fill={SHADE} d="M57 38c1 5 1 6 3 9 6 2 9 6 9 12H45c0-6 3-10 9-12 2-3 2-4 3-9zM42 59h30v4H42z" /><circle cx="57" cy="76" r="4" fill={RED} />
        <path fill="none" stroke={SHADE} strokeWidth="2" d="M43 86h28M43 94h28M43 102h22M43 110h28M43 118h25M43 126h14" />
        <path fill={STONE} d="M20 142h76v8H20z" /><path fill={SHADE} d="M70 142h26v8H70z" />
    </>,
    Inscription: <>
        <path fill={SHADE} d="m14 150 10-34 22-10h40l20 14 6 30z" /><path fill={STONE} d="m14 150 10-34 22-10h16l-8 44z" />
        <path fill="#7C3B1F" d="m25 52 76-12 6 62-76 12z" /><path fill="#C8743F" d="m21 48 76-12 6 62-76 12z" /><path fill="#E19A62" d="m21 48 76-12 .5 5-76 12z" />
        <path fill="none" stroke="#7C3B1F" strokeWidth="2.200" d="m32 62 56-9M33 71l56-9M34 80l56-9M35 89l56-9M36 98l33-5" /><circle cx="59" cy="48" r="3" fill="#7C3B1F" />
    </>,
    Deval: <>
        <path fill={STONE} d="M18 140h84v10H18zM26 130h68v10H26z" /><path fill={SHADE} d="M74 140h28v10H74zM70 130h24v10H70z" />
        <path fill={LIT} d="M32 130V92c0-34 12-52 28-66 16 14 28 32 28 66v38z" /><path fill={STONE} d="M50 130c2-50 0-70 10-104 16 14 28 32 28 66v38z" /><path fill={SHADE} d="M72 130c2-46-1-72-12-104 16 14 28 32 28 66v38z" />
        <path fill="none" stroke={SHADE} strokeWidth="1.600" d="M33 92h54M34 80h52M37 68h46M41 56h38M47 44h26" /><path fill={STONE} d="M50 20h20v7H50z" /><path fill={GOLD} d="M56 20c-1-6 2-8 4-15 2 7 5 9 4 15z" />
        <path fill={STONE} d="M46 98h28v32H46z" /><path fill={DARK} d="M51 104h18v26H51z" /><path fill={RED} d="M46 98h28v3H46z" />
    </>,
    Temple: <>
        <path fill={STONE} d="M12 142h96v8H12zM20 134h80v8H20z" /><path fill={SHADE} d="M80 142h28v8H80zM76 134h24v8H76z" />
        <path fill="#B5482E" d="M32 98h56v36H32z" /><path fill={DEEP_RED} d="M68 98h20v36H68z" /><path fill={DARK} d="M50 108h20v26H50z" /><path fill={GOLD} d="M48 105h24v3H48z" />
        <path fill="#5B3427" d="M8 100 34 76h52l26 24z" /><path fill="#7B4A36" d="M8 100 34 76h30l-6 24z" /><path fill={GOLD} d="M8 99h104v3H8z" />
        <path fill="#B5482E" d="M42 58h36v18H42z" /><path fill={DEEP_RED} d="M64 58h14v18H64z" /><path fill="#5B3427" d="M24 60 50 34h20l26 26z" /><path fill="#7B4A36" d="M24 60 50 34h12l-4 26z" /><path fill={GOLD} d="M24 59h72v3H24zM54 34c0-6 4-8 6-18 2 10 6 12 6 18z" />
    </>,
    Stupa: <>
        <path fill={WHITE} d="M10 140h100v10H10zM20 130h80v10H20z" /><path fill={SNOW_SHADE} d="M76 140h34v10H76zM72 130h28v10H72z" />
        <path fill={WHITE} d="M24 130c0-34 14-52 36-52s36 18 36 52z" /><path fill={SNOW_SHADE} d="M62 78c21 1 34 19 34 52H76c4-22 0-40-14-52z" />
        <path fill={GOLD} d="M24.500 122h71v4h-71z" /><path fill={WHITE} d="M46 62h28v17H46z" /><path fill={SNOW_SHADE} d="M64 62h10v17H64z" /><path fill={RED} d="M44 60h32v4H44z" />
        <path fill={GOLD} d="m48 60 9-36h6l9 36z" /><path fill="#C98714" d="m62 24 1 0 9 36h-9z" /><path fill="none" stroke="#C98714" strokeWidth="1.500" d="M50 53h20M51 47h18M53 41h14M54 35h12M56 29h8" /><path fill={GOLD} d="M52 21h16v3H52zM57 21l3-11 3 11z" />
    </>,
    Fountain: <>
        <path fill={STONE} d="M12 58h96v80H12z" /><path fill={LIT} d="M12 58h96v6H12z" /><path fill={SHADE} d="M92 64h16v74H92zM6 48h108v10H6z" /><path fill={LIT} d="M6 48h108v3H6z" />
        <path fill="none" stroke={SHADE} strokeWidth="1.500" d="M12 80h80M12 98h80M12 116h80M32 64v16M70 64v16M22 80v18M84 80v18M32 98v18M74 98v18" />
        <path fill={SHADE} d="M38 74h40v44H38z" /><path fill={DARK} d="M42 78h32v40H42z" /><path fill={STONE} d="M50 88h16v8c0 4-16 4-16 0z" /><path fill={LIT} d="M50 88h16v3H50z" />
        <path fill="#A9DCE0" d="M55 98h6v38h-6z" /><path fill={STONE} d="M4 134h112v16H4z" /><path fill="#3E9CA8" d="M12 132h96v7H12z" /><path fill="#A9DCE0" d="M42 133h32v3H42z" />
    </>,
    'Fort / Palace': <>
        <path fill={STONE} d="M28 78h64v72H28z" /><path fill={SHADE} d="M74 78h18v72H74zM28 70h10v10H28zM46 70h10v10H46zM64 70h10v10H64zM82 70h10v10H82z" />
        <path fill={LIT} d="M6 60h28v90H6z" /><path fill={SHADE} d="M24 60h10v90H24z" /><path fill={LIT} d="M4 48h8v12H4zM16 48h8v12h-8zM28 48h8v12h-8zM4 58h32v5H4z" />
        <path fill={STONE} d="M86 60h28v90H86z" /><path fill={SHADE} d="M102 60h12v90h-12z" /><path fill={STONE} d="M84 48h8v12h-8zM96 48h8v12h-8zM108 48h8v12h-8zM84 58h32v5H84z" />
        <path fill={DARK} d="M46 150v-32c0-18 28-18 28 0v32zM14 78h6v14h-6zM94 78h6v14h-6z" /><path fill="none" stroke={SHADE} strokeWidth="1.500" d="M6 104h18M6 124h18M38 96h36" />
        <path stroke={DARK} strokeWidth="2" d="M20 48V22" /><path fill={RED} d="M21 22 40 29 21 36z" />
    </>,
    'Monastery / Vihara': <>
        <path fill={WHITE} d="M10 74h100v76H10z" /><path fill={SNOW_SHADE} d="M82 74h28v76H82z" /><path fill={DEEP_RED} d="M8 64h104v13H8z" /><path fill={RED} d="M8 64h74v13H8z" /><path fill={GOLD} d="M8 62h104v3H8z" />
        <path fill={WHITE} d="M38 40h44v22H38z" /><path fill={SNOW_SHADE} d="M70 40h12v22H70z" /><path fill={RED} d="M36 34h48v8H36z" /><path fill={GOLD} d="M55 34c0-6 3-7 5-14 2 7 5 8 5 14zM18 62v-9h5v9zM97 62v-9h5v9z" />
        <path fill={DARK} d="M20 88h13v18H20zM42 88h13v18H42zM64 88h13v18H64zM88 88h13v18H88zM48 120h24v30H48zM53 46h14v12H53z" /><path fill={RED} d="M18 85h17v4H18zM40 85h17v4H40zM62 85h17v4H62zM86 85h17v4H86zM45 116h30v5H45z" />
    </>,
    Sculpture: <>
        <path fill={STONE} d="M18 134h84v16H18z" /><path fill={SHADE} d="M76 134h26v16H76z" /><path fill={LIT} d="M18 134h84v3H18z" />
        <path fill={SHADE} d="M24 134V66c0-26 16-42 36-42s36 16 36 42v68z" /><path fill={LIT} d="M22 134c-4-14 10-20 26-22h24c16 2 30 8 26 22z" /><path fill={STONE} d="M60 112h12c16 2 30 8 26 22H60z" />
        <path fill={LIT} d="M38 114c-2-24 2-38 14-42h16c12 4 16 18 14 42z" /><path fill={STONE} d="M62 72h6c12 4 16 18 14 42H60z" /><path fill={SHADE} d="m46 74 36 26-1 7-38-26z" />
        <ellipse cx="60" cy="56" rx="13" ry="16" fill={LIT} /><path fill={STONE} d="M62 40c7 1 11 8 11 16s-4 15-11 16c4-10 4-22 0-32z" /><path fill={SHADE} d="M47 52c0-12 5-18 13-18s13 6 13 18c-6-7-20-7-26 0zM54 36c0-8 12-8 12 0z" /><circle cx="59" cy="53" r="2" fill={RED} />
        <path fill="none" stroke={SHADE} strokeWidth="1.500" d="M52 58h5M63 58h5M56 65h7M48 118q12 6 24 0" />
    </>,
    Remains: <>
        <path fill={LIT} d="M22 60 36 52l8 6v84H22z" /><path fill={SHADE} d="m36 52 8 6v84h-9z" /><path fill={STONE} d="M16 138h36v12H16z" /><path fill={SHADE} d="M42 138h10v12H42z" />
        <path fill={LIT} d="m60 104 9-6 11 8v36H60z" /><path fill={SHADE} d="m69 98 11 8v36h-9z" /><path fill={STONE} d="M55 138h30v12H55z" /><path fill={SHADE} d="M77 138h8v12h-8z" />
        <path fill={STONE} d="m84 150 4-17 24-5 6 16-4 6z" /><path fill={LIT} d="m88 133 24-5 1 6-23 6z" /><path fill={SHADE} d="m2 150 4-10 10 2 2 8z" />
        <path fill="none" stroke="#6E8F5A" strokeWidth="3" strokeLinecap="round" d="M52 150q-1-8-5-11M54 150q0-9 3-13M90 150q-2-6-5-8" />
    </>,
    Other: <>
        <path fill={STONE} d="M10 138h100v12H10z" /><path fill={SHADE} d="M80 138h30v12H80z" /><path fill={DARK} d="M22 92h76v46H22z" /><path fill={SHADE} d="M22 124h76v14H22z" />
        <path fill={LIT} d="M20 90h8v48h-8zM45 90h8v48h-8z" /><path fill={STONE} d="M69 90h8v48h-8zM92 90h8v48h-8z" /><path fill="#6D737A" d="M4 92 30 58h60l26 34z" /><path fill="#8F979E" d="M4 92 30 58h36l-6 34z" /><path fill="#4A4F55" d="M4 91h112v4H4z" />
        <path fill="none" stroke="#6D737A" strokeWidth="1.500" d="M12 82h48M20 71h42" />
    </>,
};

export const Monument = ({ type, className = '' }: { type: string | undefined; className?: string }) => (
    <svg viewBox="0 0 120 150" className={className} aria-hidden="true" focusable="false">{DRAWINGS[type ?? 'Other'] ?? DRAWINGS.Other}</svg>
);

// A drawing at list size. The tile keeps the white monuments visible on a white page.
export const MonumentTile = ({ type, className = 'w-14 h-14' }: { type: string | undefined; className?: string }) => (
    <span className={`shrink-0 flex items-end justify-center bg-valley ${className}`}>
        <Monument type={type} className="h-[88%]" />
    </span>
);
