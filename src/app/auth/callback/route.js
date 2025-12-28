import { NextResponse } from 'next/server';
import { createServerClient } from '@/src/utils/supabase';

export async function GET(request) {
    const requestUrl = new URL(request.url);
    const code = requestUrl.searchParams.get('code');

    if (code) {
        const supabase = createServerClient();
        await supabase.auth.exchangeCodeForSession(code);
    }

    // Redirect to admin dashboard
    return NextResponse.redirect(new URL('/admin', request.url));
}
