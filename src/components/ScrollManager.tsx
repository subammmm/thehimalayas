import { useEffect } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

// A new page starts at the top, or at the section its address names. On back and forward the
// browser puts the old position back. Lives beside the routes, so it runs once the page is there.
export const ScrollManager = () => {
    const { pathname, hash, key } = useLocation();
    const type = useNavigationType();

    useEffect(() => {
        const opened = type !== 'POP' || key === 'default'; // 'default': the first page of the visit, or an in-page link
        if (!opened) return;
        if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
        else if (type !== 'POP') window.scrollTo(0, 0);
    // Only the address matters: the map rewrites its own query string while in use
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pathname, hash]);

    return null;
};
