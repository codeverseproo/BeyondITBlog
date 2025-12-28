"use client";
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import RichTextEditor from '@/src/components/Editor/RichTextEditor';
import { useForm } from 'react-hook-form';

export default function PostEditor({ postSlug = null }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [content, setContent] = useState('');
    const [categories, setCategories] = useState([]);
    const [tags, setTags] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedTags, setSelectedTags] = useState([]);

    const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
        defaultValues: {
            title: '',
            slug: '',
            excerpt: '',
            featured_image: '',
            status: 'draft',
            meta_title: '',
            meta_description: '',
        },
    });

    // Auto-generate slug from title
    const title = watch('title');
    useEffect(() => {
        if (title && !postSlug) {
            const slug = title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '');
            setValue('slug', slug);
        }
    }, [title, setValue, postSlug]);

    // Load categories and tags
    useEffect(() => {
        // TODO: Fetch from API
        setCategories([
            { id: '1', name: 'Technology', slug: 'technology' },
            { id: '2', name: 'Programming', slug: 'programming' },
        ]);
        setTags([
            { id: '1', name: 'JavaScript', slug: 'javascript' },
            { id: '2', name: 'React', slug: 'react' },
        ]);
    }, []);

    // Load existing post if editing
    useEffect(() => {
        if (postSlug) {
            // TODO: Fetch post data from API
            setLoading(true);
            // Simulated data loading
            setTimeout(() => {
                setLoading(false);
            }, 1000);
        }
    }, [postSlug]);

    const onSubmit = async (data) => {
        setLoading(true);
        try {
            const postData = {
                ...data,
                content,
                categories: selectedCategories,
                tags: selectedTags,
            };

            const method = postSlug ? 'PUT' : 'POST';
            const url = postSlug ? `/api/posts/${postSlug}` : '/api/posts';

            const response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(postData),
            });

            if (response.ok) {
                router.push('/admin/posts');
            } else {
                alert('Failed to save post');
            }
        } catch (error) {
            console.error('Error saving post:', error);
            alert('Error saving post');
        } finally {
            setLoading(false);
        }
    };

    if (loading && postSlug) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold text-white">
                    {postSlug ? 'Edit Post' : 'Create New Post'}
                </h1>
                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-4 py-2 text-gray-300 hover:text-white transition-smooth"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        disabled={loading}
                        className="px-6 py-2 bg-gradient-to-r from-primary to-accent text-white font-semibold rounded-lg hover:opacity-90 transition-smooth disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : postSlug ? 'Update Post' : 'Create Post'}
                    </button>
                </div>
            </div>

            <div className="glass rounded-xl p-6 space-y-6">
                {/* Title */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Title *
                    </label>
                    <input
                        {...register('title', { required: 'Title is required' })}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Enter post title"
                    />
                    {errors.title && (
                        <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>
                    )}
                </div>

                {/* Slug */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Slug *
                    </label>
                    <input
                        {...register('slug', { required: 'Slug is required' })}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="post-url-slug"
                    />
                    {errors.slug && (
                        <p className="mt-1 text-sm text-red-400">{errors.slug.message}</p>
                    )}
                </div>

                {/* Excerpt */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Excerpt
                    </label>
                    <textarea
                        {...register('excerpt')}
                        rows={3}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="Brief description of the post"
                    />
                </div>

                {/* Content Editor */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Content *
                    </label>
                    <RichTextEditor content={content} onChange={setContent} />
                </div>

                {/* Featured Image */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Featured Image URL
                    </label>
                    <input
                        {...register('featured_image')}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                        placeholder="https://example.com/image.jpg"
                    />
                </div>

                {/* Categories & Tags */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Categories
                        </label>
                        <div className="space-y-2">
                            {categories.map((category) => (
                                <label key={category.id} className="flex items-center space-x-2 text-gray-300">
                                    <input
                                        type="checkbox"
                                        checked={selectedCategories.includes(category.id)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedCategories([...selectedCategories, category.id]);
                                            } else {
                                                setSelectedCategories(selectedCategories.filter(id => id !== category.id));
                                            }
                                        }}
                                        className="rounded border-gray-700 bg-gray-800 text-primary focus:ring-primary"
                                    />
                                    <span>{category.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            Tags
                        </label>
                        <div className="space-y-2">
                            {tags.map((tag) => (
                                <label key={tag.id} className="flex items-center space-x-2 text-gray-300">
                                    <input
                                        type="checkbox"
                                        checked={selectedTags.includes(tag.id)}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedTags([...selectedTags, tag.id]);
                                            } else {
                                                setSelectedTags(selectedTags.filter(id => id !== tag.id));
                                            }
                                        }}
                                        className="rounded border-gray-700 bg-gray-800 text-primary focus:ring-primary"
                                    />
                                    <span>{tag.name}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Status */}
                <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                        Status
                    </label>
                    <select
                        {...register('status')}
                        className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary"
                    >
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                        <option value="archived">Archived</option>
                    </select>
                </div>

                {/* SEO Section */}
                <div className="pt-6 border-t border-gray-700">
                    <h3 className="text-lg font-semibold text-white mb-4">SEO Settings</h3>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Meta Title
                            </label>
                            <input
                                {...register('meta_title')}
                                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="SEO title (defaults to post title)"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                Meta Description
                            </label>
                            <textarea
                                {...register('meta_description')}
                                rows={2}
                                className="w-full px-4 py-3 bg-gray-800/50 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary"
                                placeholder="SEO description (defaults to excerpt)"
                            />
                        </div>
                    </div>
                </div>
            </div>
        </form>
    );
}
