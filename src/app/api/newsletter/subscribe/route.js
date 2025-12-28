import { NextResponse } from 'next/server';
import { createServerClient } from '@/src/utils/supabase';

/**
 * POST /api/newsletter/subscribe
 * Subscribe to newsletter
 */
export async function POST(request) {
    try {
        const { email, source = 'website' } = await request.json();

        // Validate email
        if (!email || !email.match(/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/)) {
            return NextResponse.json(
                { error: 'Please provide a valid email address' },
                { status: 400 }
            );
        }

        const supabase = createServerClient();

        // Check if already subscribed
        const { data: existing } = await supabase
            .from('newsletter_subscribers')
            .select('email, is_active')
            .eq('email', email.toLowerCase().trim())
            .single();

        if (existing) {
            if (existing.is_active) {
                return NextResponse.json(
                    {
                        message: '✅ You are already subscribed!',
                        alreadySubscribed: true
                    },
                    { status: 200 }
                );
            } else {
                // Reactivate subscription
                const { error: updateError } = await supabase
                    .from('newsletter_subscribers')
                    .update({ is_active: true })
                    .eq('email', email.toLowerCase().trim());

                if (updateError) throw updateError;

                return NextResponse.json(
                    { message: '🎉 Welcome back! Your subscription has been reactivated.' },
                    { status: 200 }
                );
            }
        }

        // Try to insert new subscriber
        const { data, error } = await supabase
            .from('newsletter_subscribers')
            .insert({
                email: email.toLowerCase().trim(),
                source,
                is_active: true
            })
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json(
            {
                message: '🎉 Successfully subscribed! Check your inbox for confirmation.',
                subscriber: data
            },
            { status: 201 }
        );
    } catch (error) {
        console.error('Newsletter subscription error:', error);
        return NextResponse.json(
            { error: 'Failed to subscribe. Please try again later.' },
            { status: 500 }
        );
    }
}

/**
 * GET /api/newsletter/subscribe
 * Get subscriber count (for stats)
 */
export async function GET() {
    try {
        const supabase = createServerClient();

        const { count, error } = await supabase
            .from('newsletter_subscribers')
            .select('*', { count: 'exact', head: true })
            .eq('is_active', true);

        if (error) throw error;

        return NextResponse.json({ count });
    } catch (error) {
        console.error('Error fetching subscriber count:', error);
        return NextResponse.json(
            { error: 'Failed to fetch subscriber count' },
            { status: 500 }
        );
    }
}
