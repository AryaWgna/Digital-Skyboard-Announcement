'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { login } from '@/lib/api';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [currentTime, setCurrentTime] = useState<Date | null>(null);

    useEffect(() => {
        setCurrentTime(new Date());
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);

        // Check if already logged in
        const token = localStorage.getItem('auth_token');
        if (token) {
            router.push('/admin');
        }

        return () => clearInterval(timer);
    }, [router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const result = await login(email, password);
            if (result.success) {
                router.push('/admin');
            } else {
                setError('Login gagal. Periksa email dan password Anda.');
            }
        } catch (err: any) {
            setError(err.response?.data?.message || 'Terjadi kesalahan saat login.');
        }

        setLoading(false);
    };

    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    return (
        <div className="min-h-screen bg-[#030712] flex overflow-hidden">
            {/* Left Side - Decorative Flight Board */}
            <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-[#0f0f1a] via-[#1a1a2e] to-[#030712] flex-col justify-between p-12 overflow-hidden">
                {/* Animated Background Elements - Purple Theme */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute top-20 left-20 w-72 h-72 bg-violet-500/10 rounded-full blur-3xl animate-pulse" />
                    <div className="absolute bottom-40 right-20 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
                    <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />
                </div>

                {/* Grid Lines Effect */}
                <div className="absolute inset-0 opacity-5">
                    <div className="h-full w-full" style={{
                        backgroundImage: 'linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)',
                        backgroundSize: '50px 50px'
                    }} />
                </div>

                {/* Top Content */}
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="relative">
                            <div className="w-16 h-16 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-3xl shadow-2xl shadow-purple-500/30">
                                ✈️
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center text-[10px] font-bold border-2 border-[#030712]">✓</div>
                        </div>
                        <div>
                            <h1 className="text-3xl font-black text-white tracking-tight">DIGITAL SKYBOARD</h1>
                            <p className="text-purple-300 text-sm tracking-widest">FLIGHT INFORMATION DISPLAY SYSTEM</p>
                        </div>
                    </div>
                </div>

                {/* Center - Mock Flight Board */}
                <div className="relative z-10 flex-1 flex items-center justify-center">
                    <div className="w-full max-w-lg">
                        <div className="bg-[#030712]/90 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden shadow-2xl">
                            {/* Board Header - Purple Theme */}
                            <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 px-6 py-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-white font-black tracking-widest text-sm">DEPARTURES</span>
                                    {currentTime && (
                                        <span className="text-white font-mono font-bold text-lg">{formatTime(currentTime)}</span>
                                    )}
                                </div>
                            </div>

                            {/* Mock Flights */}
                            <div className="divide-y divide-white/5">
                                {[
                                    { time: '14:30', flight: 'GA 302', dest: 'SINGAPORE', gate: 'C2', status: 'BOARDING', color: 'text-amber-400' },
                                    { time: '15:15', flight: 'SQ 951', dest: 'TOKYO', gate: 'D1', status: 'ON TIME', color: 'text-emerald-400' },
                                    { time: '15:45', flight: 'JT 188', dest: 'DENPASAR', gate: 'A3', status: 'DELAYED', color: 'text-red-400' },
                                    { time: '16:00', flight: 'QG 710', dest: 'SURABAYA', gate: 'B4', status: 'ON TIME', color: 'text-emerald-400' },
                                ].map((flight, i) => (
                                    <div key={i} className={`grid grid-cols-12 gap-2 px-6 py-4 ${i % 2 === 0 ? 'bg-white/[0.02]' : ''}`}>
                                        <div className="col-span-2 font-mono font-bold text-white">{flight.time}</div>
                                        <div className="col-span-3 font-mono font-bold text-purple-400">{flight.flight}</div>
                                        <div className="col-span-3 text-gray-300">{flight.dest}</div>
                                        <div className="col-span-2 text-center font-mono text-violet-400">{flight.gate}</div>
                                        <div className={`col-span-2 text-right font-bold ${flight.color} ${flight.status === 'BOARDING' ? 'animate-pulse' : ''}`}>
                                            {flight.status}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Stats */}
                <div className="relative z-10 flex items-center justify-between text-sm">
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                            <span className="text-gray-400">System Online</span>
                        </div>
                        <div className="text-gray-500">v2.0.0</div>
                    </div>
                    <div className="text-gray-500">© 2026 Digital SkyBoard</div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="w-full max-w-md">
                    {/* Mobile Logo */}
                    <div className="lg:hidden text-center mb-10">
                        <div className="relative inline-block">
                            <div className="w-20 h-20 bg-gradient-to-br from-violet-500 via-purple-500 to-indigo-600 rounded-2xl flex items-center justify-center text-4xl shadow-2xl shadow-purple-500/30 mx-auto mb-4">
                                ✈️
                            </div>
                            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-xs font-bold border-2 border-[#030712]">✓</div>
                        </div>
                        <h1 className="text-2xl font-black text-white">DIGITAL SKYBOARD</h1>
                        <p className="text-purple-300 text-sm tracking-widest mt-1">ADMIN LOGIN</p>
                    </div>

                    {/* Login Card */}
                    <div className="bg-gradient-to-b from-white/[0.08] to-white/[0.03] backdrop-blur-xl rounded-3xl p-8 border border-purple-500/20 shadow-2xl">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-bold text-white mb-2">Selamat Datang</h2>
                            <p className="text-gray-400">Login untuk mengakses Admin Panel</p>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {error && (
                                <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                                    <span>⚠️</span>
                                    {error}
                                </div>
                            )}

                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                    Email Address
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                                        </svg>
                                    </span>
                                    <input
                                        type="email"
                                        id="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-12 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all"
                                        placeholder="admin@skyboard.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-2">
                                    Password
                                </label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                        </svg>
                                    </span>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        id="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="w-full bg-white/5 border border-white/10 rounded-xl py-4 px-12 pr-12 text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all"
                                        placeholder="••••••••"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition-colors"
                                    >
                                        {showPassword ? '🙈' : '👁️'}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:via-purple-500 hover:to-indigo-500 text-white font-bold py-4 px-6 rounded-xl transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-3"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Memproses...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Login ke Dashboard</span>
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </form>

                        {/* Demo Credentials */}
                        <div className="mt-6 p-4 bg-purple-500/5 rounded-xl border border-purple-500/20">
                            <p className="text-gray-400 text-xs text-center mb-2">Demo Credentials</p>
                            <div className="flex items-center justify-center gap-4 text-sm">
                                <code className="text-purple-400 bg-purple-500/10 px-3 py-1 rounded-lg">admin@skyboard.com</code>
                                <code className="text-purple-400 bg-purple-500/10 px-3 py-1 rounded-lg">password123</code>
                            </div>
                        </div>

                        <div className="mt-6 text-center">
                            <Link href="/" className="text-gray-400 hover:text-purple-400 text-sm transition-colors inline-flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                Kembali ke Display Publik
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
