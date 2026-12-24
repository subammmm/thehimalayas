import { glyphPath } from '../lib/glyphs';

export const Glyph = ({ type, className = 'w-6 h-6', strokeWidth = 1.5 }: { type: string | undefined; className?: string; strokeWidth?: number }) => (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={glyphPath(type)} />
    </svg>
);
