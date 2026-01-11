'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
    fetchFlights,
    fetchFlightStats,
    fetchAirlines,
    createFlight,
    updateFlight,
    updateFlightStatus,
    deleteFlight,
    logout,
    getUser
} from '@/lib/api';
import { Flight, FlightStats, Airline, STATUS_LABELS } from '@/types/flight';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

// Data destinasi populer untuk autofill
const POPULAR_DESTINATIONS = {
    domestic: [
        { city: 'Surabaya', code: 'SUB', gates: ['A1', 'A2', 'A3', 'A4', 'B1', 'B2'], terminals: ['1', '2'] },
        { city: 'Denpasar', code: 'DPS', gates: ['B1', 'B2', 'B3', 'C1', 'C2'], terminals: ['2', '3'] },
        { city: 'Medan', code: 'KNO', gates: ['A1', 'A2', 'B1', 'B2'], terminals: ['1', '2'] },
        { city: 'Makassar', code: 'UPG', gates: ['C1', 'C2', 'C3', 'D1'], terminals: ['1', '2'] },
        { city: 'Yogyakarta', code: 'YIA', gates: ['A1', 'A2', 'A3'], terminals: ['1'] },
        { city: 'Balikpapan', code: 'BPN', gates: ['B1', 'B2', 'C1'], terminals: ['1', '2'] },
        { city: 'Semarang', code: 'SRG', gates: ['A1', 'A2', 'B1'], terminals: ['1'] },
        { city: 'Palembang', code: 'PLM', gates: ['A1', 'A2', 'A3'], terminals: ['1'] },
        { city: 'Manado', code: 'MDC', gates: ['B1', 'B2'], terminals: ['1'] },
        { city: 'Bandung', code: 'BDO', gates: ['A1', 'B1'], terminals: ['1'] },
    ],
    international: [
        { city: 'Singapore', code: 'SIN', gates: ['C1', 'C2', 'C3', 'C4', 'C5'], terminals: ['3'] },
        { city: 'Kuala Lumpur', code: 'KUL', gates: ['C5', 'C6', 'C7', 'C8'], terminals: ['3'] },
        { city: 'Bangkok', code: 'BKK', gates: ['C9', 'C10', 'C11'], terminals: ['3'] },
        { city: 'Hong Kong', code: 'HKG', gates: ['C12', 'C13', 'C14'], terminals: ['3'] },
        { city: 'Tokyo', code: 'NRT', gates: ['D1', 'D2', 'D3'], terminals: ['3'] },
        { city: 'Seoul', code: 'ICN', gates: ['D4', 'D5', 'D6'], terminals: ['3'] },
        { city: 'Dubai', code: 'DXB', gates: ['D7', 'D8'], terminals: ['3'] },
        { city: 'Doha', code: 'DOH', gates: ['D9', 'D10'], terminals: ['3'] },
        { city: 'Sydney', code: 'SYD', gates: ['E1', 'E2', 'E3'], terminals: ['3'] },
        { city: 'Amsterdam', code: 'AMS', gates: ['E4', 'E5'], terminals: ['3'] },
    ]
};

// Maskapai internasional
const INTERNATIONAL_AIRLINES = ['SQ', 'MH', 'CX', 'QR', 'EK', 'TG'];

// Konfigurasi Toast SweetAlert (Dark Theme)
const Toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    background: '#1e293b',
    color: '#fff',
    didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
    }
});


