import { useEffect, useRef, useState } from 'react';
import { Copy, Download, X } from 'lucide-react';
import type { Location } from '../../types';
import { datumLabel, siteBibtex, siteCitation } from '../../lib/citation';
import project from '../../data/project.json';

interface CitationModalProps {
    location: Location;
    isOpen: boolean;
    onClose: () => void;
}

export const CitationModal = ({ location, isOpen, onClose }: CitationModalProps) => {
    const dialog = useRef<HTMLDialogElement>(null);
    const [copied, setCopied] = useState('');

    // The native dialog brings focus trapping and Escape with it
    useEffect(() => {
        if (isOpen) dialog.current?.showModal();
        else dialog.current?.close();
    }, [isOpen]);

    const copy = async (label: string, text: string) => {
        await navigator.clipboard.writeText(text);
        setCopied(label);
        setTimeout(() => setCopied(''), 2000);
    };

    const json = `data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify(location, null, 2))}`;

    return (
        <dialog
            ref={dialog}
            onClose={onClose}
            onClick={e => { if (e.target === dialog.current) onClose(); }}
            aria-label="Cite this site"
            className="w-[min(42rem,calc(100vw-2rem))] max-h-[90dvh] bg-sheet text-ink p-0 backdrop:bg-ink/60"
        >
            <div className="p-5 md:p-8">
                <div className="flex justify-between items-start">
                    <h2 className="text-3xl">Cite this site</h2>
                    <button onClick={onClose} aria-label="Close" className="w-11 h-11 -mt-2 -mr-2 flex items-center justify-center hover:text-sindoor"><X className="w-6 h-6" /></button>
                </div>
                {[['Text', siteCitation(location)], ['BibTeX', siteBibtex(location)]].map(([label, text]) => (
                    <div key={label} className="mt-5">
                        <div className="flex justify-between items-center">
                            <h3 className="text-xl">{label}</h3>
                            <button onClick={() => copy(label, text)} className="link inline-flex items-center gap-1.5 min-h-11">
                                <Copy className="w-4 h-4" aria-hidden="true" /><span aria-live="polite">{copied === label ? 'Copied' : 'Copy'}</span>
                            </button>
                        </div>
                        <p className={`bg-white border border-line p-3 select-all whitespace-pre-wrap [overflow-wrap:anywhere] ${label === 'BibTeX' ? 'font-mono text-sm' : ''}`}>{text}</p>
                    </div>
                ))}
                <p className="mt-5 text-mute text-[15px]">Licence: {project.licence}. Coordinates: {datumLabel}.</p>
                <a href={json} download={`${location.id}.json`} className="btn mt-5"><Download className="w-4 h-4" aria-hidden="true" />Download this record (JSON)</a>
            </div>
        </dialog>
    );
};
