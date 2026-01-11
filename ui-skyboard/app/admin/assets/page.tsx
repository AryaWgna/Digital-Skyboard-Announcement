'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getUser, logout } from '@/lib/api';
import api from '@/lib/api';
import Swal from 'sweetalert2';

interface Asset {
    id: string;
    filename: string;
    name: string;
    extension: string;
    category: string;
    url: string;
    full_url: string;
    size: number;
    size_formatted: string;
    mime_type: string;
    created_at: string;
    modified_at: string;
}

interface Category {
    name: string;
    label: string;
    count: number;
    path: string;
}

export default function AssetsPage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [user, setUser] = useState<any>(null);
    const [assets, setAssets] = useState<Asset[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('airlines');
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [showRenameModal, setShowRenameModal] = useState(false);
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showPreviewModal, setShowPreviewModal] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
    const [newFilename, setNewFilename] = useState('');
    const [newCategoryName, setNewCategoryName] = useState('');
    const [uploadFilename, setUploadFilename] = useState('');
    const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
    const [dragActive, setDragActive] = useState(false);

    useEffect(() => {
        checkAuth();
    }, []);

    useEffect(() => {
        if (user) {
            loadAssets();
        }
    }, [selectedCategory, user]);

    const checkAuth = async () => {
        const token = localStorage.getItem('auth_token');
        if (!token) {
            router.push('/login');
            return;
        }

        const userData = await getUser();
        if (userData?.success) {
            setUser(userData.data.user);
            loadCategories();
        } else {
            router.push('/login');
        }
    };

    const loadCategories = async () => {
        try {
            const response = await api.get('/assets/categories');
            if (response.data?.success) {
                setCategories(response.data.data);
            }
        } catch (err) {
            console.error('Failed to load categories:', err);
        }
    };

    const loadAssets = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/assets?category=${selectedCategory}`);
            if (response.data?.success) {
                setAssets(response.data.data);
            }
        } catch (err) {
            console.error('Failed to load assets:', err);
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

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = async (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            await uploadFile(e.dataTransfer.files[0]);
        }
    };

    const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            await uploadFile(e.target.files[0]);
        }
    };

    const uploadFile = async (file: File) => {
        setUploading(true);
        setMessage(null);

        const formData = new FormData();
        formData.append('file', file);
        formData.append('category', selectedCategory);
        if (uploadFilename) {
            formData.append('filename', uploadFilename);
        }

        try {
            await api.post('/assets', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });
            setMessage({ type: 'success', text: 'Asset berhasil diupload!' });
            setShowUploadModal(false);
            setUploadFilename('');
            loadAssets();
            loadCategories();
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal mengupload asset' });
        }

        setUploading(false);
        setTimeout(() => setMessage(null), 3000);
    };

    const handleRename = async () => {
        if (!selectedAsset || !newFilename) return;

        try {
            await api.put(`/assets/${selectedAsset.category}/${selectedAsset.filename}`, {
                new_filename: newFilename
            });
            setMessage({ type: 'success', text: 'Asset berhasil di-rename!' });
            setShowRenameModal(false);
            loadAssets();
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal rename asset' });
        }
        setTimeout(() => setMessage(null), 3000);
    };

    const handleDelete = async (asset: Asset) => {
        if (!confirm(`Apakah Anda yakin ingin menghapus "${asset.filename}"?`)) return;

        try {
            await api.delete(`/assets/${asset.category}/${asset.filename}`);
            setMessage({ type: 'success', text: 'Asset berhasil dihapus!' });
            loadAssets();
            loadCategories();
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal menghapus asset' });
        }
        setTimeout(() => setMessage(null), 3000);
    };

    const handleCreateCategory = async () => {
        if (!newCategoryName) return;

        try {
            await api.post('/assets/categories', {
                name: newCategoryName.toLowerCase().replace(/\s+/g, '_')
            });
            setMessage({ type: 'success', text: 'Kategori berhasil dibuat!' });
            setShowCategoryModal(false);
            setNewCategoryName('');
            loadCategories();
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal membuat kategori' });
        }
        setTimeout(() => setMessage(null), 3000);
    };

    const handleDeleteCategory = async (category: Category) => {
        if (category.count > 0) {
            alert('Kategori tidak bisa dihapus karena masih ada asset di dalamnya.');
            return;
        }
        if (!confirm(`Apakah Anda yakin ingin menghapus kategori "${category.label}"?`)) return;

        try {
            await api.delete(`/assets/categories/${category.name}`);
            setMessage({ type: 'success', text: 'Kategori berhasil dihapus!' });
            if (selectedCategory === category.name) {
                setSelectedCategory('airlines');
            }
            loadCategories();
        } catch (err: any) {
            setMessage({ type: 'error', text: err.response?.data?.message || 'Gagal menghapus kategori' });
        }
        setTimeout(() => setMessage(null), 3000);
    };

    const openRenameModal = (asset: Asset) => {
        setSelectedAsset(asset);
        setNewFilename(asset.name);
        setShowRenameModal(true);
    };

    const openPreviewModal = (asset: Asset) => {
        setSelectedAsset(asset);
        setShowPreviewModal(true);
    };

    const copyUrl = (url: string) => {
        navigator.clipboard.writeText(url);
        setMessage({ type: 'success', text: 'URL berhasil disalin!' });
        setTimeout(() => setMessage(null), 2000);
    };

    if (loading && !user) {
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
                                <span className="text-4xl">🖼️</span>
                            </div>
                        </div>
                    </div>
                    <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-purple-400 mb-1">
                        Digital SkyBoard
                    </h1>
                    <p className="text-gray-500 text-sm mb-4">Manajemen Assets</p>
                    <div className="w-48 mx-auto h-1 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full animate-loading-bar" />
                    </div>
                    <p className="text-gray-600 text-xs mt-3">Memuat data assets...</p>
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
                                <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-purple-600 rounded-xl flex items-center justify-center text-xl shadow-lg shadow-purple-500/20">🖼️</div>
                                <div>
                                    <h1 className="text-lg font-bold text-white">Kelola Assets</h1>
                                    <p className="text-purple-300 text-xs">Digital SkyBoard - Asset Manager</p>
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

            <main className="max-w-7xl mx-auto px-4 py-8">
                <div className="flex gap-6">
                    {/* Sidebar - Categories */}
                    <div className="w-64 flex-shrink-0">
                        <div className="card">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-bold text-white">📁 Kategori</h3>
                                <button
                                    onClick={() => setShowCategoryModal(true)}
                                    className="text-blue-400 hover:text-blue-300 text-sm"
                                    title="Tambah Kategori"
                                >
                                    ➕
                                </button>
                            </div>

                            <div className="space-y-2">
                                {categories.map((cat) => (
                                    <div
                                        key={cat.name}
                                        className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-all ${selectedCategory === cat.name
                                            ? 'bg-blue-500/30 text-blue-300'
                                            : 'hover:bg-slate-700 text-gray-400'
                                            }`}
                                        onClick={() => setSelectedCategory(cat.name)}
                                    >
                                        <span className="flex items-center gap-2">
                                            <span className="text-lg">
                                                {cat.name === 'airlines' ? '✈️' :
                                                    cat.name === 'icons' ? '🎨' :
                                                        cat.name === 'backgrounds' ? '🖼️' : '📂'}
                                            </span>
                                            <span className="text-sm">{cat.label}</span>
                                        </span>
                                        <span className="flex items-center gap-2">
                                            <span className="text-xs bg-slate-700 px-2 py-0.5 rounded">
                                                {cat.count}
                                            </span>
                                            {cat.name !== 'airlines' && cat.count === 0 && (
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        handleDeleteCategory(cat);
                                                    }}
                                                    className="text-red-400 hover:text-red-300"
                                                >
                                                    🗑️
                                                </button>
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Main Content - Assets Grid */}
                    <div className="flex-1">
                        {/* Header Actions */}
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h2 className="text-2xl font-bold text-white capitalize">{selectedCategory}</h2>
                                <p className="text-gray-400">{assets.length} files</p>
                            </div>
                            <button onClick={() => setShowUploadModal(true)} className="btn-primary flex items-center gap-2">
                                ⬆️ Upload Asset
                            </button>
                        </div>

                        {/* Upload Drop Zone */}
                        <div
                            className={`mb-6 border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${dragActive
                                ? 'border-blue-500 bg-blue-500/20'
                                : 'border-slate-600 hover:border-slate-500'
                                }`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                onChange={handleFileSelect}
                                className="hidden"
                            />
                            {uploading ? (
                                <div className="flex items-center justify-center gap-3">
                                    <div className="spinner w-6 h-6"></div>
                                    <span className="text-gray-400">Sedang mengupload...</span>
                                </div>
                            ) : (
                                <>
                                    <div className="text-4xl mb-3">📤</div>
                                    <p className="text-gray-400">Drag & drop gambar di sini, atau klik untuk memilih</p>
                                    <p className="text-gray-500 text-sm mt-2">Maksimal 5MB (JPG, PNG, GIF, SVG, WebP)</p>
                                </>
                            )}
                        </div>

                        {/* Assets Grid */}
                        {loading ? (
                            <div className="text-center py-12">
                                <div className="spinner w-12 h-12 mx-auto mb-4"></div>
                                <p className="text-gray-400">Memuat assets...</p>
                            </div>
                        ) : assets.length === 0 ? (
                            <div className="text-center py-12 text-gray-400">
                                <div className="text-6xl mb-4">📭</div>
                                <p>Belum ada asset di kategori ini</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                {assets.map((asset) => (
                                    <div key={asset.id} className="card p-3 group">
                                        {/* Thumbnail */}
                                        <div
                                            className="aspect-square bg-white rounded-lg mb-3 flex items-center justify-center overflow-hidden cursor-pointer relative"
                                            onClick={() => openPreviewModal(asset)}
                                        >
                                            <img
                                                src={asset.full_url}
                                                alt={asset.name}
                                                className="max-w-full max-h-full object-contain"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = '/placeholder.png';
                                                }}
                                            />
                                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                                <span className="text-white text-2xl">🔍</span>
                                            </div>
                                        </div>

                                        {/* Info */}
                                        <div className="text-center">
                                            <p className="text-white font-medium text-sm truncate" title={asset.filename}>
                                                {asset.filename}
                                            </p>
                                            <p className="text-gray-500 text-xs">{asset.size_formatted}</p>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex justify-center gap-2 mt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => copyUrl(asset.full_url)}
                                                className="p-1.5 bg-slate-700 hover:bg-blue-500/30 rounded text-blue-400 text-xs"
                                                title="Copy URL"
                                            >
                                                📋
                                            </button>
                                            <button
                                                onClick={() => openRenameModal(asset)}
                                                className="p-1.5 bg-slate-700 hover:bg-yellow-500/30 rounded text-yellow-400 text-xs"
                                                title="Rename"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                onClick={() => handleDelete(asset)}
                                                className="p-1.5 bg-slate-700 hover:bg-red-500/30 rounded text-red-400 text-xs"
                                                title="Delete"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Upload Modal */}
            {showUploadModal && (
                <div className="modal-overlay" onClick={() => setShowUploadModal(false)}>
                    <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-xl font-bold text-white mb-6">⬆️ Upload Asset Baru</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Kategori</label>
                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    className="input-field w-full"
                                >
                                    {categories.map((cat) => (
                                        <option key={cat.name} value={cat.name}>{cat.label}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Nama File (Opsional)</label>
                                <input
                                    type="text"
                                    value={uploadFilename}
                                    onChange={(e) => setUploadFilename(e.target.value)}
                                    className="input-field w-full"
                                    placeholder="Kosongkan untuk pakai nama asli"
                                />
                            </div>

                            <div
                                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${dragActive
                                    ? 'border-blue-500 bg-blue-500/20'
                                    : 'border-slate-600 hover:border-slate-500'
                                    }`}
                                onDragEnter={handleDrag}
                                onDragLeave={handleDrag}
                                onDragOver={handleDrag}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className="text-4xl mb-3">📤</div>
                                <p className="text-gray-400">Pilih atau drop file gambar</p>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button onClick={() => setShowUploadModal(false)} className="flex-1 btn-secondary">
                                    Batal
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Rename Modal */}
            {showRenameModal && selectedAsset && (
                <div className="modal-overlay" onClick={() => setShowRenameModal(false)}>
                    <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-xl font-bold text-white mb-6">✏️ Rename Asset</h3>

                        <div className="space-y-4">
                            <div className="flex items-center gap-4 p-3 bg-slate-800 rounded-lg">
                                <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center overflow-hidden">
                                    <img
                                        src={selectedAsset.full_url}
                                        alt={selectedAsset.name}
                                        className="max-w-full max-h-full object-contain"
                                    />
                                </div>
                                <div>
                                    <p className="text-white font-medium">{selectedAsset.filename}</p>
                                    <p className="text-gray-400 text-sm">{selectedAsset.size_formatted}</p>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Nama Baru</label>
                                <input
                                    type="text"
                                    value={newFilename}
                                    onChange={(e) => setNewFilename(e.target.value)}
                                    className="input-field w-full"
                                    placeholder="Nama file baru"
                                />
                                <p className="text-gray-500 text-xs mt-1">
                                    Extension .{selectedAsset.extension} akan ditambahkan otomatis
                                </p>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button onClick={() => setShowRenameModal(false)} className="flex-1 btn-secondary">
                                    Batal
                                </button>
                                <button onClick={handleRename} className="flex-1 btn-primary">
                                    💾 Simpan
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Category Modal */}
            {showCategoryModal && (
                <div className="modal-overlay" onClick={() => setShowCategoryModal(false)}>
                    <div className="modal-content max-w-md" onClick={(e) => e.stopPropagation()}>
                        <h3 className="text-xl font-bold text-white mb-6">📁 Buat Kategori Baru</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm text-gray-400 mb-2">Nama Kategori</label>
                                <input
                                    type="text"
                                    value={newCategoryName}
                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                    className="input-field w-full"
                                    placeholder="contoh: backgrounds"
                                />
                                <p className="text-gray-500 text-xs mt-1">
                                    Gunakan huruf kecil, angka, dash atau underscore
                                </p>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button onClick={() => setShowCategoryModal(false)} className="flex-1 btn-secondary">
                                    Batal
                                </button>
                                <button onClick={handleCreateCategory} className="flex-1 btn-primary">
                                    ➕ Buat
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Preview Modal */}
            {showPreviewModal && selectedAsset && (
                <div className="modal-overlay" onClick={() => setShowPreviewModal(false)}>
                    <div className="modal-content max-w-3xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-bold text-white">{selectedAsset.filename}</h3>
                            <button
                                onClick={() => setShowPreviewModal(false)}
                                className="text-gray-400 hover:text-white text-2xl"
                            >
                                ✕
                            </button>
                        </div>

                        {/* Image Preview */}
                        <div className="bg-slate-900 rounded-xl p-4 mb-6 flex items-center justify-center" style={{ minHeight: '300px' }}>
                            <img
                                src={selectedAsset.full_url}
                                alt={selectedAsset.name}
                                className="max-w-full max-h-96 object-contain"
                            />
                        </div>

                        {/* Details */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                                <span className="text-gray-400">Ukuran File:</span>
                                <span className="text-white ml-2">{selectedAsset.size_formatted}</span>
                            </div>
                            <div>
                                <span className="text-gray-400">Tipe:</span>
                                <span className="text-white ml-2">{selectedAsset.mime_type}</span>
                            </div>
                            <div className="col-span-2">
                                <span className="text-gray-400">URL:</span>
                                <div className="flex items-center gap-2 mt-1">
                                    <input
                                        type="text"
                                        value={selectedAsset.full_url}
                                        readOnly
                                        className="input-field flex-1 text-sm"
                                    />
                                    <button
                                        onClick={() => copyUrl(selectedAsset.full_url)}
                                        className="btn-primary text-sm px-4"
                                    >
                                        📋 Copy
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-3 pt-6">
                            <button onClick={() => openRenameModal(selectedAsset)} className="flex-1 btn-secondary">
                                ✏️ Rename
                            </button>
                            <button
                                onClick={() => {
                                    setShowPreviewModal(false);
                                    handleDelete(selectedAsset);
                                }}
                                className="flex-1 btn-secondary text-red-400 border-red-400/50"
                            >
                                🗑️ Delete
                            </button>
                            <a
                                href={selectedAsset.full_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 btn-primary text-center"
                            >
                                🔗 Buka di Tab Baru
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
