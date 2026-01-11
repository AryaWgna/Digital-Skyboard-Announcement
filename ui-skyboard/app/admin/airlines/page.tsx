'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { fetchAirlines, getUser, logout } from '@/lib/api';
import api from '@/lib/api';
import { Airline } from '@/types/flight';
import Swal from 'sweetalert2';

export default function AirlinesPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [airlines, setAirlines] = useState<Airline[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingAirline, setEditingAirline] = useState<Airline | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        logo_url: '',
        country: '',
        is_active: true,
    });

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
            loadData();
        } else {
            router.push('/login');
        }
    };

    const loadData = async () => {
        setLoading(true);
        const data = await fetchAirlines(false);
        if (data?.success) {
            setAirlines(data.data);
        }
        setLoading(false);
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
            localStorage.removeItem('auth_token');
            localStorage.removeItem('user');
            router.push('/');
        }
    };

    const openAddModal = () => {
        setEditingAirline(null);
        setFormData({
            code: '',
            name: '',
            logo_url: '',
            country: 'Indonesia',
            is_active: true,
        });
        setShowModal(true);
    };

    const openEditModal = (airline: Airline) => {
        setEditingAirline(airline);
        setFormData({
            code: airline.code,
            name: airline.name,
            logo_url: airline.logo_url || '',
            country: airline.country || '',
            is_active: airline.is_active,
        });
        setShowModal(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setMessage(null);

        try {
            if (editingAirline) {
                await api.put(`/airlines/${editingAirline.id}`, formData);
                setMessage({ type: 'success', text: 'Maskapai berhasil diperbarui!' });
            } else {
                await api.post('/airlines', formData);
                setMessage({ type: 'success', text: 'Maskapai berhasil ditambahkan!' });
            }

            setShowModal(false);
            loadData();
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Terjadi kesalahan' });
        }

        setSubmitting(false);
        setTimeout(() => setMessage(null), 3000);
    };

    const handleDelete = async (airlineId: number) => {
        if (!confirm('Apakah Anda yakin ingin menghapus maskapai ini?')) return;

        try {
            await api.delete(`/airlines/${airlineId}`);
            setMessage({ type: 'success', text: 'Maskapai berhasil dihapus!' });
            loadData();
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal menghapus maskapai' });
        }
        setTimeout(() => setMessage(null), 3000);
    };

    const toggleActive = async (airline: Airline) => {
        try {
            await api.put(`/airlines/${airline.id}`, { ...airline, is_active: !airline.is_active });
            setMessage({ type: 'success', text: `Maskapai ${!airline.is_active ? 'diaktifkan' : 'dinonaktifkan'}!` });
            loadData();
        } catch (err) {
            setMessage({ type: 'error', text: 'Gagal mengubah status' });
        }
        setTimeout(() => setMessage(null), 3000);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#030712] via-[#0a0a1a] to-[#030712] flex items-center justify-center">
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-purple-500/10 rounded-full blur-3xl animate-pulse" />
                </div>
                <div className="relative text-center">
                    <div className="relative mb-6">
                        <div className="absolute inset-0 w-32 h-32 mx-auto border-4 border-transparent border-t-purple-500 rounded-full animate-spin" style={{ animationDuration: '2s' }} />
                        <div className="w-32 h-32 mx-auto flex items-center justify-center">
                            <div className="w-20 h-20 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-purple-500/40 animate-pulse">
                                <span className="text-4xl">✈️</span>
                            </div>
                        </div>
                    </div>
                    <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-400 mb-1">
                        Digital SkyBoard
                    </h1>
                    <p className="text-gray-500 text-sm mb-4">Manajemen Maskapai</p>
                    <div className="w-48 mx-auto h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full animate-loading-bar" />
                    </div>
                    <p className="text-gray-600 text-xs mt-3">Memuat data maskapai...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#030712]">
            {/* Header - Unified Purple Theme */}
            <header className="relative overflow-hidden border-b border-purple-500/20">
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/30 via-purple-900/20 to-transparent" />
                <div className="relative max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <Link href="/admin" className="flex items-center gap-2 text-purple-300 hover:text-white transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                <span>Kembali</span>
                            </Link>
                            <div className="w-px h-8 bg-white/10" />
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-purple-500/20">✈️</div>
                                <div>
                                    <h1 className="text-lg font-bold text-white">Kelola Maskapai</h1>
                                    <p className="text-purple-300 text-xs">Digital SkyBoard</p>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="text-gray-400 text-sm hidden md:flex items-center gap-2">
                                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                                {user?.name}
                            </span>
                            <Link href="/" className="h-9 px-4 rounded-lg bg-white/5 text-gray-300 hover:bg-white/10 flex items-center gap-2 transition-all border border-white/10 text-sm">
                                🖥️ Display
                            </Link>
                            <button onClick={handleLogout} className="h-9 px-4 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-sm transition-all">
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Message Toast */}
            {message && (
                <div className={`fixed top-20 right-4 z-50 px-6 py-3 rounded-xl shadow-lg animate-slide-down ${message.type === 'success' ? 'bg-green-500' : 'bg-red-500'
                    } text-white`}>
                    {message.text}
                </div>
            )}

            <main className="max-w-6xl mx-auto px-4 py-8">
                {/* Header Actions */}
                <div className="flex items-center justify-between mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-white">Daftar Maskapai</h2>
                        <p className="text-gray-400">{airlines.length} maskapai terdaftar</p>
                    </div>
                    <button onClick={openAddModal} className="btn-primary flex items-center gap-2">
                        ➕ Tambah Maskapai
                    </button>
                </div>

                {/* Airlines Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {airlines.map((airline) => (
                        <div
                            key={airline.id}
                            className={`card ${airline.is_active ? '' : 'opacity-60'} flex items-center gap-4 relative`}
                        >
                            {/* Logo */}
                            <div className="w-16 h-16 bg-white rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                                {airline.logo_url ? (
                                    <img
                                        src={airline.logo_url}
                                        alt={airline.name}
                                        className="w-14 h-14 object-contain"
                                    />
                                ) : (
                                    <span className="text-3xl">✈️</span>
                                )}
                            </div>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                    <span className="font-bold text-sky-400 font-mono text-lg">{airline.code}</span>
                                    {!airline.is_active && (
                                        <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded">Nonaktif</span>
                                    )}
                                </div>
                                <p className="text-white font-medium truncate">{airline.name}</p>
                                <p className="text-gray-400 text-sm">{airline.country || '-'}</p>
                            </div>

                            {/* Actions */}
                            <div className="flex flex-col gap-1">
                                <button
                                    onClick={() => openEditModal(airline)}
                                    className="p-2 hover:bg-blue-500/20 rounded-lg text-blue-400 text-sm"
                                    title="Edit"
                                >
                                    ✏️
                                </button>
                                <button
                                    onClick={() => toggleActive(airline)}
                                    className={`p-2 rounded-lg text-sm ${airline.is_active ? 'hover:bg-yellow-500/20 text-yellow-400' : 'hover:bg-green-500/20 text-green-400'
                                        }`}
                                    title={airline.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                >
                                    {airline.is_active ? '🚫' : '✅'}
                                </button>
                                <button
                                    onClick={() => handleDelete(airline.id)}
                                    className="p-2 hover:bg-red-500/20 rounded-lg text-red-400 text-sm"
                                    title="Hapus"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {airlines.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                        <div className="text-6xl mb-4">✈️</div>
                        <p>Belum ada data maskapai</p>
                    </div>
                )}
            </main>

            {/* Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-xl font-bold text-white mb-6">
                            {editingAirline ? '✏️ Edit Maskapai' : '➕ Tambah Maskapai Baru'}
                        </h3>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm text-gray-400 mb-2">Kode IATA</label>
                                    <input
                                        type="text"
                                        value={formData.code}
                                        onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                        className="input-field"
                                        placeholder="GA"
                                        maxLength={3}
                                        required
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-sm text-gray-400 mb-2">Nama Maskapai</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="input-field"
                                        placeholder="Garuda Indonesia"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Negara</label>
                                <input
                                    type="text"
                                    value={formData.country}
                                    onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                                    className="input-field"
                                    placeholder="Indonesia"
                                />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">URL Logo</label>
                                <input
                                    type="url"
                                    value={formData.logo_url}
                                    onChange={(e) => setFormData({ ...formData, logo_url: e.target.value })}
                                    className="input-field"
                                    placeholder="http://localhost:8081/images/airlines/GA.png"
                                />
                                <p className="text-xs text-gray-500 mt-1">Format: http://localhost:8081/images/airlines/[KODE].png</p>
                            </div>

                            {/* Logo Preview */}
                            {formData.logo_url && (
                                <div className="flex items-center gap-3 p-3 bg-slate-800 rounded-lg">
                                    <span className="text-gray-400 text-sm">Preview:</span>
                                    <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                                        <img
                                            src={formData.logo_url}
                                            alt="Preview"
                                            className="w-10 h-10 object-contain"
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).style.display = 'none';
                                            }}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    id="is_active"
                                    checked={formData.is_active}
                                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                    className="w-4 h-4 rounded"
                                />
                                <label htmlFor="is_active" className="text-gray-300">✅ Maskapai Aktif</label>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 btn-secondary">
                                    Batal
                                </button>
                                <button type="submit" disabled={submitting} className="flex-1 btn-primary">
                                    {submitting ? 'Menyimpan...' : '💾 Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
