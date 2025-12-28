"use client";
import { useState, useEffect, useRef } from 'react';

export default function MediaLibraryPage() {
    const [media, setMedia] = useState([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchMedia();
    }, []);

    const fetchMedia = async () => {
        setLoading(true);
        try {
            const response = await fetch('/api/media');
            const data = await response.json();
            setMedia(data.media || []);
        } catch (error) {
            console.error('Error fetching media:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleFileUpload = async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        setUploading(true);

        for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('alt_text', file.name);

            try {
                const response = await fetch('/api/media', {
                    method: 'POST',
                    body: formData,
                });

                if (response.ok) {
                    await fetchMedia();
                }
            } catch (error) {
                console.error('Error uploading file:', error);
            }
        }

        setUploading(false);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const deleteMedia = async (id) => {
        if (!confirm('Are you sure you want to delete this media file?')) return;

        try {
            const response = await fetch(`/api/media?id=${id}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                await fetchMedia();
            }
        } catch (error) {
            console.error('Error deleting media:', error);
        }
    };

    const copyUrl = (url) => {
        navigator.clipboard.writeText(url);
        alert('URL copied to clipboard!');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">Media Library</h1>
                <div className="flex gap-3">
                    <div className="flex gap-1 bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`px-3 py-1 rounded ${viewMode === 'grid' ? 'bg-primary text-white' : 'text-gray-400'
                                }`}
                        >
                            Grid
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-3 py-1 rounded ${viewMode === 'list' ? 'bg-primary text-white' : 'text-gray-400'
                                }`}
                        >
                            List
                        </button>
                    </div>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="px-6 py-2 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-lg hover:opacity-90 transition-smooth disabled:opacity-50"
                    >
                        {uploading ? 'Uploading...' : '+ Upload Media'}
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        onChange={handleFileUpload}
                        className="hidden"
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex items-center justify-center p-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
            ) : media.length === 0 ? (
                <div className="glass rounded-xl p-12 text-center">
                    <p className="text-gray-400 mb-4">No media files yet. Upload your first file!</p>
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="px-6 py-2 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-lg hover:opacity-90 transition-smooth"
                    >
                        Upload Media
                    </button>
                </div>
            ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {media.map((item) => (
                        <div key={item.id} className="glass rounded-lg overflow-hidden group">
                            <div className="aspect-square relative bg-gray-800">
                                {item.mime_type?.startsWith('image/') ? (
                                    <img
                                        src={item.url}
                                        alt={item.alt_text || 'Media'}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">
                                        <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                        </svg>
                                    </div>
                                )}
                                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <button
                                        onClick={() => copyUrl(item.url)}
                                        className="px-3 py-1 bg-primary text-white rounded text-sm hover:bg-primary-dark"
                                    >
                                        Copy URL
                                    </button>
                                    <button
                                        onClick={() => deleteMedia(item.id)}
                                        className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                            <div className="p-3">
                                <p className="text-sm text-white truncate">{item.alt_text || 'Untitled'}</p>
                                <p className="text-xs text-gray-400">
                                    {(item.file_size / 1024).toFixed(1)} KB
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="glass rounded-xl overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-900/50 border-b border-gray-700">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                    Preview
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                    Type
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase">
                                    Size
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {media.map((item) => (
                                <tr key={item.id} className="hover:bg-gray-800/30">
                                    <td className="px-6 py-4">
                                        <div className="w-16 h-16 rounded bg-gray-800 overflow-hidden">
                                            {item.mime_type?.startsWith('image/') ? (
                                                <img
                                                    src={item.url}
                                                    alt={item.alt_text}
                                                    className="w-full h-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex items-center justify-center h-full text-gray-400">
                                                    📹
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-white">{item.alt_text || 'Untitled'}</td>
                                    <td className="px-6 py-4 text-sm text-gray-300">{item.mime_type}</td>
                                    <td className="px-6 py-4 text-sm text-gray-300">
                                        {(item.file_size / 1024).toFixed(1)} KB
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <button
                                            onClick={() => copyUrl(item.url)}
                                            className="text-primary hover:text-primary-light"
                                        >
                                            Copy URL
                                        </button>
                                        <button
                                            onClick={() => deleteMedia(item.id)}
                                            className="text-red-400 hover:text-red-300"
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
