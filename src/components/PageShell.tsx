import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { usePageTitle } from '../hooks/usePageTitle';
import project from '../data/project.json';

const NAV = [['Map', '/map'], ['Browse', '/browse'], ['Numbers', '/atlas'], ['Data', '/data'], ['About', '/about']];

export const Wordmark = () => (
    <Link to="/" className="font-display font-semibold text-xl leading-none whitespace-nowrap hover:text-sindoor">
        The Himalayas
    </Link>
);

export const SiteHeader = ({ className = '' }: { className?: string }) => (
    <header className={`print:hidden ${className}`}>
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-1">
            <Wordmark />
            <nav aria-label="Main" className="flex flex-wrap gap-x-5 md:gap-x-7 font-semibold">
                {NAV.map(([label, to]) => (
                    <NavLink
                        key={to}
                        to={to}
                        className={({ isActive }) => `py-2 border-b-2 ${isActive ? 'border-sindoor' : 'border-transparent hover:border-ink/40'}`}
                    >
                        {label}
                    </NavLink>
                ))}
            </nav>
        </div>
    </header>
);

export const SiteFooter = () => (
    <footer className="bg-ink text-white/80 print:hidden">
        <div className="max-w-6xl mx-auto px-5 md:px-8 py-12 grid gap-8 md:grid-cols-[2fr_1fr_1fr]">
            <div>
                <p className="font-display text-2xl text-white">The Himalayas</p>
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

// Header, title and footer shared by the text pages.
export const PageShell = ({ title, heading = title, intro, children }: { title: string; heading?: string; intro?: ReactNode; children: ReactNode }) => {
    usePageTitle(title);
    return (
        <div className="min-h-screen flex flex-col">
            <SiteHeader />
            <main className="w-full max-w-6xl mx-auto px-5 md:px-8 pt-10 md:pt-16 pb-24 flex-1">
                <h1 className="text-5xl md:text-7xl max-w-4xl">{heading}</h1>
                {intro && <p className="mt-5 text-xl text-mute max-w-2xl">{intro}</p>}
                <div className="mt-12">{children}</div>
            </main>
            <SiteFooter />
        </div>
    );
};
