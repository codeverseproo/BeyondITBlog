import { NextResponse } from 'next/server';
import { createServerClient } from '@/src/utils/supabase';

/**
 * GET /api/posts
 * Fetch all published posts with pagination
 */
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const category = searchParams.get('category');
        const tag = searchParams.get('tag');
        const search = searchParams.get('search');

        const supabase = createServerClient();
        let query = supabase
            .from('posts')
            .select(`
        id,
        title,
        slug,
        excerpt,
        featured_image,
        published_at,
        reading_time,
        authors (name, avatar_url),
        post_categories (categories (name, slug)),
        post_tags (tags (name, slug))
      `)
            .eq('status', 'published')
            .order('published_at', { ascending: false })
            .range((page - 1) * limit, page * limit - 1);

        // Apply filters
        if (category) {
            query = query.contains('post_categories', [{ categories: { slug: category } }]);
        }

        if (tag) {
            query = query.contains('post_tags', [{ tags: { slug: tag } }]);
        }

        if (search) {
            query = query.or(`title.ilike.%${search}%,excerpt.ilike.%${search}%`);
        }

        const { data, error, count } = await query;

        if (error) throw error;

        return NextResponse.json({
            posts: data,
            pagination: {
                page,
                limit,
                total: count,
                totalPages: Math.ceil(count / limit),
            },
        });
    } catch (error) {
        console.error('Error fetching posts:', error);
        return NextResponse.json(
            { error: 'Failed to fetch posts' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/posts
 * Create a new post (authenticated)
 */
export async function POST(request) {
    try {
        const supabase = createServerClient();

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const body = await request.json();
        const {
            title,
            slug,
            content,
            excerpt,
            featured_image,
            status = 'draft',
            categories = [],
            tags = [],
            meta_title,
            meta_description,
        } = body;

        // Create post
        const { data: post, error: postError } = await supabase
            .from('posts')
            .insert({
                title,
                slug,
                content,
                excerpt,
                featured_image,
                status,
                author_id: user.id,
                meta_title,
                meta_description,
                published_at: status === 'published' ? new Date().toISOString() : null,
            })
            .select()
            .single();

        if (postError) throw postError;

        // Add categories
        if (categories.length > 0) {
            const categoryLinks = categories.map(catId => ({
                post_id: post.id,
                category_id: catId,
            }));
            await supabase.from('post_categories').insert(categoryLinks);
        }

        // Add tags
        if (tags.length > 0) {
            const tagLinks = tags.map(tagId => ({
                post_id: post.id,
                tag_id: tagId,
            }));
            await supabase.from('post_tags').insert(tagLinks);
        }

        return NextResponse.json({ post }, { status: 201 });
    } catch (error) {
        console.error('Error creating post:', error);
        return NextResponse.json(
            { error: 'Failed to create post' },
            { status: 500 }
        );
    }
}
