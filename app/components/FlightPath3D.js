
'use client';

import { useEffect, useState } from 'react';
import { Viewer, Entity, PolylineGraphics, PointGraphics, EntityDescription } from 'resium';
import { Cartesian3, Color, ArcType, ConstantPositionProperty, JulianDate, VelocityOrientationProperty, SampledPositionProperty, ExtrapolationType, TimeIntervalCollection, TimeInterval, HermitePolynomialApproximation, Math as CesiumMath } from 'cesium';

// Ensure Cesium assets are loaded from the public folder
if (typeof window !== 'undefined') {
    window.CESIUM_BASE_URL = '/cesium';
}

export default function FlightPath3D({ departure, arrival, flightStatus }) {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    if (!departure || !arrival || !departure.lon || !departure.lat || !arrival.lon || !arrival.lat) {
        return <div style={{ height: '400px', background: '#f8f9fa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#5f6368' }}>Initializing 3D flight data...</div>;
    }

    const startPos = Cartesian3.fromDegrees(departure.lon, departure.lat);
    const endPos = Cartesian3.fromDegrees(arrival.lon, arrival.lat);

    // Generate a path arc (Great Circle)
    const pathPoints = [startPos, endPos];

    return (
        <div style={{ height: '400px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #dadce0', marginTop: '1rem' }}>
            <Viewer
                full
                timeline={false}
                animation={false}
                baseLayerPicker={false}
                geocoder={false}
                homeButton={false}
                infoBox={false}
                navigationHelpButton={false}
                sceneModePicker={false}
                creditContainer={null}
            >
                {/* Departure Point */}
                <Entity
                    position={startPos}
                    name={`Departure: ${departure.iata}`}
                >
                    <PointGraphics pixelSize={10} color={Color.BLUE} outlineColor={Color.WHITE} outlineWidth={2} />
                </Entity>

                {/* Arrival Point */}
                <Entity
                    position={endPos}
                    name={`Arrival: ${arrival.iata}`}
                >
                    <PointGraphics pixelSize={10} color={Color.GREEN} outlineColor={Color.WHITE} outlineWidth={2} />
                </Entity>

                {/* Flight Path Arc */}
                <Entity>
                    <PolylineGraphics
                        positions={pathPoints}
                        width={3}
                        material={Color.ORANGE.withAlpha(0.6)}
                        arcType={ArcType.GEODESIC}
                    />
                </Entity>
            </Viewer>
        </div>
    );
}
