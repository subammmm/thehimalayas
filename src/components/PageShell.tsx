import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ReliefTexture } from './Hills';
import { usePageTitle } from '../hooks/usePageTitle';
import project from '../data/project.json';

const NAV = [['Map', '/map'], ['Browse', '/browse'], ['Numbers', '/atlas'], ['Data', '/data'], ['About', '/about']];

export const Wordmark = () => (
    <Link to="/" className="font-display font-semibold text-2xl leading-none whitespace-nowrap hover:underline decoration-turmeric decoration-[3px] underline-offset-8">
        The Himalayas
    </Link>
);

export const SiteNav = ({ className = '' }: { className?: string }) => (
    <nav aria-label="Main" className={`flex flex-wrap font-semibold ${className}`}>
        {NAV.map(([label, to]) => (
            <NavLink
                key={to}
                to={to}
                className={({ isActive }) => `py-2 border-b-2 ${isActive ? 'border-turmeric' : 'border-transparent hover:border-white/60'}`}
            >
                {label}
            </NavLink>
        ))}
    </nav>
);

// White on the dark field that every page opens with.
export const SiteHeader = ({ className = '' }: { className?: string }) => (
    <header className={`on-dark text-white print:hidden ${className}`}>
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
            <Wordmark />
            <SiteNav className="gap-x-5 md:gap-x-7" />
        </div>
    </header>
);

export const SiteFooter = () => (
    <footer className="on-dark bg-ink text-white/80 print:hidden">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-12 grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
            <div>
                <p className="font-display font-semibold text-4xl text-white">The Himalayas</p>
                <p className="mt-2 max-w-sm">A field atlas of Khasa Malla historical sites. The data is free to download.</p>
            </div>
            <ul className="space-y-1">
                {NAV.map(([label, to]) => <li key={to}><Link to={to} className="hover:text-white hover:underline underline-offset-4">{label}</Link></li>)}
            </ul>
            <div className="space-y-1">
                <p><a href={project.repository} className="hover:text-white hover:underline underline-offset-4">Source on GitHub</a></p>
                <p className="text-sm text-white/60 pt-2">Relief drawn from open elevation data: Terrain Tiles on AWS (Mapzen, SRTM).</p>
            </div>
        </div>
    </footer>
);

// A titled part of a text page: the heading stands beside the text on a wide screen.
export const Section = ({ id, title, children }: { id?: string; title: string; children: ReactNode }) => (
    <section aria-labelledby={id} className="border-t-2 border-ink pt-6 grid lg:grid-cols-[18rem_minmax(0,1fr)] gap-x-14 gap-y-4 print:border-t print:pt-3 print:gap-y-1">
        <h2 id={id} className="text-4xl md:text-5xl print:text-2xl">{title}</h2>
        <div className="min-w-0">{children}</div>
    </section>
);

// Header, title and footer shared by the text pages.
export const PageShell = ({ title, heading = title, intro, children }: { title: string; heading?: string; intro?: ReactNode; children: ReactNode }) => {
    usePageTitle(title);
    return (
        <div className="relative min-h-screen flex flex-col">
            <SiteHeader className="absolute z-20 inset-x-0 top-0" />
            <main className="flex-1 flex flex-col">
                <div className="relative isolate bg-deep text-white print:bg-white print:text-ink">
                    <ReliefTexture />
                    <div className="h-28 md:h-20" />
                    <div className="max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-14 md:pb-20">
                        <h1 className="text-5xl md:text-7xl max-w-4xl">{heading}</h1>
                        {intro && <p className="mt-5 text-xl max-w-2xl">{intro}</p>}
                    </div>
                </div>
                <div className="w-full max-w-6xl mx-auto px-5 md:px-8 pt-12 md:pt-16 pb-24">{children}</div>
            </main>
            <SiteFooter />
        </div>
    );
};
