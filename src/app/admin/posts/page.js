"use client";
import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function PostsListPage() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchPosts();
    }, [filter]);

    const fetchPosts = async () => {
        setLoading(true);
        try {
            // TODO: Fetch from actual API
            // Simulated data
            setTimeout(() => {
                setPosts([
                    {
                        id: '1',
                        title: 'Getting Started with Next.js 15',
                        slug: 'getting-started-nextjs-15',
                        status: 'published',
                        published_at: '2025-12-20T10:00:00Z',
                        author: { name: 'John Doe' },
                        views: 1250,
                    },
                    {
                        id: '2',
                        title: 'Supabase Authentication Guide',
                        slug: 'supabase-authentication-guide',
                        status: 'draft',
                        published_at: null,
                        author: { name: 'John Doe' },
                        views: 0,
                    },
                ]);
                setLoading(false);
            }, 500);
        } catch (error) {
            console.error('Error fetching posts:', error);
            setLoading(false);
        }
    };

    const deletePost = async (slug) => {
        if (!confirm('Are you sure you want to delete this post?')) return;

        try {
            const response = await fetch(`/api/posts/${slug}`, {
                method: 'DELETE',
            });

            if (response.ok) {
                fetchPosts();
            } else {
                alert('Failed to delete post');
            }
        } catch (error) {
            console.error('Error deleting post:', error);
            alert('Error deleting post');
        }
    };

    const filteredPosts = posts.filter((post) => {
        const matchesSearch = post.title.toLowerCase().includes(search.toLowerCase());
        const matchesFilter = filter === 'all' || post.status === filter;
        return matchesSearch && matchesFilter;
    });

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">Posts</h1>
                <Link href="/admin/posts/new">
                    <button className="px-6 py-2 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-lg hover:opacity-90 transition-smooth">
                        + New Post
                    </button>
                </Link>
            </div>

            {/* Filters */}
            <div className="glass rounded-xl p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search posts..."
                        className="flex-1 px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    <select
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                        className="px-4 py-2 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        <option value="all">All Status</option>
                        <option value="published">Published</option>
                        <option value="draft">Draft</option>
                        <option value="archived">Archived</option>
                    </select>
                </div>
            </div>

            {/* Posts Table */}
            <div className="glass rounded-xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center p-12">
                        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                    </div>
                ) : filteredPosts.length === 0 ? (
                    <div className="text-center p-12 text-gray-400">
                        No posts found. Create your first post!
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-900/50 border-b border-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Title
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Author
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Views
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Date
                                    </th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700">
                                {filteredPosts.map((post) => (
                                    <tr key={post.id} className="hover:bg-gray-800/30 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="text-sm font-medium text-white">{post.title}</div>
                                            <div className="text-xs text-gray-400">/{post.slug}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${post.status === 'published'
                                                        ? 'bg-green-500/20 text-green-400'
                                                        : post.status === 'draft'
                                                            ? 'bg-yellow-500/20 text-yellow-400'
                                                            : 'bg-gray-500/20 text-gray-400'
                                                    }`}
                                            >
                                                {post.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-300">{post.author.name}</td>
                                        <td className="px-6 py-4 text-sm text-gray-300">{post.views}</td>
                                        <td className="px-6 py-4 text-sm text-gray-300">
                                            {post.published_at
                                                ? new Date(post.published_at).toLocaleDateString()
                                                : 'Not published'}
                                        </td>
                                        <td className="px-6 py-4 text-right text-sm space-x-2">
                                            <Link href={`/blogs/${post.slug}`}>
                                                <button className="text-blue-400 hover:text-blue-300">View</button>
                                            </Link>
                                            <Link href={`/admin/posts/edit/${post.slug}`}>
                                                <button className="text-primary hover:text-primary-light">Edit</button>
                                            </Link>
                                            <button
                                                onClick={() => deletePost(post.slug)}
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
        </div>
    );
}
