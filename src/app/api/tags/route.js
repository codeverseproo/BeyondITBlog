import { NextResponse } from 'next/server';
import { createServerClient } from '@/src/utils/supabase';

/**
 * GET /api/tags
 * List all tags
 */
export async function GET() {
    try {
        const supabase = createServerClient();

        const { data, error } = await supabase
            .from('tags')
            .select('*')
            .order('name');

        if (error) throw error;

        return NextResponse.json({ tags: data });
    } catch (error) {
        console.error('Error fetching tags:', error);
        return NextResponse.json(
            { error: 'Failed to fetch tags' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/tags
 * Create new tag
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

        const { name, slug } = await request.json();

        const { data, error } = await supabase
            .from('tags')
            .insert({ name, slug })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ tag: data }, { status: 201 });
    } catch (error) {
        console.error('Error creating tag:', error);
        return NextResponse.json(
            { error: 'Failed to create tag' },
            { status: 500 }
        );
    }
}
