import { NextResponse } from 'next/server';
import { createServerClient } from '@/src/utils/supabase';

/**
 * GET /api/categories
 * List all categories
 */
export async function GET() {
    try {
        const supabase = createServerClient();

        const { data, error } = await supabase
            .from('categories')
            .select('*')
            .order('name');

        if (error) throw error;

        return NextResponse.json({ categories: data });
    } catch (error) {
        console.error('Error fetching categories:', error);
        return NextResponse.json(
            { error: 'Failed to fetch categories' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/categories
 * Create new category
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

        const { name, slug, description, color } = await request.json();

        const { data, error } = await supabase
            .from('categories')
            .insert({ name, slug, description, color })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ category: data }, { status: 201 });
    } catch (error) {
        console.error('Error creating category:', error);
        return NextResponse.json(
            { error: 'Failed to create category' },
            { status: 500 }
        );
    }
}
