'use client';

import { useEffect, useRef, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import Globe to avoid SSR issues
const Globe = dynamic(() => import('react-globe.gl'), { ssr: false });

interface FlightRoute {
    startLat: number;
    startLng: number;
    endLat: number;
    endLng: number;
    color: string;
    flightCode: string;
    destination: string;
    status: string;
}

interface AirportMarker {
    lat: number;
    lng: number;
    name: string;
    code: string;
    size: number;
    color: string;
    isOrigin?: boolean;
}

interface GlobeMapProps {
    flights: Array<{
        id: number;
        flight_number: string;
        destination_code: string;
        destination_city: string;
        status: string;
        airline?: {
            code?: string;
        };
    }>;
    airportCode?: string;
    language?: 'id' | 'en';
    onClose?: () => void;
}

// Airport coordinates database
const airportDatabase: Record<string, { lat: number; lng: number; city: string; country: string }> = {
    // Indonesia
    'CGK': { lat: -6.1256, lng: 106.6558, city: 'Jakarta', country: 'Indonesia' },
    'SUB': { lat: -7.3797, lng: 112.7876, city: 'Surabaya', country: 'Indonesia' },
    'DPS': { lat: -8.7482, lng: 115.1672, city: 'Bali Denpasar', country: 'Indonesia' },
    'JOG': { lat: -7.7881, lng: 110.4318, city: 'Yogyakarta', country: 'Indonesia' },
    'UPG': { lat: -5.0617, lng: 119.5540, city: 'Makassar', country: 'Indonesia' },
    'KNO': { lat: 3.6422, lng: 98.8853, city: 'Medan', country: 'Indonesia' },
    'SRG': { lat: -6.9714, lng: 110.3740, city: 'Semarang', country: 'Indonesia' },
    'BDO': { lat: -6.9006, lng: 107.5764, city: 'Bandung', country: 'Indonesia' },
    'PLM': { lat: -2.8984, lng: 104.6999, city: 'Palembang', country: 'Indonesia' },
    'BPN': { lat: -1.2687, lng: 116.8947, city: 'Balikpapan', country: 'Indonesia' },
    'MDC': { lat: 1.5493, lng: 124.9261, city: 'Manado', country: 'Indonesia' },
    'PKU': { lat: 0.4609, lng: 101.4448, city: 'Pekanbaru', country: 'Indonesia' },
    'PDG': { lat: -0.8741, lng: 100.3520, city: 'Padang', country: 'Indonesia' },
    'BTH': { lat: 1.1212, lng: 104.1186, city: 'Batam', country: 'Indonesia' },
    'LOP': { lat: -8.7573, lng: 116.2767, city: 'Lombok', country: 'Indonesia' },

    // Southeast Asia
    'SIN': { lat: 1.3644, lng: 103.9915, city: 'Singapore', country: 'Singapore' },
    'KUL': { lat: 2.7456, lng: 101.7099, city: 'Kuala Lumpur', country: 'Malaysia' },
    'BKK': { lat: 13.6900, lng: 100.7501, city: 'Bangkok', country: 'Thailand' },
    'SGN': { lat: 10.8188, lng: 106.6519, city: 'Ho Chi Minh', country: 'Vietnam' },
    'HAN': { lat: 21.2187, lng: 105.8069, city: 'Hanoi', country: 'Vietnam' },
    'MNL': { lat: 14.5086, lng: 121.0197, city: 'Manila', country: 'Philippines' },
    'RGN': { lat: 16.9073, lng: 96.1342, city: 'Yangon', country: 'Myanmar' },
    'PNH': { lat: 11.5466, lng: 104.8440, city: 'Phnom Penh', country: 'Cambodia' },

    // East Asia
    'HKG': { lat: 22.3080, lng: 113.9185, city: 'Hong Kong', country: 'Hong Kong' },
    'NRT': { lat: 35.7647, lng: 140.3863, city: 'Tokyo Narita', country: 'Japan' },
    'HND': { lat: 35.5494, lng: 139.7798, city: 'Tokyo Haneda', country: 'Japan' },
    'KIX': { lat: 34.4272, lng: 135.2440, city: 'Osaka', country: 'Japan' },
    'ICN': { lat: 37.4602, lng: 126.4407, city: 'Seoul Incheon', country: 'South Korea' },
    'PVG': { lat: 31.1443, lng: 121.8083, city: 'Shanghai', country: 'China' },
    'PEK': { lat: 40.0799, lng: 116.6031, city: 'Beijing', country: 'China' },
    'CAN': { lat: 23.3924, lng: 113.2988, city: 'Guangzhou', country: 'China' },
    'TPE': { lat: 25.0777, lng: 121.2325, city: 'Taipei', country: 'Taiwan' },

    // South Asia
    'DEL': { lat: 28.5562, lng: 77.1000, city: 'New Delhi', country: 'India' },
    'BOM': { lat: 19.0896, lng: 72.8656, city: 'Mumbai', country: 'India' },
    'CMB': { lat: 7.1808, lng: 79.8841, city: 'Colombo', country: 'Sri Lanka' },
    'DAC': { lat: 23.8433, lng: 90.3978, city: 'Dhaka', country: 'Bangladesh' },

    // Middle East
    'DXB': { lat: 25.2532, lng: 55.3657, city: 'Dubai', country: 'UAE' },
    'AUH': { lat: 24.4330, lng: 54.6511, city: 'Abu Dhabi', country: 'UAE' },
    'DOH': { lat: 25.2731, lng: 51.6081, city: 'Doha', country: 'Qatar' },
    'JED': { lat: 21.6796, lng: 39.1566, city: 'Jeddah', country: 'Saudi Arabia' },
    'RUH': { lat: 24.9576, lng: 46.6988, city: 'Riyadh', country: 'Saudi Arabia' },

    // Oceania
    'SYD': { lat: -33.9461, lng: 151.1772, city: 'Sydney', country: 'Australia' },
    'MEL': { lat: -37.6733, lng: 144.8433, city: 'Melbourne', country: 'Australia' },
    'PER': { lat: -31.9403, lng: 115.9672, city: 'Perth', country: 'Australia' },
    'BNE': { lat: -27.3842, lng: 153.1175, city: 'Brisbane', country: 'Australia' },
    'AKL': { lat: -37.0082, lng: 174.7850, city: 'Auckland', country: 'New Zealand' },

    // Europe
    'LHR': { lat: 51.4700, lng: -0.4543, city: 'London', country: 'UK' },
    'CDG': { lat: 49.0097, lng: 2.5479, city: 'Paris', country: 'France' },
    'AMS': { lat: 52.3105, lng: 4.7683, city: 'Amsterdam', country: 'Netherlands' },
    'FRA': { lat: 50.0379, lng: 8.5622, city: 'Frankfurt', country: 'Germany' },
    'IST': { lat: 41.2752, lng: 28.7519, city: 'Istanbul', country: 'Turkey' },

    // Americas
    'LAX': { lat: 33.9425, lng: -118.4081, city: 'Los Angeles', country: 'USA' },
    'JFK': { lat: 40.6413, lng: -73.7781, city: 'New York', country: 'USA' },
    'SFO': { lat: 37.6213, lng: -122.3790, city: 'San Francisco', country: 'USA' },
};

// Status colors
const statusColors: Record<string, string> = {
    'on_time': '#22c55e',
    'boarding': '#f59e0b',
    'delayed': '#ef4444',
    'gate_closed': '#f97316',
    'departed': '#6b7280',
    'cancelled': '#dc2626',
};

export default function InteractiveGlobeMap({ flights, airportCode = 'CGK', language = 'id', onClose }: GlobeMapProps) {
    const globeRef = useRef<any>(null);
    const [selectedFlight, setSelectedFlight] = useState<FlightRoute | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [hoveredAirport, setHoveredAirport] = useState<AirportMarker | null>(null);

    const origin = airportDatabase[airportCode] || airportDatabase['CGK'];

    // Generate flight arcs
    const flightArcs = useMemo<FlightRoute[]>(() => {
        return flights
            .filter(f => airportDatabase[f.destination_code])
            .map(flight => {
                const dest = airportDatabase[flight.destination_code];
                return {
                    startLat: origin.lat,
                    startLng: origin.lng,
                    endLat: dest.lat,
                    endLng: dest.lng,
                    color: statusColors[flight.status] || '#3b82f6',
                    flightCode: `${flight.airline?.code || ''}${flight.flight_number}`,
                    destination: flight.destination_city,
                    status: flight.status,
                };
            });
    }, [flights, origin]);

    // Generate airport markers
    const airportMarkers = useMemo<AirportMarker[]>(() => {
        const markers: AirportMarker[] = [];

        // Origin airport
        markers.push({
            lat: origin.lat,
            lng: origin.lng,
            name: origin.city,
            code: airportCode,
            size: 1.5,
            color: '#f59e0b',
            isOrigin: true,
        });

        // Destination airports
        const uniqueDestinations = [...new Set(flights.map(f => f.destination_code))];
        uniqueDestinations.forEach(code => {
            const airport = airportDatabase[code];
            if (airport) {
                const flightCount = flights.filter(f => f.destination_code === code).length;
                markers.push({
                    lat: airport.lat,
                    lng: airport.lng,
                    name: airport.city,
                    code: code,
                    size: 0.5 + (flightCount * 0.2),
                    color: '#22d3ee',
                });
            }
        });

        return markers;
    }, [flights, origin, airportCode]);

    // Auto-rotate and focus on Indonesia
    useEffect(() => {
        if (globeRef.current) {
            // Set initial position focusing on Indonesia/Southeast Asia
            globeRef.current.pointOfView({ lat: -2, lng: 118, altitude: 2.5 }, 1000);

            // Enable auto-rotation
            const controls = globeRef.current.controls();
            if (controls) {
                controls.autoRotate = true;
                controls.autoRotateSpeed = 0.3;
            }
        }
        setIsLoaded(true);
    }, []);

    const t = {
        id: {
            title: 'Peta Rute Penerbangan Interaktif',
            subtitle: 'Klik pada rute atau bandara untuk detail',
            flights: 'penerbangan',
            destinations: 'destinasi',
            origin: 'Bandara Asal',
            destination: 'Tujuan',
            status: 'Status',
            close: 'Tutup',
        },
        en: {
            title: 'Interactive Flight Route Map',
            subtitle: 'Click on routes or airports for details',
            flights: 'flights',
            destinations: 'destinations',
            origin: 'Origin Airport',
            destination: 'Destination',
            status: 'Status',
            close: 'Close',
        }
    };

    const statusLabels: Record<string, Record<string, string>> = {
        id: {
            'on_time': 'Tepat Waktu',
            'boarding': 'Boarding',
            'delayed': 'Tertunda',
            'gate_closed': 'Gate Ditutup',
            'departed': 'Berangkat',
            'cancelled': 'Dibatalkan',
        },
        en: {
            'on_time': 'On Time',
            'boarding': 'Boarding',
            'delayed': 'Delayed',
            'gate_closed': 'Gate Closed',
            'departed': 'Departed',
            'cancelled': 'Cancelled',
        }
    };

    return (
        <div className="relative w-full h-[500px] bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-2xl overflow-hidden border border-blue-800/50 shadow-2xl">
            {/* Header */}
            <div className="absolute top-0 left-0 right-0 z-10 bg-gradient-to-b from-slate-900/90 to-transparent p-4">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="text-white font-bold text-xl flex items-center gap-2">
                            🌍 {t[language].title}
                        </h3>
                        <p className="text-blue-300 text-sm">{t[language].subtitle}</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-amber-500/20 rounded-lg px-3 py-1">
                            <div className="w-3 h-3 bg-amber-500 rounded-full animate-pulse"></div>
                            <span className="text-amber-400 text-sm font-semibold">{airportCode}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-cyan-500/20 rounded-lg px-3 py-1">
                            <div className="w-3 h-3 bg-cyan-400 rounded-full"></div>
                            <span className="text-cyan-400 text-sm">{flightArcs.length} {t[language].flights}</span>
                        </div>
                        <div className="flex items-center gap-2 bg-purple-500/20 rounded-lg px-3 py-1">
                            <span className="text-purple-400 text-sm">{airportMarkers.length - 1} {t[language].destinations}</span>
                        </div>
                        {onClose && (
                            <button
                                onClick={onClose}
                                className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded-lg text-white text-sm transition-colors"
                            >
                                ✕ {t[language].close}
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Globe */}
            <Globe
                ref={globeRef}
                globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
                bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
                backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"

                // Flight arcs
                arcsData={flightArcs}
                arcStartLat="startLat"
                arcStartLng="startLng"
                arcEndLat="endLat"
                arcEndLng="endLng"
                arcColor="color"
                arcDashLength={0.5}
                arcDashGap={0.2}
                arcDashAnimateTime={2000}
                arcStroke={0.5}
                arcAltitudeAutoScale={0.4}
                onArcClick={(arc: any) => setSelectedFlight(arc as FlightRoute)}
                onArcHover={(arc: any) => {
                    if (globeRef.current) {
                        const controls = globeRef.current.controls();
                        if (controls) {
                            controls.autoRotate = !arc;
                        }
                    }
                }}

                // Airport points
                pointsData={airportMarkers}
                pointLat="lat"
                pointLng="lng"
                pointColor="color"
                pointAltitude={0.01}
                pointRadius="size"
                pointLabel={(d: any) => `
                    <div style="background: rgba(0,0,0,0.8); padding: 8px 12px; border-radius: 8px; border: 1px solid ${d.color};">
                        <div style="font-weight: bold; color: ${d.color}; font-size: 14px;">${d.code}</div>
                        <div style="color: white; font-size: 12px;">${d.name}</div>
                        ${d.isOrigin ? '<div style="color: #f59e0b; font-size: 10px; margin-top: 4px;">📍 ' + t[language].origin + '</div>' : ''}
                    </div>
                `}
                onPointClick={(point: any) => setHoveredAirport(point as AirportMarker)}

                // Atmosphere
                atmosphereColor="#3b82f6"
                atmosphereAltitude={0.25}

                // Performance
                animateIn={true}
                width={undefined}
                height={500}
            />

            {/* Selected Flight Info Panel */}
            {selectedFlight && (
                <div className="absolute bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-80 bg-slate-900/95 rounded-xl p-4 border border-blue-500/50 backdrop-blur-sm z-20 animate-slide-up">
                    <div className="flex items-center justify-between mb-3">
                        <h4 className="text-white font-bold text-lg">✈️ {selectedFlight.flightCode}</h4>
                        <button
                            onClick={() => setSelectedFlight(null)}
                            className="text-gray-400 hover:text-white"
                        >
                            ✕
                        </button>
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="text-gray-400 text-sm">{t[language].destination}:</span>
                            <span className="text-white font-semibold">{selectedFlight.destination}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-gray-400 text-sm">{t[language].status}:</span>
                            <span
                                className="px-2 py-1 rounded text-xs font-bold"
                                style={{ backgroundColor: selectedFlight.color + '30', color: selectedFlight.color }}
                            >
                                {statusLabels[language][selectedFlight.status] || selectedFlight.status}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Legend */}
            <div className="absolute bottom-4 left-4 bg-slate-900/80 rounded-lg p-3 backdrop-blur-sm border border-slate-700/50 z-10">
                <p className="text-gray-400 text-xs mb-2 font-semibold">Status:</p>
                <div className="flex flex-wrap gap-2">
                    {Object.entries(statusColors).slice(0, 4).map(([status, color]) => (
                        <div key={status} className="flex items-center gap-1">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: color }}></div>
                            <span className="text-gray-300 text-xs">{statusLabels[language][status]}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Loading overlay */}
            {!isLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-slate-900/80 z-30">
                    <div className="text-center">
                        <div className="spinner w-12 h-12 mx-auto mb-4"></div>
                        <p className="text-white">Loading Globe...</p>
                    </div>
                </div>
            )}
        </div>
    );
}
