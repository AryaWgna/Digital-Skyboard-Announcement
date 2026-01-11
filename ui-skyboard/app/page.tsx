'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { fetchFlights, fetchAirportInfo, fetchFlightStats, fetchPromos } from '@/lib/api';
import { Flight, FlightStats, AirportInfo, STATUS_LABELS_ID } from '@/types/flight';

interface Promo {
    filename: string;
    name: string;
    url: string;
}

export default function Home() {
    const [flights, setFlights] = useState<Flight[]>([]);
    const [stats, setStats] = useState<FlightStats | null>(null);
    const [airportInfo, setAirportInfo] = useState<AirportInfo | null>(null);
    const [promos, setPromos] = useState<Promo[]>([]);
    const [currentPromoIndex, setCurrentPromoIndex] = useState(0);
    const [currentTime, setCurrentTime] = useState<Date | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [isClient, setIsClient] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [audioEnabled, setAudioEnabled] = useState(false); // Audio disabled by default
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [announcement, setAnnouncement] = useState<string | null>(null);
    const [lastAnnouncedFlights, setLastAnnouncedFlights] = useState<Set<string>>(new Set());
    const [hasPlayedWelcome, setHasPlayedWelcome] = useState(false);

    useEffect(() => {
        setIsClient(true);
        setCurrentTime(new Date());

        const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement);
        document.addEventListener('fullscreenchange', handleFullscreenChange);
        return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
    }, []);

    useEffect(() => {
        if (!isClient) return;
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, [isClient]);

    // Play welcome announcement once when page loads
    useEffect(() => {
        if (!isClient || hasPlayedWelcome || !audioEnabled) return;

        const playWelcome = () => {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                const welcomeText = "Selamat datang di Bandara Internasional Soekarno Hatta. Sistem informasi penerbangan Digital Sky Board aktif.";
                const utterance = new SpeechSynthesisUtterance(welcomeText);
                utterance.lang = 'id-ID';
                utterance.rate = 0.9;
                utterance.volume = 1;
                setAnnouncement(welcomeText);
                setTimeout(() => setAnnouncement(null), 8000);
                window.speechSynthesis.speak(utterance);
                setHasPlayedWelcome(true);
            }
        };

        // Delay to ensure voices are loaded
        setTimeout(playWelcome, 2000);
    }, [isClient, hasPlayedWelcome, audioEnabled]);

    const speakAnnouncement = useCallback((text: string) => {
        if (!audioEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'id-ID';
        utterance.rate = 0.85;
        utterance.volume = 1;
        setAnnouncement(text);
        setTimeout(() => setAnnouncement(null), 10000);
        window.speechSynthesis.speak(utterance);
    }, [audioEnabled]);

    const checkForAnnouncements = useCallback((newFlights: Flight[]) => {
        if (!audioEnabled) return;
        newFlights.forEach(flight => {
            const flightKey = `${flight.id}-${flight.status}`;
            if (flight.status === 'boarding' && !lastAnnouncedFlights.has(flightKey)) {
                const text = `Perhatian penumpang penerbangan ${flight.airline?.code} ${flight.flight_number} tujuan ${flight.destination_city}. Pesawat Anda sedang boarding di Gate ${flight.gate || 'TBA'}. Mohon segera menuju gate.`;
                setTimeout(() => speakAnnouncement(text), 1500);
                setLastAnnouncedFlights(prev => new Set([...prev, flightKey]));
            }
        });
    }, [audioEnabled, lastAnnouncedFlights, speakAnnouncement]);

    // Load data function - callable from UI (for retry button)
    const loadData = async () => {
        setLoading(true);
        setError(false);
        try {
            const [flightData, statsData, infoData] = await Promise.all([
                fetchFlights({ status: selectedStatus !== 'all' ? selectedStatus : undefined, per_page: 50 }),
                fetchFlightStats(),
                fetchAirportInfo(),
            ]);
            if (flightData?.success) {
                setFlights(flightData.data);
            }
            if (statsData?.success) setStats(statsData.data);
            if (infoData?.success) setAirportInfo(infoData.data);
        } catch (err) {
            setError(true);
        }
        setLoading(false);
    };

    // Load data on mount and set up auto-refresh
    useEffect(() => {
        loadData(); // Initial load with spinner

        const silentRefresh = async () => {
            try {
                const [flightData, statsData, infoData] = await Promise.all([
                    fetchFlights({ status: selectedStatus !== 'all' ? selectedStatus : undefined, per_page: 50 }),
                    fetchFlightStats(),
                    fetchAirportInfo(),
                ]);
                if (flightData?.success) {
                    setFlights(flightData.data);
                }
                if (statsData?.success) setStats(statsData.data);
                if (infoData?.success) setAirportInfo(infoData.data);
                setError(false);
            } catch (err) {
                console.log('Silent refresh failed, will retry next interval');
            }
        };

        const interval = setInterval(silentRefresh, 30000); // Silent auto-refresh every 30 seconds
        return () => clearInterval(interval);
    }, [selectedStatus]); // Only depend on selectedStatus

    // Load promos
    useEffect(() => {
        const loadPromos = async () => {
            const promosData = await fetchPromos();
            if (promosData?.success && promosData.data.length > 0) {
                setPromos(promosData.data);
            }
        };
        loadPromos();
    }, []);

    // Auto-rotate promos every 5 seconds
    useEffect(() => {
        if (promos.length <= 1) return;
        const interval = setInterval(() => {
            setCurrentPromoIndex((prev) => (prev + 1) % promos.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [promos.length]);

    const toggleFullscreen = useCallback(() => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen();
        } else {
            document.exitFullscreen();
        }
    }, []);

    const toggleAudio = () => {
        if (!audioEnabled) {
            // Enable and test audio
            testAudio();
        }
        setAudioEnabled(!audioEnabled);
    };

    // Test audio function - speaks immediately when called
    const testAudio = () => {
        if (typeof window === 'undefined' || !window.speechSynthesis) {
            alert('Browser tidak mendukung Text-to-Speech');
            return;
        }

        window.speechSynthesis.cancel();
        const testText = "Sistem audio Digital Sky Board aktif. Selamat datang di Bandara Internasional Soekarno Hatta.";
        const utterance = new SpeechSynthesisUtterance(testText);
        utterance.lang = 'id-ID';
        utterance.rate = 0.9;
        utterance.volume = 1;
        utterance.pitch = 1;

        setAnnouncement(testText);
        setTimeout(() => setAnnouncement(null), 8000);

        window.speechSynthesis.speak(utterance);
        setAudioEnabled(true);
    };

    // Announce boarding flight manually
    const announceBoarding = (flight: Flight) => {
        if (typeof window === 'undefined' || !window.speechSynthesis) return;

        window.speechSynthesis.cancel();
        const text = `Perhatian penumpang penerbangan ${flight.airline?.code} ${flight.flight_number} tujuan ${flight.destination_city}. Pesawat Anda sedang boarding di Gate ${flight.gate || 'TBA'}. Mohon segera menuju gate.`;
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'id-ID';
        utterance.rate = 0.85;
        utterance.volume = 1;

        setAnnouncement(text);
        setTimeout(() => setAnnouncement(null), 12000);

        window.speechSynthesis.speak(utterance);
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    const getStatusDisplay = (status: string) => {
        const map: Record<string, { label: string; class: string; blink: boolean }> = {
            'on_time': { label: 'TEPAT WAKTU', class: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', blink: false },
            'boarding': { label: 'BOARDING', class: 'bg-amber-500/20 text-amber-400 border-amber-500/30', blink: true },
            'gate_closed': { label: 'GATE DITUTUP', class: 'bg-orange-500/20 text-orange-400 border-orange-500/30', blink: true },
            'delayed': { label: 'TERTUNDA', class: 'bg-red-500/20 text-red-400 border-red-500/30', blink: false },
            'departed': { label: 'BERANGKAT', class: 'bg-slate-500/20 text-slate-400 border-slate-500/30', blink: false },
            'cancelled': { label: 'DIBATALKAN', class: 'bg-red-600/20 text-red-500 border-red-600/30', blink: false },
        };
        return map[status] || { label: status, class: 'bg-slate-500/20 text-slate-400', blink: false };
    };

    return (
        <div className="min-h-screen bg-[#030712] text-white">
            {/* Announcement Banner */}
            {announcement && (
                <div className="fixed top-0 left-0 right-0 bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-500 py-4 px-6 z-50 animate-pulse">
                    <div className="max-w-7xl mx-auto flex items-center gap-4">
                        <span className="text-2xl">📢</span>
                        <p className="text-black font-bold">{announcement}</p>
                    </div>
                </div>
            )}

            {/* Header */}
            <header className={`relative overflow-hidden ${announcement ? 'mt-16' : ''}`}>
                {/* Background Gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/30 via-purple-900/20 to-transparent" />
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />

                <div className="relative max-w-7xl mx-auto px-6 py-8">
                    <div className="flex items-center justify-between">
                        {/* Left - Airport Info */}
                        <div className="flex items-center gap-6">
                            <div className="relative">
                                <div className="w-20 h-20 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-4xl shadow-2xl shadow-purple-500/30">
                                    ✈️
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-xs font-bold border-2 border-[#030712]">
                                    ✓
                                </div>
                            </div>
                            <div>
                                <h1 className="text-sm font-medium text-purple-300 tracking-widest mb-1">
                                    {airportInfo?.airport_code || 'CGK'} • DEPARTURES
                                </h1>
                                <h2 className="text-3xl font-black text-white tracking-tight">
                                    {airportInfo?.airport_name || 'Soekarno-Hatta International'}
                                </h2>
                                <p className="text-gray-400 mt-1">
                                    {airportInfo?.airport_city || 'Jakarta, Indonesia'}
                                </p>
                            </div>
                        </div>

                        {/* Center - Digital Clock */}
                        {isClient && currentTime && (
                            <div className="hidden lg:block text-center">
                                <div className="flex items-center gap-2">
                                    <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-xl px-6 py-3 border border-white/10">
                                        <span className="text-5xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                                            {currentTime.getHours().toString().padStart(2, '0')}
                                        </span>
                                    </div>
                                    <span className="text-4xl font-bold text-purple-400 animate-pulse">:</span>
                                    <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-xl px-6 py-3 border border-white/10">
                                        <span className="text-5xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400">
                                            {currentTime.getMinutes().toString().padStart(2, '0')}
                                        </span>
                                    </div>
                                    <div className="bg-gradient-to-b from-slate-800 to-slate-900 rounded-xl px-3 py-3 border border-white/10">
                                        <span className="text-3xl font-bold font-mono text-gray-500">
                                            {currentTime.getSeconds().toString().padStart(2, '0')}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-gray-500 text-sm mt-2 tracking-wider">
                                    {currentTime.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                                </p>
                            </div>
                        )}

                        {/* Right - Controls */}
                        <div className="flex items-center gap-2">
                            <button
                                onClick={toggleAudio}
                                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${audioEnabled ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                                    }`}
                                title={audioEnabled ? 'Audio Aktif' : 'Audio Nonaktif'}
                            >
                                {audioEnabled ? '🔊' : '🔇'}
                            </button>
                            <button
                                onClick={toggleFullscreen}
                                className="w-12 h-12 rounded-xl bg-white/5 text-gray-400 hover:bg-white/10 flex items-center justify-center transition-all border border-white/10"
                            >
                                ⛶
                            </button>
                            <Link
                                href="/login"
                                className="h-12 px-5 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 text-white font-medium flex items-center gap-2 hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-500/20"
                            >
                                <span>Admin</span>
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                </svg>
                            </Link>
                        </div>
                    </div>

                    {/* Stats Bar */}
                    {stats && !loading && (
                        <div className="flex items-center gap-3 mt-8 overflow-x-auto pb-2">
                            {[
                                { key: 'all', label: 'Semua', count: stats.total, color: 'from-slate-500 to-slate-600' },
                                { key: 'on_time', label: 'Tepat Waktu', count: stats.on_time, color: 'from-emerald-500 to-green-600' },
                                { key: 'boarding', label: 'Boarding', count: stats.boarding, color: 'from-amber-500 to-orange-500' },
                                { key: 'delayed', label: 'Tertunda', count: stats.delayed, color: 'from-red-500 to-rose-600' },
                                { key: 'departed', label: 'Berangkat', count: stats.departed, color: 'from-slate-400 to-slate-500' },
                            ].map(item => (
                                <button
                                    key={item.key}
                                    onClick={() => setSelectedStatus(item.key)}
                                    className={`flex items-center gap-3 px-5 py-3 rounded-xl whitespace-nowrap transition-all ${selectedStatus === item.key
                                        ? `bg-gradient-to-r ${item.color} text-white shadow-lg`
                                        : 'bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10'
                                        }`}
                                >
                                    <span className="font-medium">{item.label}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-sm font-bold ${selectedStatus === item.key ? 'bg-white/20' : 'bg-white/10'
                                        }`}>{item.count}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-6 py-6">
                {/* Premium Loading Screen */}
                {loading && (
                    <div className="fixed inset-0 bg-gradient-to-br from-[#030712] via-[#0a0a1a] to-[#030712] z-50 flex items-center justify-center">
                        {/* Background Animation */}
                        <div className="absolute inset-0 overflow-hidden">
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-violet-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '0.5s' }} />
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-indigo-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                        </div>

                        {/* Center Content */}
                        <div className="relative text-center">
                            {/* Animated Logo Container */}
                            <div className="relative mb-8">
                                {/* Outer Ring */}
                                <div className="absolute inset-0 w-40 h-40 mx-auto border-4 border-purple-500/20 rounded-full animate-spin" style={{ animationDuration: '3s' }} />
                                <div className="absolute inset-0 w-40 h-40 mx-auto border-4 border-transparent border-t-purple-500 rounded-full animate-spin" style={{ animationDuration: '2s' }} />

                                {/* Inner Ring */}
                                <div className="absolute inset-4 w-32 h-32 mx-auto border-2 border-violet-500/30 rounded-full animate-spin" style={{ animationDuration: '2.5s', animationDirection: 'reverse' }} />
                                <div className="absolute inset-4 w-32 h-32 mx-auto border-2 border-transparent border-b-violet-400 rounded-full animate-spin" style={{ animationDuration: '1.5s', animationDirection: 'reverse' }} />

                                {/* Logo Center */}
                                <div className="w-40 h-40 mx-auto flex items-center justify-center">
                                    <div className="w-24 h-24 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-500/40 animate-pulse">
                                        <span className="text-5xl animate-bounce" style={{ animationDuration: '2s' }}>✈️</span>
                                    </div>
                                </div>
                            </div>

                            {/* Brand Name */}
                            <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-purple-400 to-indigo-400 mb-2 animate-pulse">
                                Digital SkyBoard
                            </h1>
                            <p className="text-gray-400 text-lg mb-8 tracking-widest uppercase">
                                Flight Information Display
                            </p>

                            {/* Loading Progress Bar */}
                            <div className="w-64 mx-auto">
                                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 rounded-full animate-loading-bar"
                                        style={{
                                            animation: 'loading-bar 1.5s ease-in-out infinite',
                                        }}
                                    />
                                </div>
                                <p className="text-gray-500 text-sm mt-4 animate-pulse">Memuat data penerbangan...</p>
                            </div>

                            {/* Decorative Dots */}
                            <div className="flex justify-center gap-2 mt-6">
                                <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                                <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                            </div>
                        </div>

                        {/* Bottom Tagline */}
                        <div className="absolute bottom-8 left-0 right-0 text-center">
                            <p className="text-gray-600 text-sm">Bandara Internasional Soekarno-Hatta</p>
                        </div>
                    </div>
                )}

                {/* Error */}
                {error && !loading && (
                    <div className="text-center py-20">
                        <div className="text-6xl mb-6">⚠️</div>
                        <h3 className="text-2xl font-bold text-white mb-4">Gagal Memuat Data</h3>
                        <button onClick={loadData} className="bg-purple-600 hover:bg-purple-500 text-white px-8 py-3 rounded-xl font-medium transition-all">
                            Coba Lagi
                        </button>
                    </div>
                )}

                {/* Promo Slider */}
                {!loading && !error && promos.length > 0 && (
                    <div className="mb-6">
                        <div className="relative rounded-2xl overflow-hidden border border-purple-500/20">
                            {/* Promo Image */}
                            <div className="relative aspect-[21/9] sm:aspect-[21/8] md:aspect-[21/7] overflow-hidden">
                                {promos.map((promo, index) => (
                                    <div
                                        key={promo.filename}
                                        className={`absolute inset-0 transition-opacity duration-1000 ${index === currentPromoIndex ? 'opacity-100' : 'opacity-0'
                                            }`}
                                    >
                                        <img
                                            src={promo.url}
                                            alt={promo.name}
                                            className="w-full h-full object-cover object-center"
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).style.display = 'none';
                                            }}
                                        />
                                    </div>
                                ))}
                            </div>

                            {/* Navigation Dots */}
                            {promos.length > 1 && (
                                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-2 bg-black/30 backdrop-blur-sm px-3 py-1.5 rounded-full">
                                    {promos.map((_, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setCurrentPromoIndex(index)}
                                            className={`w-2 h-2 rounded-full transition-all ${index === currentPromoIndex
                                                ? 'bg-purple-400 w-6'
                                                : 'bg-white/40 hover:bg-white/60'
                                                }`}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* Promo Counter */}
                            <div className="absolute top-3 right-3 px-3 py-1 bg-black/40 backdrop-blur-sm rounded-full text-xs font-medium text-white">
                                {currentPromoIndex + 1} / {promos.length}
                            </div>
                        </div>
                    </div>
                )}

                {/* Flight List */}
                {!loading && !error && flights.length > 0 && (
                    <div className="space-y-3">
                        {/* Flight List Header */}
                        <div className="bg-gradient-to-r from-purple-600/20 to-indigo-600/20 backdrop-blur-sm rounded-xl p-4 border border-purple-500/30 hidden md:block">
                            <div className="flex items-center gap-6 text-sm font-semibold text-gray-400 uppercase tracking-wider">
                                <div className="w-24 flex-shrink-0">Waktu</div>
                                <div className="flex items-center gap-4 flex-1">
                                    <div className="w-16 flex-shrink-0"></div>
                                    <div>Penerbangan</div>
                                </div>
                                <div className="flex-1">Tujuan</div>
                                <div className="text-center flex-shrink-0 w-20">Gate</div>
                                <div className="w-36 flex-shrink-0 text-right">Status</div>
                            </div>
                        </div>

                        {flights.map((flight, index) => {
                            const statusInfo = getStatusDisplay(flight.status);
                            const isUrgent = flight.status === 'boarding' || flight.status === 'gate_closed';

                            return (
                                <div
                                    key={flight.id}
                                    className={`bg-gradient-to-r from-white/[0.05] to-white/[0.02] backdrop-blur-sm rounded-2xl p-5 border transition-all hover:border-purple-500/30 ${isUrgent ? 'border-amber-500/30 bg-amber-500/5' : 'border-white/10'
                                        }`}
                                >
                                    <div className="flex items-center gap-6">
                                        {/* Time */}
                                        <div className="w-24 flex-shrink-0">
                                            <div className="text-3xl font-black font-mono text-white">
                                                {formatTime(flight.scheduled_time)}
                                            </div>
                                            {flight.status === 'delayed' && flight.estimated_time && (
                                                <div className="text-sm text-red-400 font-mono mt-1">
                                                    → {formatTime(flight.estimated_time)}
                                                </div>
                                            )}
                                        </div>

                                        {/* Airline & Flight */}
                                        <div className="flex items-center gap-4 flex-1">
                                            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center shadow-lg overflow-hidden flex-shrink-0">
                                                {flight.airline?.logo_url ? (
                                                    <img src={flight.airline.logo_url} alt={flight.airline.name} className="w-12 h-12 object-contain" />
                                                ) : (
                                                    <span className="text-2xl">✈️</span>
                                                )}
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className={`text-2xl font-black font-mono ${isUrgent ? 'text-amber-400' : 'text-white'}`}>
                                                        {flight.airline?.code}{flight.flight_number}
                                                    </span>
                                                    {flight.is_international && (
                                                        <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 text-xs font-bold rounded-full border border-purple-500/30">
                                                            INTL
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-gray-400">{flight.airline?.name}</p>
                                            </div>
                                        </div>

                                        {/* Destination */}
                                        <div className="flex-1 hidden md:block">
                                            <p className="text-xl font-bold text-white">{flight.destination_city}</p>
                                            <p className="text-gray-500 font-mono">{flight.destination_code}</p>
                                        </div>

                                        {/* Gate */}
                                        <div className="text-center flex-shrink-0">
                                            {flight.gate ? (
                                                <div className={`px-6 py-3 rounded-xl font-mono font-black text-2xl ${isUrgent
                                                    ? 'bg-gradient-to-br from-amber-500 to-orange-500 text-black animate-pulse shadow-lg shadow-amber-500/30'
                                                    : 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-lg shadow-purple-500/20'
                                                    }`}>
                                                    {flight.gate}
                                                </div>
                                            ) : (
                                                <div className="px-6 py-3 bg-white/5 rounded-xl text-gray-500 font-mono">—</div>
                                            )}
                                            {flight.terminal && (
                                                <p className="text-gray-500 text-xs mt-1">Terminal {flight.terminal}</p>
                                            )}
                                        </div>

                                        {/* Status */}
                                        <div className="w-36 flex-shrink-0 text-right">
                                            <span className={`inline-block px-4 py-2 rounded-xl text-sm font-bold border ${statusInfo.class} ${statusInfo.blink ? 'animate-pulse' : ''}`}>
                                                {statusInfo.label}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* No Flights */}
                {!loading && !error && flights.length === 0 && (
                    <div className="text-center py-20">
                        <div className="text-8xl mb-6 opacity-30">✈️</div>
                        <h3 className="text-2xl font-bold text-gray-400 mb-2">Tidak Ada Penerbangan</h3>
                        <p className="text-gray-600">Tidak ada penerbangan yang dijadwalkan saat ini</p>
                    </div>
                )}
            </main>

            {/* Footer / Running Text */}
            <footer className="fixed bottom-0 left-0 right-0 z-40">
                {airportInfo?.running_text && (
                    <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-violet-600 py-3 overflow-hidden">
                        <div className="running-text text-white font-semibold whitespace-nowrap">
                            📢 {airportInfo.running_text} &nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp; 📢 {airportInfo.running_text} &nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;
                        </div>
                    </div>
                )}
                <div className="bg-[#030712] border-t border-white/10 px-6 py-3 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-2 text-gray-500">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            Live Data
                        </span>
                        {audioEnabled && <span className="text-emerald-400">🔊 Audio Active</span>}
                    </div>
                    <div className="text-gray-600">© 2026 Digital SkyBoard</div>
                </div>
            </footer>

            <div className="h-28" />
        </div>
    );
}
