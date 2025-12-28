import { NextResponse } from 'next/server';
import { createServerClient } from '@/src/utils/supabase';

/**
 * GET /api/posts/[slug]
 * Fetch a single post by slug
 */
export async function GET(request, { params }) {
    try {
        const { slug } = params;
        const supabase = createServerClient();

        const { data: post, error } = await supabase
            .from('posts')
            .select(`
        *,
        authors (
          name,
          bio,
          avatar_url,
          twitter,
          github,
          linkedin
        ),
        post_categories (
          categories (
            id,
            name,
            slug,
            color
          )
        ),
        post_tags (
          tags (
            id,
            name,
            slug
          )
        )
      `)
            .eq('slug', slug)
            .eq('status', 'published')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return NextResponse.json(
                    { error: 'Post not found' },
                    { status: 404 }
                );
            }
            throw error;
        }

        // Increment view count
        await supabase.rpc('increment_post_views', { post_slug: slug });

        return NextResponse.json({ post });
    } catch (error) {
        console.error('Error fetching post:', error);
        return NextResponse.json(
            { error: 'Failed to fetch post' },
            { status: 500 }
        );
    }
}

/**
 * PUT /api/posts/[slug]
 * Update a post (authenticated)
 */
export async function PUT(request, { params }) {
    try {
        const { slug } = params;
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
            content,
            excerpt,
            featured_image,
            status,
            categories,
            tags,
            meta_title,
            meta_description,
        } = body;

        // Update post
        const { data: post, error: updateError } = await supabase
            .from('posts')
            .update({
                title,
                content,
                excerpt,
                featured_image,
                status,
                meta_title,
                meta_description,
                published_at: status === 'published' && !post?.published_at
                    ? new Date().toISOString()
                    : undefined,
            })
            .eq('slug', slug)
            .select()
            .single();

        if (updateError) throw updateError;

        // Update categories if provided
        if (categories) {
            await supabase.from('post_categories').delete().eq('post_id', post.id);
            if (categories.length > 0) {
                const categoryLinks = categories.map(catId => ({
                    post_id: post.id,
                    category_id: catId,
                }));
                await supabase.from('post_categories').insert(categoryLinks);
            }
        }

        // Update tags if provided
        if (tags) {
            await supabase.from('post_tags').delete().eq('post_id', post.id);
            if (tags.length > 0) {
                const tagLinks = tags.map(tagId => ({
                    post_id: post.id,
                    tag_id: tagId,
                }));
                await supabase.from('post_tags').insert(tagLinks);
            }
        }

        return NextResponse.json({ post });
    } catch (error) {
        console.error('Error updating post:', error);
        return NextResponse.json(
            { error: 'Failed to update post' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/posts/[slug]
 * Delete a post (authenticated)
 */
export async function DELETE(request, { params }) {
    try {
        const { slug } = params;
        const supabase = createServerClient();

        // Check authentication
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError || !user) {
            return NextResponse.json(
                { error: 'Unauthorized' },
                { status: 401 }
            );
        }

        const { error } = await supabase
            .from('posts')
            .delete()
            .eq('slug', slug);

        if (error) throw error;

        return NextResponse.json({ message: 'Post deleted successfully' });
    } catch (error) {
        console.error('Error deleting post:', error);
        return NextResponse.json(
            { error: 'Failed to delete post' },
            { status: 500 }
        );
    }
}
