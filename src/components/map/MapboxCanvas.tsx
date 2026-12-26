import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import type { HistoricalSite } from '../../types';
import { markerPositions } from '../../lib/sites';
import { markerSvg } from '../../lib/glyphs';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

if (MAPBOX_TOKEN) mapboxgl.accessToken = MAPBOX_TOKEN;

interface MapboxCanvasProps {
    locations: HistoricalSite[];
    onLocationSelect: (location: HistoricalSite) => void;
    focusedLocation: HistoricalSite | null;
    // Shown under the notice when the base map cannot load: what still works on this page
    fallbackHint?: string;
}

// Below this zoom the icons would cover each other, so index.css draws dots instead
const ICON_ZOOM = 10.5;

const drawMarker = (site: HistoricalSite, selected: boolean) =>
    markerSvg(site.categories[0], selected ? { fill: '#C4301C', stroke: '#FFFFFF', size: 40 } : {});

export const MapboxCanvas = ({ locations, onLocationSelect, focusedLocation, fallbackHint = 'Search, filters and the site list still work.' }: MapboxCanvasProps) => {
    const container = useRef<HTMLDivElement>(null);
    const [map, setMap] = useState<mapboxgl.Map | null>(null);
    const markers = useRef(new Map<string, { site: HistoricalSite; element: HTMLElement; marker: mapboxgl.Marker }>());
    const [notice, setNotice] = useState(MAPBOX_TOKEN ? '' : 'No Mapbox access token is configured (VITE_MAPBOX_TOKEN).');

    useEffect(() => {
        if (!container.current || !MAPBOX_TOKEN) return;

        let instance: mapboxgl.Map;
        try {
            // Throws when the browser has no WebGL 2 or hardware acceleration is off
            instance = new mapboxgl.Map({
                container: container.current,
                style: 'mapbox://styles/mapbox/satellite-streets-v12',
                // Extent of the mapped sites (Dailekh to Mugu)
                bounds: [[81.55, 28.78], [82.40, 29.60]],
                fitBoundsOptions: { padding: 50 },
                pitch: 30,
            });
        } catch (err) {
            console.error('Mapbox could not start:', err);
            // eslint-disable-next-line react-hooks/set-state-in-effect -- only known once the map is created
            setNotice('This browser could not start WebGL, which the map needs. Turning on hardware acceleration usually fixes it.');
            return;
        }

        instance.addControl(new mapboxgl.NavigationControl(), 'top-right');

        const showDots = () => instance.getContainer().classList.toggle('map-far', instance.getZoom() < ICON_ZOOM);
        showDots();
        instance.on('zoom', showDots);

        // As soon as the style is in, not on 'load': that waits for every satellite tile
        let styleLoaded = false;
        instance.on('style.load', () => {
            styleLoaded = true;
            setNotice('');
            instance.addSource('dem', { type: 'raster-dem', url: 'mapbox://mapbox.mapbox-terrain-dem-v1', tileSize: 512, maxzoom: 14 });
            instance.setTerrain({ source: 'dem', exaggeration: 1.3 });
        });

        instance.on('error', ({ error }) => {
            console.error('Mapbox error:', error);
            if (styleLoaded) return; // single tiles can fail without the map being unusable
            const status = (error as { status?: number } | undefined)?.status;
            setNotice(status === 401 || status === 403
                ? 'The Mapbox access token was rejected (VITE_MAPBOX_TOKEN).'
                : 'The map service did not answer. Check the internet connection and reload.');
        });

        setMap(instance);
        const drawn = markers.current;
        return () => {
            drawn.clear();
            instance.remove();
            setMap(null);
        };
    }, []);

    // Markers do not need the base map, so they are there from the first moment
    useEffect(() => {
        if (!map) return;
        const drawn = markers.current;
        const positions = markerPositions(locations);
        for (const site of locations) {
            const at = positions.get(site.id);
            if (!at) continue; // no coordinates recorded
            // A real button, so markers can be reached and activated from the keyboard
            const element = document.createElement('button');
            element.type = 'button';
            element.className = 'map-marker';
            element.setAttribute('role', 'button'); // otherwise Mapbox marks it as an image
            element.setAttribute('aria-label', `${site.name}, ${site.type}, ${site.entry_no}`);
            element.title = site.name;
            element.innerHTML = drawMarker(site, false);
            element.addEventListener('click', event => {
                event.stopPropagation();
                onLocationSelect(site);
            });
            drawn.set(site.id, { site, element, marker: new mapboxgl.Marker({ element }).setLngLat([at.lng, at.lat]).addTo(map) });
        }
        return () => {
            drawn.forEach(({ marker }) => marker.remove());
            drawn.clear();
        };
    }, [map, locations, onLocationSelect]);

    // Show the selected site: from the list, a marker or the address bar
    const focusedId = focusedLocation?.id;
    useEffect(() => {
        const current = focusedId ? markers.current.get(focusedId) : undefined;
        if (current) {
            current.element.innerHTML = drawMarker(current.site, true);
            current.element.classList.add('is-selected');
        }
        return () => {
            if (!current) return;
            current.element.innerHTML = drawMarker(current.site, false);
            current.element.classList.remove('is-selected');
        };
    }, [map, locations, focusedId]);

    useEffect(() => {
        if (!map || !focusedLocation?.coordinates) return;
        const { lng, lat } = focusedLocation.coordinates;
        map.flyTo({ center: [lng, lat], zoom: Math.max(map.getZoom(), 13), pitch: 55, duration: 2200 });
    }, [map, focusedLocation]);

    return (
        <div className="relative w-full h-full bg-valley">
            {/* Not absolute: Mapbox's stylesheet sets position: relative on this element */}
            <div ref={container} className="w-full h-full" />
            {notice && (
                <div role="alert" className="absolute inset-0 flex items-center justify-center bg-valley p-6">
                    <div className="max-w-sm">
                        <p className="font-display font-semibold text-2xl leading-tight">The base map could not be loaded</p>
                        <p className="mt-2">{notice} {fallbackHint}</p>
                    </div>
                </div>
            )}
        </div>
    );
};
