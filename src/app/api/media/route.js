import { NextResponse } from 'next/server';
import { createServerClient } from '@/src/utils/supabase';

/**
 * GET /api/media
 * List all media files
 */
export async function GET(request) {
    try {
        const supabase = createServerClient();

        const { data, error } = await supabase
            .from('media')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        return NextResponse.json({ media: data });
    } catch (error) {
        console.error('Error fetching media:', error);
        return NextResponse.json(
            { error: 'Failed to fetch media' },
            { status: 500 }
        );
    }
}

/**
 * POST /api/media
 * Upload new media file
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

        const formData = await request.formData();
        const file = formData.get('file');
        const alt_text = formData.get('alt_text');
        const caption = formData.get('caption');

        if (!file) {
            return NextResponse.json(
                { error: 'No file provided' },
                { status: 400 }
            );
        }

        // Upload to Supabase Storage
        const fileName = `${Date.now()}-${file.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
            .from('media')
            .upload(fileName, file);

        if (uploadError) throw uploadError;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
            .from('media')
            .getPublicUrl(fileName);

        // Save metadata to database
        const { data: mediaData, error: dbError } = await supabase
            .from('media')
            .insert({
                url: publicUrl,
                alt_text,
                caption,
                file_size: file.size,
                mime_type: file.type,
                uploaded_by: user.id,
            })
            .select()
            .single();

        if (dbError) throw dbError;

        return NextResponse.json({ media: mediaData }, { status: 201 });
    } catch (error) {
        console.error('Error uploading media:', error);
        return NextResponse.json(
            { error: 'Failed to upload media' },
            { status: 500 }
        );
    }
}

/**
 * DELETE /api/media
 * Delete media file
 */
export async function DELETE(request) {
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

        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');

        if (!id) {
            return NextResponse.json(
                { error: 'Media ID required' },
                { status: 400 }
            );
        }

        // Get media info
        const { data: media } = await supabase
            .from('media')
            .select('url')
            .eq('id', id)
            .single();

        if (media) {
            // Extract file name from URL
            const fileName = media.url.split('/').pop();

            // Delete from storage
            await supabase.storage.from('media').remove([fileName]);
        }

        // Delete from database
        const { error } = await supabase
            .from('media')
            .delete()
            .eq('id', id);

        if (error) throw error;

        return NextResponse.json({ message: 'Media deleted successfully' });
    } catch (error) {
        console.error('Error deleting media:', error);
        return NextResponse.json(
            { error: 'Failed to delete media' },
            { status: 500 }
        );
    }
}
