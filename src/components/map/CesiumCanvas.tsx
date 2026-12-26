import { useEffect, useRef, useState } from 'react';
import * as Cesium from 'cesium';
import type { HistoricalSite } from '../../types';
import { markerPositions } from '../../lib/sites';
import { markerSvg } from '../../lib/glyphs';

const CESIUM_TOKEN = import.meta.env.VITE_CESIUM_TOKEN;

if (CESIUM_TOKEN) Cesium.Ion.defaultAccessToken = CESIUM_TOKEN;

interface CesiumCanvasProps {
    locations: HistoricalSite[];
    onLocationSelect: (location: HistoricalSite) => void;
    focusedLocation: HistoricalSite | null;
}

const svgUrl = (svg: string) => `data:image/svg+xml,${encodeURIComponent(svg)}`;

// Stand south of a point and look north across it
const viewFrom = (lng: number, lat: number, height: number, back: number, pitch: number) => ({
    destination: Cesium.Cartesian3.fromDegrees(lng, lat - back, height),
    orientation: { heading: 0, pitch: Cesium.Math.toRadians(pitch), roll: 0 },
});

export const CesiumCanvas = ({ locations, onLocationSelect, focusedLocation }: CesiumCanvasProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [viewer, setViewer] = useState<Cesium.Viewer | null>(null);
    const [error, setError] = useState(CESIUM_TOKEN ? '' : 'No Cesium ion access token is configured (VITE_CESIUM_TOKEN).');

    useEffect(() => {
        if (!CESIUM_TOKEN || !containerRef.current) return;

        let instance: Cesium.Viewer;
        try {
            const terrain = Cesium.Terrain.fromWorldTerrain({ requestVertexNormals: true });
            // A rejected token otherwise leaves a black globe with no explanation
            terrain.errorEvent.addEventListener(() => setError('The terrain service did not answer. Check the internet connection and try again.'));
            instance = new Cesium.Viewer(containerRef.current, {
                terrain,
                baseLayer: Cesium.ImageryLayer.fromWorldImagery({}),
                baseLayerPicker: false,
                geocoder: false,
                homeButton: false,
                sceneModePicker: false,
                timeline: false,
                navigationHelpButton: false,
                animation: false,
                fullscreenButton: false,
                infoBox: false,
                selectionIndicator: false,
            });
        } catch (err) {
            console.error('Cesium could not start:', err);
            // eslint-disable-next-line react-hooks/set-state-in-effect -- only known once the viewer is created
            setError('This browser could not start WebGL, which the 3D view needs. Turning on hardware acceleration usually fixes it.');
            return;
        }

        const { scene, clock, camera } = instance;
        scene.globe.enableLighting = true;
        scene.globe.depthTestAgainstTerrain = true;
        clock.currentTime = Cesium.JulianDate.fromDate(new Date('2024-05-15T04:00:00Z')); // mid-morning in Nepal
        camera.setView(viewFrom(81.95, 29.15, 32000, 0.75, -22));

        setViewer(instance);
        return () => {
            setViewer(null);
            instance.destroy();
        };
    }, []);

    useEffect(() => {
        if (!viewer || !focusedLocation?.coordinates) return;
        const { lng, lat } = focusedLocation.coordinates;
        viewer.camera.flyTo({ ...viewFrom(lng, lat, 6500, 0.09, -24), duration: 2.5 });
    }, [viewer, focusedLocation]);

    useEffect(() => {
        if (!viewer) return;

        // Names repeat ("Dullu" is eight different sites), so clicks are resolved by entity
        const siteByEntity = new Map<Cesium.Entity, HistoricalSite>();
        const positions = markerPositions(locations);
        for (const site of locations) {
            const at = positions.get(site.id);
            if (!at) continue;
            const selected = site.id === focusedLocation?.id;
            siteByEntity.set(viewer.entities.add({
                position: Cesium.Cartesian3.fromDegrees(at.lng, at.lat),
                billboard: {
                    image: svgUrl(markerSvg(site.categories[0], selected ? { fill: '#C4301C', stroke: '#FFFFFF', size: 44 } : { size: 30 })),
                    heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                    disableDepthTestDistance: 300000, // not half buried in the hillside, also from the opening view
                },
                label: {
                    text: site.name,
                    font: '600 15px Mukta, sans-serif',
                    fillColor: Cesium.Color.WHITE,
                    outlineColor: Cesium.Color.fromCssColorString('#14262E'),
                    outlineWidth: 4,
                    style: Cesium.LabelStyle.FILL_AND_OUTLINE,
                    pixelOffset: new Cesium.Cartesian2(0, -30),
                    heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
                    disableDepthTestDistance: 300000,
                    // From far away the names pile up on each other; the selected one always shows
                    distanceDisplayCondition: selected ? undefined : new Cesium.DistanceDisplayCondition(0, 6000),
                },
            }), site);
        }

        const handler = new Cesium.ScreenSpaceEventHandler(viewer.scene.canvas);
        handler.setInputAction((click: Cesium.ScreenSpaceEventHandler.PositionedEvent) => {
            const site = siteByEntity.get(viewer.scene.pick(click.position)?.id);
            if (site) onLocationSelect(site);
        }, Cesium.ScreenSpaceEventType.LEFT_CLICK);

        return () => {
            handler.destroy();
            if (!viewer.isDestroyed()) siteByEntity.forEach((_, entity) => viewer.entities.remove(entity));
        };
    }, [viewer, locations, focusedLocation, onLocationSelect]);

    return (
        <div className="relative w-full h-full bg-ink">
            <div ref={containerRef} className="absolute inset-0" />
            {error && (
                <div role="alert" className="absolute inset-0 flex items-center justify-center bg-ink text-white p-6">
                    <div className="max-w-sm">
                        <p className="font-display font-semibold text-2xl leading-tight">The 3D view could not be loaded</p>
                        <p className="mt-2 text-white/80">{error}</p>
                    </div>
                </div>
            )}
        </div>
    );
};