export default function AdminPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [flights, setFlights] = useState<Flight[]>([]);
    const [airlines, setAirlines] = useState<Airline[]>([]);
    const [stats, setStats] = useState<FlightStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingFlight, setEditingFlight] = useState<Flight | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [activeTab, setActiveTab] = useState<'flights' | 'analytics'>('flights');
    const [formData, setFormData] = useState({
        flight_number: '',
        airline_id: '',
        destination_city: '',
        destination_code: '',
        scheduled_time: '',
        gate: '',
        terminal: '',
        status: 'on_time',
        is_international: false,
    });

    const [submitting, setSubmitting] = useState(false);
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
    const [isLive, setIsLive] = useState(true);
    const REFRESH_INTERVAL = 30000; // 30 seconds

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        const token = localStorage.getItem('auth_token');
        if (!token) {
            router.push('/login');
            return;
        }

        const userData = await getUser();
        if (userData?.success) {
            setUser(userData.data.user);
            loadData(); // Initial load with loading spinner
        } else {
            router.push('/login');
        }
    };

    // Initial load - shows loading spinner
    const loadData = async () => {
        setLoading(true);
        const [flightData, statsData, airlineData] = await Promise.all([
            fetchFlights({ per_page: 100 }),
            fetchFlightStats(),
            fetchAirlines(true),
        ]);

        if (flightData?.success) setFlights(flightData.data);
        if (statsData?.success) setStats(statsData.data);
        if (airlineData?.success) setAirlines(airlineData.data);
        setLastUpdated(new Date());
        setLoading(false);
    };

    // Silent refresh - updates data without showing loading spinner
    const silentRefresh = async () => {
        try {
            const [flightData, statsData, airlineData] = await Promise.all([
                fetchFlights({ per_page: 100 }),
                fetchFlightStats(),
                fetchAirlines(true),
            ]);

            if (flightData?.success) setFlights(flightData.data);
            if (statsData?.success) setStats(statsData.data);
            if (airlineData?.success) setAirlines(airlineData.data);
            setLastUpdated(new Date());
        } catch (err) {
            console.log('Silent refresh failed, will retry next interval');
        }
    };

    // Real-time auto-refresh (silent - no loading spinner)
    useEffect(() => {
        if (!user || !isLive) return;

        const interval = setInterval(silentRefresh, REFRESH_INTERVAL);
        return () => clearInterval(interval);
    }, [user, isLive]);

    // Calculate on-time performance percentage
    const getOnTimePerformance = () => {
        if (!stats || stats.total === 0) return 0;
        return ((stats.on_time + stats.departed) / stats.total * 100).toFixed(1);
    };

    // Get peak hour
    const getPeakHour = () => {
        const hourlyStats = getHourlyStats();
        if (hourlyStats.length === 0) return { hour: '--', count: 0 };
        const peak = hourlyStats.reduce((a, b) => a[1] > b[1] ? a : b);
        return { hour: peak[0], count: peak[1] };
    };

    // Format time ago
    const getTimeAgo = (date: Date) => {
        const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
        if (seconds < 60) return `${seconds} detik lalu`;
        const minutes = Math.floor(seconds / 60);
        return `${minutes} menit lalu`;
    };

    const handleLogout = async () => {
        const result = await Swal.fire({
            title: 'Konfirmasi Logout',
            text: 'Apakah Anda yakin ingin keluar dari admin panel?',
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Ya, Logout',
            cancelButtonText: 'Batal',
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            // Clear local storage first
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');

            Toast.fire({
                icon: 'success',
                title: 'Berhasil logout!'
            });

            // Redirect to public display
            router.push('/');
        }
    };

    // Filter flights
    const filteredFlights = flights.filter(flight => {
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            const matchSearch = (
                flight.flight_number.toLowerCase().includes(query) ||
                flight.airline?.name?.toLowerCase().includes(query) ||
                flight.destination_city.toLowerCase().includes(query)
            );
            if (!matchSearch) return false;
        }

        // Date filter
        if (dateFilter) {
            const flightDate = flight.scheduled_time.split('T')[0];
            if (flightDate !== dateFilter) return false;
        }

        // Status filter
        if (statusFilter !== 'all' && flight.status !== statusFilter) {
            return false;
        }

        return true;
    });

    // Export to CSV
    const exportToCSV = () => {
        const headers = ['No. Penerbangan', 'Maskapai', 'Tujuan', 'Kode', 'Waktu', 'Gate', 'Terminal', 'Status'];
        const rows = filteredFlights.map(f => [
            `${f.airline?.code}${f.flight_number}`,
            f.airline?.name || '',
            f.destination_city,
            f.destination_code,
            new Date(f.scheduled_time).toLocaleString('id-ID'),
            f.gate || '-',
            f.terminal || '-',
            STATUS_LABELS[f.status]
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `flights_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();

        Toast.fire({ icon: 'success', title: 'Data berhasil di-export ke CSV!' });
    };

    // Get analytics data
    const getAirlineStats = () => {
        const stats: Record<string, number> = {};
        flights.forEach(f => {
            const name = f.airline?.name || 'Unknown';
            stats[name] = (stats[name] || 0) + 1;
        });
        return Object.entries(stats).sort((a, b) => b[1] - a[1]).slice(0, 6);
    };

    const getDestinationStats = () => {
        const stats: Record<string, number> = {};
        flights.forEach(f => {
            stats[f.destination_city] = (stats[f.destination_city] || 0) + 1;
        });
        return Object.entries(stats).sort((a, b) => b[1] - a[1]).slice(0, 6);
    };

    const getHourlyStats = () => {
        const stats: Record<string, number> = {};
        for (let i = 5; i <= 23; i++) {
            stats[`${i.toString().padStart(2, '0')}:00`] = 0;
        }
        flights.forEach(f => {
            const hour = new Date(f.scheduled_time).getHours();
            const key = `${hour.toString().padStart(2, '0')}:00`;
            if (stats[key] !== undefined) stats[key]++;
        });
        return Object.entries(stats);
    };

    // Fungsi untuk generate nomor penerbangan random
    const generateFlightNumber = () => {
        return Math.floor(100 + Math.random() * 900).toString();
    };

    // Fungsi untuk generate waktu keberangkatan (30 menit - 4 jam ke depan)
    const generateDepartureTime = () => {
        const now = new Date();
        const randomMinutes = Math.floor(30 + Math.random() * 210); // 30-240 menit ke depan
        now.setMinutes(now.getMinutes() + randomMinutes);
        // Round to nearest 5 minutes
        now.setMinutes(Math.round(now.getMinutes() / 5) * 5);
        now.setSeconds(0);
        return now.toISOString().slice(0, 16);
    };

    // Fungsi autofill saat memilih maskapai
    const handleAirlineSelect = (airline: Airline) => {
        // Jika sedang edit, jangan autofill
        if (editingFlight) {
            setFormData({ ...formData, airline_id: airline.id.toString() });
            return;
        }

        // Tentukan apakah maskapai internasional
        const isInternational = INTERNATIONAL_AIRLINES.includes(airline.code);

        // Pilih destinasi secara random
        const destinations = isInternational ? POPULAR_DESTINATIONS.international : POPULAR_DESTINATIONS.domestic;
        const randomDest = destinations[Math.floor(Math.random() * destinations.length)];

        // Pilih gate dan terminal secara random dari destinasi
        const randomGate = randomDest.gates[Math.floor(Math.random() * randomDest.gates.length)];
        const randomTerminal = randomDest.terminals[Math.floor(Math.random() * randomDest.terminals.length)];

        // Update form dengan data autofill
        setFormData({
            flight_number: generateFlightNumber(),
            airline_id: airline.id.toString(),
            destination_city: randomDest.city,
            destination_code: randomDest.code,
            scheduled_time: generateDepartureTime(),
            gate: randomGate,
            terminal: randomTerminal,
            status: 'on_time',
            is_international: isInternational,
        });
    };

    const openAddModal = () => {
        setEditingFlight(null);
        setFormData({
            flight_number: '',
            airline_id: '',
            destination_city: '',
            destination_code: '',
            scheduled_time: new Date().toISOString().slice(0, 16),
            gate: '',
            terminal: '',
            status: 'on_time',
            is_international: false,
        });
        setShowModal(true);
    };

    const openEditModal = (flight: Flight) => {
        setEditingFlight(flight);
        setFormData({
            flight_number: flight.flight_number,
            airline_id: flight.airline_id.toString(),
            destination_city: flight.destination_city,
            destination_code: flight.destination_code,
            scheduled_time: flight.scheduled_time.slice(0, 16),
            gate: flight.gate || '',
            terminal: flight.terminal || '',
            status: flight.status,
            is_international: flight.is_international,
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const data = { ...formData, airline_id: parseInt(formData.airline_id) };

            if (editingFlight) {
                await updateFlight(editingFlight.id, data);
                Toast.fire({ icon: 'success', title: 'Penerbangan berhasil diperbarui!' });
            } else {
                await createFlight(data);
                Toast.fire({ icon: 'success', title: 'Penerbangan berhasil ditambahkan!' });
            }

            setShowModal(false);
            loadData();
        } catch (err: any) {
            console.error("Submit Error:", err);
            const errMsg = err.response?.data?.message || err.message || 'Terjadi kesalahan saat menyimpan data';

            // Tampilkan error detail jika ada validasi dari Laravel
            if (err.response?.data?.errors) {
                const detailedErrors = Object.values(err.response.data.errors).flat().join('\n');
                Swal.fire({
                    icon: 'error',
                    title: 'Gagal Menyimpan',
                    text: errMsg,
                    html: `<pre class="text-left text-sm text-red-400">${detailedErrors}</pre>`,
                    background: '#1e293b',
                    color: '#fff'
                });
            } else {
                Toast.fire({ icon: 'error', title: errMsg });
            }
        }

        setSubmitting(false);
    };

    const handleQuickStatusUpdate = async (flightId: number, newStatus: string) => {
        try {
            await updateFlightStatus(flightId, newStatus);
            Toast.fire({ icon: 'success', title: 'Status berhasil diperbarui!' });
            loadData();
        } catch (err) {
            Toast.fire({ icon: 'error', title: 'Gagal memperbarui status' });
        }
    };

    const handleDelete = async (flightId: number) => {
        const result = await Swal.fire({
            title: 'Hapus Penerbangan?',
            text: "Data yang dihapus tidak dapat dikembalikan!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Ya, Hapus!',
            cancelButtonText: 'Batal',
            background: '#1e293b',
            color: '#fff'
        });

        if (result.isConfirmed) {
            try {
                await deleteFlight(flightId);
                Swal.fire({
                    title: 'Terhapus!',
                    text: 'Penerbangan telah dihapus.',
                    icon: 'success',
                    background: '#1e293b',
                    color: '#fff',
                    timer: 2000,
                    showConfirmButton: false
                });
                loadData();
            } catch (err: any) {
                const errMsg = err.response?.data?.message || 'Gagal menghapus penerbangan';
                Swal.fire({
                    title: 'Error!',
                    text: errMsg,
                    icon: 'error',
                    background: '#1e293b',
                    color: '#fff'
                });
            }
        }
    };

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString('id-ID', {
            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
        });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#030712] via-[#0a0a1a] to-[#030712] flex items-center justify-center">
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
                    <p className="text-gray-400 text-lg mb-2 tracking-widest uppercase">
                        Admin Panel
                    </p>

                    {/* Loading Progress Bar */}
                    <div className="w-64 mx-auto mt-8">
                        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-indigo-500 rounded-full animate-loading-bar" />
                        </div>
                        <p className="text-gray-500 text-sm mt-4 animate-pulse">Memuat dashboard admin...</p>
                    </div>

                    {/* Decorative Dots */}
                    <div className="flex justify-center gap-2 mt-6">
                        <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }} />
                        <div className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                        <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#030712]">
            {/* Header - Unified Purple Theme */}
            <header className="relative overflow-hidden border-b border-purple-500/20">
                {/* Background Gradient */}
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/30 via-purple-900/20 to-transparent" />
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAwIDEwIEwgNDAgMTAgTSAxMCAwIEwgMTAgNDAgTSAwIDIwIEwgNDAgMjAgTSAyMCAwIEwgMjAgNDAgTSAwIDMwIEwgNDAgMzAgTSAzMCAwIEwgMzAgNDAiIGZpbGw9Im5vbmUiIHN0cm9rZT0icmdiYSgyNTUsMjU1LDI1NSwwLjAzKSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')] opacity-50" />

                <div className="relative max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/" className="flex items-center gap-4">
                                <div className="relative">
                                    <div className="w-14 h-14 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-3xl shadow-2xl shadow-purple-500/30">✈️</div>
                                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-[#030712]">✓</div>
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-purple-300 tracking-widest">ADMIN PANEL</p>
                                    <h1 className="text-xl font-black text-white tracking-tight">Digital SkyBoard</h1>
                                </div>
                            </Link>
                        </div>

                        <div className="flex items-center gap-2">
                            <span className="text-gray-400 text-sm hidden md:flex items-center gap-2 mr-2">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                                {user?.name}
                            </span>
                            <Link href="/" className="h-10 px-4 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 flex items-center gap-2 transition-all border border-white/10 text-sm">
                                🖥️ <span className="hidden md:inline">Display</span>
                            </Link>
                            <Link href="/admin/airlines" className="h-10 px-4 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 flex items-center gap-2 transition-all border border-white/10 text-sm">
                                ✈️ <span className="hidden md:inline">Maskapai</span>
                            </Link>
                            <Link href="/admin/assets" className="h-10 px-4 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 flex items-center gap-2 transition-all border border-white/10 text-sm">
                                🖼️ <span className="hidden md:inline">Assets</span>
                            </Link>
                            <Link href="/admin/settings" className="h-10 px-4 rounded-xl bg-white/5 text-gray-300 hover:bg-white/10 flex items-center gap-2 transition-all border border-white/10 text-sm">
                                ⚙️ <span className="hidden md:inline">Pengaturan</span>
                            </Link>
                            <button onClick={handleLogout} className="h-10 px-4 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-sm transition-all">
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Message Toast Removed (Replaced by SweetAlert) */}

            <main className="max-w-7xl mx-auto px-6 py-8">
                {/* Stats Cards - Modern Design */}
                {stats && (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 border border-white/10 hover:border-white/20 transition-all">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl">📊</span>
                                <span className="text-xs text-slate-400 bg-slate-700/50 px-2 py-0.5 rounded-full">Total</span>
                            </div>
                            <p className="text-4xl font-black text-white">{stats.total}</p>
                            <p className="text-slate-400 text-sm mt-1">Penerbangan</p>
                        </div>
                        <div className="bg-gradient-to-br from-emerald-900/50 to-emerald-950/50 rounded-2xl p-5 border border-emerald-500/20 hover:border-emerald-500/40 transition-all">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl">✅</span>
                                <span className="text-xs text-emerald-400 bg-emerald-500/20 px-2 py-0.5 rounded-full">On Time</span>
                            </div>
                            <p className="text-4xl font-black text-emerald-400">{stats.on_time}</p>
                            <p className="text-slate-400 text-sm mt-1">Tepat Waktu</p>
                        </div>
                        <div className="bg-gradient-to-br from-amber-900/50 to-amber-950/50 rounded-2xl p-5 border border-amber-500/20 hover:border-amber-500/40 transition-all">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl">🚶</span>
                                <span className="text-xs text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full">Boarding</span>
                            </div>
                            <p className="text-4xl font-black text-amber-400">{stats.boarding}</p>
                            <p className="text-slate-400 text-sm mt-1">Boarding Now</p>
                        </div>
                        <div className="bg-gradient-to-br from-red-900/50 to-red-950/50 rounded-2xl p-5 border border-red-500/20 hover:border-red-500/40 transition-all">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl">⏱️</span>
                                <span className="text-xs text-red-400 bg-red-500/20 px-2 py-0.5 rounded-full">Delayed</span>
                            </div>
                            <p className="text-4xl font-black text-red-400">{stats.delayed}</p>
                            <p className="text-slate-400 text-sm mt-1">Tertunda</p>
                        </div>
                        <div className="bg-gradient-to-br from-slate-700/50 to-slate-800/50 rounded-2xl p-5 border border-slate-500/20 hover:border-slate-500/40 transition-all">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl">✈️</span>
                                <span className="text-xs text-slate-300 bg-slate-500/20 px-2 py-0.5 rounded-full">Departed</span>
                            </div>
                            <p className="text-4xl font-black text-slate-300">{stats.departed}</p>
                            <p className="text-slate-400 text-sm mt-1">Berangkat</p>
                        </div>
                        <div className="bg-gradient-to-br from-rose-900/50 to-rose-950/50 rounded-2xl p-5 border border-rose-500/20 hover:border-rose-500/40 transition-all">
                            <div className="flex items-center justify-between mb-3">
                                <span className="text-2xl">❌</span>
                                <span className="text-xs text-rose-400 bg-rose-500/20 px-2 py-0.5 rounded-full">Cancelled</span>
                            </div>
                            <p className="text-4xl font-black text-rose-400">{stats.cancelled}</p>
                            <p className="text-slate-400 text-sm mt-1">Dibatalkan</p>
                        </div>
                    </div>
                )}

                {/* Tabs with Live Indicator */}
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-2 bg-slate-900/50 p-1.5 rounded-xl">
                        <button onClick={() => setActiveTab('flights')} className={`px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'flights' ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                            📋 Daftar Penerbangan
                        </button>
                        <button onClick={() => setActiveTab('analytics')} className={`px-6 py-3 rounded-lg font-medium transition-all ${activeTab === 'analytics' ? 'bg-gradient-to-r from-violet-600 to-purple-600 text-white shadow-lg' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                            📊 Analytics
                        </button>
                    </div>

                    {/* Live Indicator */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => setIsLive(!isLive)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${isLive ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-slate-800 border-slate-600 text-gray-400'}`}
                        >
                            <span className={`w-2 h-2 rounded-full ${isLive ? 'bg-emerald-400 animate-pulse' : 'bg-gray-500'}`}></span>
                            {isLive ? 'LIVE' : 'PAUSED'}
                        </button>
                        {lastUpdated && (
                            <span className="text-gray-500 text-sm">
                                Diperbarui: {getTimeAgo(lastUpdated)}
                            </span>
                        )}
                    </div>
                </div>

                {/* Analytics Tab - Premium Design */}
                {activeTab === 'analytics' && stats && (
                    <div className="space-y-6 animate-fade-in">
                        {/* KPI Cards Row */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {/* On-Time Performance */}
                            <div className="relative overflow-hidden bg-gradient-to-br from-emerald-900/40 to-emerald-950/60 rounded-2xl p-6 border border-emerald-500/30">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
                                <div className="relative">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-emerald-400 text-sm font-medium">On-Time Performance</span>
                                        <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-xs rounded-full">LIVE</span>
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <span className="text-5xl font-black text-white">{getOnTimePerformance()}</span>
                                        <span className="text-2xl text-emerald-400 mb-2">%</span>
                                    </div>
                                    <div className="mt-4 h-2 bg-slate-700/50 rounded-full overflow-hidden">
                                        <div className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-1000 ease-out"
                                            style={{ width: `${getOnTimePerformance()}%` }}></div>
                                    </div>
                                    <p className="text-gray-400 text-sm mt-2">Tingkat ketepatan waktu keberangkatan</p>
                                </div>
                            </div>

                            {/* Peak Hour */}
                            <div className="relative overflow-hidden bg-gradient-to-br from-violet-900/40 to-purple-950/60 rounded-2xl p-6 border border-violet-500/30">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-violet-500/10 rounded-full blur-3xl"></div>
                                <div className="relative">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-violet-400 text-sm font-medium">Jam Tersibuk</span>
                                        <span className="px-2 py-0.5 bg-violet-500/20 text-violet-300 text-xs rounded-full">PEAK</span>
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <span className="text-5xl font-black text-white">{getPeakHour().hour.slice(0, 5)}</span>
                                    </div>
                                    <p className="text-gray-400 text-sm mt-4">{getPeakHour().count} penerbangan pada jam ini</p>
                                </div>
                            </div>

                            {/* Total Flights Today */}
                            <div className="relative overflow-hidden bg-gradient-to-br from-cyan-900/40 to-blue-950/60 rounded-2xl p-6 border border-cyan-500/30">
                                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-3xl"></div>
                                <div className="relative">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-cyan-400 text-sm font-medium">Total Penerbangan</span>
                                    </div>
                                    <div className="flex items-end gap-2">
                                        <span className="text-5xl font-black text-white">{stats.total}</span>
                                        <span className="text-lg text-cyan-400 mb-2">flights</span>
                                    </div>
                                    <div className="flex items-center gap-4 mt-4">
                                        <div className="flex items-center gap-1">
                                            <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></span>
                                            <span className="text-gray-400 text-sm">{stats.boarding} boarding</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <span className="w-2 h-2 bg-red-400 rounded-full"></span>
                                            <span className="text-gray-400 text-sm">{stats.delayed} delayed</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Status Distribution - Enhanced */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/80 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold text-white">📊 Status Distribution</h3>
                                    <span className="text-xs text-gray-500">Real-time</span>
                                </div>
                                <div className="flex items-center justify-center">
                                    <div className="relative w-56 h-56">
                                        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                                            {(() => {
                                                const data = [
                                                    { value: stats.on_time, color: '#10b981', label: 'On Time' },
                                                    { value: stats.boarding, color: '#8b5cf6', label: 'Boarding' },
                                                    { value: stats.delayed, color: '#f59e0b', label: 'Delayed' },
                                                    { value: stats.departed, color: '#6b7280', label: 'Departed' },
                                                    { value: stats.cancelled, color: '#ef4444', label: 'Cancelled' },
                                                ];
                                                const total = stats.total || 1;
                                                let cumulative = 0;
                                                return data.map((item, i) => {
                                                    const percentage = (item.value / total) * 100;
                                                    const strokeDasharray = `${percentage} ${100 - percentage}`;
                                                    const strokeDashoffset = -cumulative;
                                                    cumulative += percentage;
                                                    return (
                                                        <circle key={i} cx="50" cy="50" r="40" fill="none" stroke={item.color} strokeWidth="16"
                                                            strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset}
                                                            className="transition-all duration-1000 ease-out"
                                                            style={{ filter: 'drop-shadow(0 0 8px ' + item.color + '40)' }} />
                                                    );
                                                });
                                            })()}
                                        </svg>
                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <div className="text-center">
                                                <p className="text-4xl font-black text-white">{stats.total}</p>
                                                <p className="text-xs text-gray-400">Total Flights</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                {/* Legend */}
                                <div className="grid grid-cols-2 gap-3 mt-6">
                                    {[
                                        { label: 'On Time', value: stats.on_time, color: 'from-emerald-500 to-emerald-400', pct: ((stats.on_time / (stats.total || 1)) * 100).toFixed(1) },
                                        { label: 'Boarding', value: stats.boarding, color: 'from-violet-500 to-violet-400', pct: ((stats.boarding / (stats.total || 1)) * 100).toFixed(1) },
                                        { label: 'Delayed', value: stats.delayed, color: 'from-amber-500 to-amber-400', pct: ((stats.delayed / (stats.total || 1)) * 100).toFixed(1) },
                                        { label: 'Departed', value: stats.departed, color: 'from-gray-500 to-gray-400', pct: ((stats.departed / (stats.total || 1)) * 100).toFixed(1) },
                                        { label: 'Cancelled', value: stats.cancelled, color: 'from-red-500 to-red-400', pct: ((stats.cancelled / (stats.total || 1)) * 100).toFixed(1) },
                                    ].map((item) => (
                                        <div key={item.label} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl">
                                            <div className={`w-3 h-8 rounded-full bg-gradient-to-b ${item.color}`}></div>
                                            <div className="flex-1">
                                                <span className="text-gray-400 text-xs">{item.label}</span>
                                                <div className="flex items-baseline gap-1">
                                                    <span className="text-white font-bold text-lg">{item.value}</span>
                                                    <span className="text-gray-500 text-xs">({item.pct}%)</span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Airline Distribution - Enhanced */}
                            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/80 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold text-white">✈️ Flights by Airline</h3>
                                    <span className="text-emerald-400 text-sm">{airlines.length} maskapai</span>
                                </div>
                                <div className="space-y-4">
                                    {getAirlineStats().slice(0, 6).map(([airline, count], index) => {
                                        const maxCount = Math.max(...getAirlineStats().map(([, c]) => c)) || 1;
                                        const width = (count / maxCount) * 100;
                                        return (
                                            <div key={airline} className="group">
                                                <div className="flex items-center justify-between mb-2">
                                                    <div className="flex items-center gap-3">
                                                        <span className="text-lg">{['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣'][index]}</span>
                                                        <span className="text-white font-medium">{airline}</span>
                                                    </div>
                                                    <span className="text-violet-400 font-bold">{count}</span>
                                                </div>
                                                <div className="w-full h-3 bg-slate-700/50 rounded-full overflow-hidden">
                                                    <div className="h-full bg-gradient-to-r from-violet-600 via-purple-500 to-fuchsia-500 rounded-full transition-all duration-1000 ease-out group-hover:shadow-lg group-hover:shadow-violet-500/30"
                                                        style={{ width: `${width}%` }}></div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Destination & Hourly Charts */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Destination Distribution */}
                            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/80 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                                <h3 className="text-lg font-bold text-white mb-6">🌍 Top Destinations</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    {getDestinationStats().slice(0, 6).map(([dest, count], i) => (
                                        <div key={dest} className="group relative overflow-hidden bg-gradient-to-br from-slate-700/50 to-slate-800/50 rounded-xl p-4 border border-white/5 hover:border-violet-500/30 transition-all hover:scale-[1.02]">
                                            <div className="absolute top-0 right-0 text-4xl opacity-10 group-hover:opacity-20 transition-opacity">
                                                {['🥇', '🥈', '🥉', '4️⃣', '5️⃣', '6️⃣'][i]}
                                            </div>
                                            <p className="text-white font-bold text-lg">{dest}</p>
                                            <p className="text-violet-400 text-2xl font-black">{count}</p>
                                            <p className="text-gray-500 text-xs">penerbangan</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Hourly Distribution - Enhanced Bar Chart */}
                            <div className="bg-gradient-to-br from-slate-800/60 to-slate-900/80 backdrop-blur-xl rounded-2xl p-6 border border-white/10">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-lg font-bold text-white">⏰ Hourly Distribution</h3>
                                    <span className="text-xs text-gray-500">24-hour view</span>
                                </div>
                                <div className="flex items-end gap-1 h-44">
                                    {getHourlyStats().map(([hour, count]) => {
                                        const maxCount = Math.max(...getHourlyStats().map(([, c]) => c)) || 1;
                                        const height = (count / maxCount) * 100;
                                        const isPeak = count === maxCount && count > 0;
                                        return (
                                            <div key={hour} className="flex-1 flex flex-col items-center group">
                                                <div className="relative w-full">
                                                    {isPeak && (
                                                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs text-amber-400 font-bold animate-bounce">🔥</div>
                                                    )}
                                                    <div
                                                        className={`w-full rounded-t transition-all duration-500 ease-out group-hover:scale-x-125 ${isPeak
                                                            ? 'bg-gradient-to-t from-amber-600 via-orange-500 to-yellow-400 shadow-lg shadow-amber-500/30'
                                                            : 'bg-gradient-to-t from-violet-700 via-violet-500 to-violet-400 group-hover:from-violet-600 group-hover:to-violet-300'
                                                            }`}
                                                        style={{ height: `${Math.max(height, 8)}%`, minHeight: '8px' }}
                                                        title={`${hour}: ${count} penerbangan`}
                                                    ></div>
                                                </div>
                                                <span className="text-[9px] text-gray-500 mt-2 transform rotate-45 origin-left">{hour.slice(0, 2)}</span>
                                            </div>
                                        );
                                    })}
                                </div>
                                <div className="flex items-center justify-center gap-4 mt-4 text-xs text-gray-500">
                                    <span>Peak: <span className="text-amber-400 font-bold">{getPeakHour().hour}</span></span>
                                    <span>•</span>
                                    <span><span className="text-violet-400 font-bold">{getPeakHour().count}</span> flights at peak</span>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Flights Tab */}
                {activeTab === 'flights' && (
                    <>
                        {/* Quick Actions - No Duplicates (Maskapai, Assets, Pengaturan already in header) */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                            <button onClick={openAddModal} className="group bg-gradient-to-br from-violet-500/20 to-purple-600/10 hover:from-violet-500/30 hover:to-purple-600/20 rounded-2xl p-6 border border-violet-500/30 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-violet-500/20">
                                <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-violet-500/30">➕</div>
                                <p className="text-white font-bold text-lg">Tambah Penerbangan</p>
                                <p className="text-violet-300/60 text-sm mt-1">Buat jadwal penerbangan baru</p>
                            </button>
                            <button onClick={exportToCSV} className="group bg-gradient-to-br from-cyan-500/20 to-blue-600/10 hover:from-cyan-500/30 hover:to-blue-600/20 rounded-2xl p-6 border border-cyan-500/30 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-cyan-500/20">
                                <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-cyan-500/30">📤</div>
                                <p className="text-white font-bold text-lg">Export Data</p>
                                <p className="text-cyan-300/60 text-sm mt-1">{filteredFlights.length} penerbangan ke CSV</p>
                            </button>
                            <button onClick={loadData} className="group bg-gradient-to-br from-emerald-500/20 to-green-600/10 hover:from-emerald-500/30 hover:to-green-600/20 rounded-2xl p-6 border border-emerald-500/30 transition-all hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-500/20">
                                <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-green-600 rounded-xl flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition-transform shadow-lg shadow-emerald-500/30">�</div>
                                <p className="text-white font-bold text-lg">Refresh Data</p>
                                <p className="text-emerald-300/60 text-sm mt-1">Perbarui daftar penerbangan</p>
                            </button>
                        </div>

                        {/* Filters */}
                        <div className="flex flex-wrap gap-4 mb-4">
                            <div className="relative flex-1 min-w-[200px]">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                                <input type="text" placeholder="Cari penerbangan..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full input-field pl-12" />
                            </div>
                            <div className="flex gap-2">
                                <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="input-field" />
                                <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field">
                                    <option value="all" style={{ backgroundColor: '#1e293b', color: 'white' }}>Semua Status</option>
                                    {Object.entries(STATUS_LABELS).map(([key, label]) => (
                                        <option key={key} value={key} style={{ backgroundColor: '#1e293b', color: 'white' }}>{label}</option>
                                    ))}
                                </select>
                                {(dateFilter || statusFilter !== 'all') && (
                                    <button onClick={() => { setDateFilter(''); setStatusFilter('all'); }} className="btn-secondary text-sm">Reset</button>
                                )}
                            </div>
                        </div>

                        {/* Flights Table */}
                        <div className="card overflow-x-auto">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-xl font-bold text-white">📋 Daftar Penerbangan</h2>
                                <span className="text-gray-400 text-sm">{filteredFlights.length} penerbangan</span>
                            </div>

                            <table className="w-full text-left">
                                <thead className="border-b border-white/10">
                                    <tr className="text-gray-400 text-sm uppercase">
                                        <th className="pb-4 pr-4">Waktu</th>
                                        <th className="pb-4 pr-4">No. Penerbangan</th>
                                        <th className="pb-4 pr-4">Maskapai</th>
                                        <th className="pb-4 pr-4">Tujuan</th>
                                        <th className="pb-4 pr-4 text-center">Gate</th>
                                        <th className="pb-4 pr-4 text-center">Status</th>
                                        <th className="pb-4 text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredFlights.map((flight) => (
                                        <tr key={flight.id} className="hover:bg-white/5 transition-colors">
                                            <td className="py-4 pr-4"><span className="font-mono text-white">{formatDateTime(flight.scheduled_time)}</span></td>
                                            <td className="py-4 pr-4"><span className="font-mono font-bold text-sky-400">{flight.airline?.code}{flight.flight_number}</span></td>
                                            <td className="py-4 pr-4 text-white">{flight.airline?.name}</td>
                                            <td className="py-4 pr-4"><span className="text-white">{flight.destination_city}</span> <span className="text-gray-400 text-sm">({flight.destination_code})</span></td>
                                            <td className="py-4 pr-4 text-center"><span className="gate-badge text-sm">{flight.gate || '-'}</span></td>
                                            <td className="py-4 pr-4 text-center">
                                                <select value={flight.status} onChange={(e) => handleQuickStatusUpdate(flight.id, e.target.value)}
                                                    className={`status-badge status-${flight.status} cursor-pointer border-0 appearance-none text-center`}>
                                                    {Object.entries(STATUS_LABELS).map(([key, label]) => (<option key={key} value={key} className="bg-slate-800 text-white">{label}</option>))}
                                                </select>
                                            </td>
                                            <td className="py-4 text-center">
                                                <div className="flex items-center justify-center gap-2">
                                                    <button onClick={() => openEditModal(flight)} className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400">✏️</button>
                                                    <button onClick={() => handleDelete(flight.id)} className="p-2 hover:bg-red-500/20 rounded-lg text-red-400">🗑️</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {filteredFlights.length === 0 && (
                                <div className="text-center py-12 text-gray-400">
                                    {searchQuery || dateFilter || statusFilter !== 'all' ? 'Tidak ada hasil dengan filter ini' : 'Belum ada data penerbangan'}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </main>

            {/* Sidebar Panel - Right Side */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex justify-end" onClick={() => setShowModal(false)}>
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

                    {/* Sidebar Panel */}
                    <div
                        className="relative w-full max-w-md h-full bg-slate-900 border-l border-white/10 shadow-2xl flex flex-col animate-slide-in-right"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Header */}
                        <div className="p-5 border-b border-white/10 flex items-center justify-between flex-shrink-0">
                            <h3 className="text-xl font-bold text-white">
                                {editingFlight ? '✏️ Edit Penerbangan' : '➕ Tambah Penerbangan'}
                            </h3>
                            <button
                                onClick={() => setShowModal(false)}
                                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 flex items-center justify-center text-gray-400 hover:text-white transition-colors"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Body - Scrollable */}
                        <div className="flex-1 overflow-y-auto p-5">
                            <form id="flight-form" onSubmit={handleSubmit} className="space-y-4">

                                {/* Pilih Maskapai */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-2">✈️ Pilih Maskapai</label>
                                    <div className="grid grid-cols-4 gap-2 p-2 bg-slate-800/50 rounded-xl max-h-36 overflow-y-auto">
                                        {airlines.map((airline) => (
                                            <button
                                                key={airline.id}
                                                type="button"
                                                onClick={() => handleAirlineSelect(airline)}
                                                className={`flex flex-col items-center gap-1 p-2 rounded-lg transition-all ${formData.airline_id === airline.id.toString()
                                                    ? 'bg-blue-600 ring-2 ring-blue-400 scale-105'
                                                    : 'bg-slate-700 hover:bg-slate-600 hover:scale-102'
                                                    }`}
                                            >
                                                <div className="w-9 h-9 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                                                    {airline.logo_url ? (
                                                        <img src={airline.logo_url} alt={airline.name} className="w-7 h-7 object-contain"
                                                            onError={(e) => { (e.target as HTMLImageElement).src = ''; (e.target as HTMLImageElement).parentElement!.innerHTML = '<span class="text-sm">✈️</span>'; }} />
                                                    ) : (
                                                        <span className="text-sm">✈️</span>
                                                    )}
                                                </div>
                                                <span className={`text-xs font-bold ${formData.airline_id === airline.id.toString() ? 'text-white' : 'text-sky-400'}`}>
                                                    {airline.code}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Preview Maskapai Terpilih */}
                                {formData.airline_id && (
                                    <div className="p-4 bg-gradient-to-r from-blue-900/60 to-purple-900/40 rounded-xl border border-blue-500/30 animate-fade-in">
                                        {(() => {
                                            const selectedAirline = airlines.find(a => a.id.toString() === formData.airline_id);
                                            if (!selectedAirline) return null;
                                            return (
                                                <div className="flex items-center gap-4">
                                                    <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center overflow-hidden shadow-lg flex-shrink-0">
                                                        {selectedAirline.logo_url ? (
                                                            <img src={selectedAirline.logo_url} alt={selectedAirline.name} className="w-11 h-11 object-contain" />
                                                        ) : (
                                                            <span className="text-2xl">✈️</span>
                                                        )}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-white font-bold truncate">{selectedAirline.name}</p>
                                                        <p className="text-blue-300 text-sm">{selectedAirline.country}</p>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-gray-400 text-xs">FLIGHT</p>
                                                        <p className="text-sky-400 font-mono text-xl font-bold">{selectedAirline.code}{formData.flight_number || '---'}</p>
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </div>
                                )}

                                {/* Nomor Penerbangan & Waktu */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">No. Penerbangan *</label>
                                        <input
                                            type="text"
                                            value={formData.flight_number}
                                            onChange={(e) => setFormData({ ...formData, flight_number: e.target.value })}
                                            className="input-field"
                                            placeholder="Contoh: 302"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Waktu Berangkat *</label>
                                        <input
                                            type="datetime-local"
                                            value={formData.scheduled_time}
                                            onChange={(e) => setFormData({ ...formData, scheduled_time: e.target.value })}
                                            className="input-field"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Destinasi */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Kota Tujuan *</label>
                                        <input
                                            type="text"
                                            value={formData.destination_city}
                                            onChange={(e) => setFormData({ ...formData, destination_city: e.target.value })}
                                            className="input-field"
                                            placeholder="Contoh: Surabaya"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Kode Bandara *</label>
                                        <input
                                            type="text"
                                            value={formData.destination_code}
                                            onChange={(e) => setFormData({ ...formData, destination_code: e.target.value.toUpperCase() })}
                                            className="input-field"
                                            placeholder="Contoh: SUB"
                                            maxLength={5}
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Gate, Terminal, Status */}
                                <div className="grid grid-cols-3 gap-3">
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Gate</label>
                                        <input
                                            type="text"
                                            value={formData.gate}
                                            onChange={(e) => setFormData({ ...formData, gate: e.target.value })}
                                            className="input-field"
                                            placeholder="A1"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Terminal</label>
                                        <input
                                            type="text"
                                            value={formData.terminal}
                                            onChange={(e) => setFormData({ ...formData, terminal: e.target.value })}
                                            className="input-field"
                                            placeholder="2"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm text-gray-400 mb-1">Status</label>
                                        <select
                                            value={formData.status}
                                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                            className="input-field"
                                        >
                                            {Object.entries(STATUS_LABELS).map(([key, label]) => (
                                                <option key={key} value={key} style={{ backgroundColor: '#1e293b', color: 'white' }}>{label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {/* International Checkbox */}
                                <div className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-lg">
                                    <input
                                        type="checkbox"
                                        id="is_international"
                                        checked={formData.is_international}
                                        onChange={(e) => setFormData({ ...formData, is_international: e.target.checked })}
                                        className="w-5 h-5 rounded accent-blue-500"
                                    />
                                    <label htmlFor="is_international" className="text-gray-300 flex items-center gap-2">
                                        🌍 Penerbangan Internasional
                                    </label>
                                </div>
                            </form>
                        </div>

                        {/* Footer - Fixed */}
                        <div className="p-5 border-t border-white/10 flex gap-3 flex-shrink-0 bg-slate-900/95">
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="flex-1 btn-secondary py-3"
                            >
                                ❌ Batal
                            </button>
                            <button
                                type="submit"
                                form="flight-form"
                                disabled={submitting}
                                className="flex-1 btn-primary py-3"
                            >
                                {submitting ? '⏳ Menyimpan...' : '💾 Simpan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
