'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getUser, logout } from '@/lib/api';
import api from '@/lib/api';
import Swal from 'sweetalert2';

interface Setting {
    id: number;
    key: string;
    value: string;
    type: string;
    description: string;
}

export default function SettingsPage() {
    const router = useRouter();
    const [user, setUser] = useState<any>(null);
    const [settings, setSettings] = useState<Setting[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [formData, setFormData] = useState<Record<string, string>>({});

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
            loadSettings();
        } else {
            router.push('/login');
        }
    };

    const loadSettings = async () => {
        setLoading(true);
        try {
            const response = await api.get('/settings');
            if (response.data?.success) {
                const responseData = response.data.data;

                // Handle both array and object responses
                if (Array.isArray(responseData)) {
                    setSettings(responseData);
                    // Initialize form data from array
                    const data: Record<string, string> = {};
                    responseData.forEach((setting: Setting) => {
                        data[setting.key] = setting.value;
                    });
                    setFormData(data);
                } else if (typeof responseData === 'object' && responseData !== null) {
                    // If it's an object with key-value pairs, convert to array format
                    const settingsArray: Setting[] = Object.entries(responseData).map(([key, value], index) => ({
                        id: index + 1,
                        key: key,
                        value: String(value),
                        type: key === 'running_text' ? 'textarea' : 'text',
                        description: ''
                    }));
                    setSettings(settingsArray);
                    // Initialize form data from object
                    const data: Record<string, string> = {};
                    Object.entries(responseData).forEach(([key, value]) => {
                        data[key] = String(value);
                    });
                    setFormData(data);
                } else {
                    // Fallback to empty settings with defaults
                    setSettings([]);
                    setFormData({
                        airport_name: 'Bandara Internasional Soekarno-Hatta',
                        airport_code: 'CGK',
                        airport_city: 'Jakarta',
                        running_text: 'Selamat datang di Bandara Internasional Soekarno-Hatta. Harap perhatikan jadwal keberangkatan Anda.',
                    });
                }
            }
        } catch (error) {
            console.error('Error loading settings:', error);
            // Set default values on error
            setFormData({
                airport_name: 'Bandara Internasional Soekarno-Hatta',
                airport_code: 'CGK',
                airport_city: 'Jakarta',
                running_text: 'Selamat datang di Bandara Internasional Soekarno-Hatta. Harap perhatikan jadwal keberangkatan Anda.',
            });
        }
        setLoading(false);
    };

    const handleSave = async () => {
        setSaving(true);
        setMessage(null);

        try {
            // Transform object key-value pairs to array of objects {key, value} for backend validation
            const settingsArray = Object.entries(formData).map(([key, value]) => ({
                key,
                value: String(value)
            }));

            await api.put('/settings', { settings: settingsArray });
            setMessage({ type: 'success', text: 'Pengaturan berhasil disimpan!' });
            loadSettings();
        } catch (error: any) {
            console.error('Save settings error:', error);
            setMessage({ type: 'error', text: error.response?.data?.message || 'Gagal menyimpan pengaturan' });
        }

        setSaving(false);
        // setTimeout(() => setMessage(null), 3000); // Removed to keep toast visible longer or let SweetAlert handle it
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

    const getSettingLabel = (key: string) => {
        const labels: Record<string, string> = {
            airport_name: '🏢 Nama Bandara',
            airport_code: '✈️ Kode IATA Bandara',
            airport_city: '🌆 Kota Bandara',
            running_text: '📢 Running Text (Teks Berjalan)',
            refresh_interval: '🔄 Interval Refresh (detik)',
            display_language: '🌐 Bahasa Default',
        };
        return labels[key] || key;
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
                                <span className="text-4xl">⚙️</span>
                            </div>
                        </div>
                    </div>
                    <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-400 mb-1">
                        Digital SkyBoard
                    </h1>
                    <p className="text-gray-500 text-sm mb-4">Pengaturan Sistem</p>
                    <div className="w-48 mx-auto h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full animate-loading-bar" />
                    </div>
                    <p className="text-gray-600 text-xs mt-3">Memuat pengaturan...</p>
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
                                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-purple-500/20">⚙️</div>
                                <div>
                                    <h1 className="text-lg font-bold text-white">Pengaturan Aplikasi</h1>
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

            <main className="max-w-4xl mx-auto px-4 py-8">
                <div className="card">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
                        <span>⚙️</span>
                        Pengaturan Umum
                    </h2>

                    <div className="space-y-6">
                        {settings.map((setting) => (
                            <div key={setting.id} className="space-y-2">
                                <label className="block text-sm font-medium text-gray-300">
                                    {getSettingLabel(setting.key)}
                                </label>
                                <p className="text-xs text-gray-500 mb-2">{setting.description}</p>

                                {setting.type === 'textarea' ? (
                                    <textarea
                                        value={formData[setting.key] || ''}
                                        onChange={(e) => setFormData({ ...formData, [setting.key]: e.target.value })}
                                        className="input-field min-h-[120px] resize-y"
                                        rows={4}
                                    />
                                ) : setting.type === 'select' ? (
                                    <select
                                        value={formData[setting.key] || ''}
                                        onChange={(e) => setFormData({ ...formData, [setting.key]: e.target.value })}
                                        className="input-field"
                                    >
                                        <option value="id">🇮🇩 Indonesia</option>
                                        <option value="en">🇺🇸 English</option>
                                    </select>
                                ) : setting.type === 'number' ? (
                                    <input
                                        type="number"
                                        value={formData[setting.key] || ''}
                                        onChange={(e) => setFormData({ ...formData, [setting.key]: e.target.value })}
                                        className="input-field"
                                        min="5"
                                        max="300"
                                    />
                                ) : (
                                    <input
                                        type="text"
                                        value={formData[setting.key] || ''}
                                        onChange={(e) => setFormData({ ...formData, [setting.key]: e.target.value })}
                                        className="input-field"
                                    />
                                )}
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/10 flex justify-end gap-4">
                        <Link href="/admin" className="btn-secondary">
                            Batal
                        </Link>
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="btn-primary flex items-center gap-2"
                        >
                            {saving ? (
                                <>
                                    <div className="spinner w-5 h-5 border-2"></div>
                                    <span>Menyimpan...</span>
                                </>
                            ) : (
                                <>
                                    <span>💾</span>
                                    <span>Simpan Pengaturan</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* Preview Section */}
                <div className="card mt-6">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <span>👁️</span>
                        Preview Running Text
                    </h3>
                    <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 rounded-lg py-3 overflow-hidden">
                        <div className="running-text text-white font-semibold whitespace-nowrap">
                            📢 {formData.running_text || 'Preview running text akan muncul di sini...'} &nbsp;&nbsp;&nbsp; 📢 {formData.running_text || 'Preview running text akan muncul di sini...'}
                        </div>
                    </div>
                </div>

                {/* Quick Info */}
                <div className="card mt-6 bg-purple-900/20 border-purple-500/30">
                    <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                        <span>💡</span>
                        Tips Penggunaan
                    </h3>
                    <ul className="space-y-2 text-gray-300 text-sm">
                        <li>• <strong>Running Text</strong>: Teks ini akan berjalan di bagian bawah layar display publik</li>
                        <li>• <strong>Interval Refresh</strong>: Seberapa sering data penerbangan diperbarui (dalam detik)</li>
                        <li>• <strong>Bahasa Default</strong>: Bahasa awal tampilan publik (pengunjung bisa mengubahnya)</li>
                        <li>• Perubahan akan langsung terlihat di tampilan publik setelah refresh</li>
                    </ul>
                </div>
            </main>
        </div>
    );
}
