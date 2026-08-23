import { NextResponse } from 'next/server';
import { validateInput, sanitizationSchemas } from '@/src/lib/security';
import { rateLimiters } from '@/src/lib/security';

/**
 * POST /api/contact
 * Secure proxy for Web3Forms submissions - keeps API key server-side
 */
export async function POST(request) {
  try {
    // Apply rate limiting (100 requests per 15 minutes per IP)
    const clientIP = request.headers.get('x-forwarded-for') ||
                     request.headers.get('x-real-ip') ||
                     'unknown';

    const rateLimitResult = await rateLimiters.formSubmission.check(clientIP);
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        {
          success: false,
          message: 'Too many submissions. Please try again later.',
          retryAfter: rateLimitResult.retryAfter
        },
        { status: 429, headers: { 'Retry-After': String(rateLimitResult.retryAfter) } }
      );
    }

    // Parse and validate input
    const body = await request.json();

    const validatedData = validateInput(sanitizationSchemas.contactForm, {
      name: body.name,
      email: body.email,
      message: body.message,
      botcheck: body.botcheck
    });

    // Honeypot check (spam prevention)
    if (validatedData.botcheck) {
      // Silently reject spam submissions
      return NextResponse.json(
        { success: true, message: 'Form submitted successfully!' }
      );
    }

    // Prepare Web3Forms payload with server-side API key
    const web3FormsPayload = {
      access_key: process.env.WEB3FORMS_ACCESS_KEY,
      subject: 'New Contact Form Submission - BeyondIT Blog',
      from_name: 'BeyondIT Contact Form',
      name: validatedData.name,
      email: validatedData.email,
      message: validatedData.message
    };

    // Submit to Web3Forms from server
    const web3FormsResponse = await fetch('https://api.web3forms.com/submit/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(web3FormsPayload)
    });

    const web3FormsResult = await web3FormsResponse.json();

    if (web3FormsResponse.ok && web3FormsResult.success) {
      return NextResponse.json({
        success: true,
        message: '✅ Form submitted successfully!'
      });
    } else {
      console.error('Web3Forms error:', web3FormsResult);
      return NextResponse.json(
        {
          success: false,
          message: web3FormsResult.message || 'Submission failed. Please try again.'
        },
        { status: 400 }
      );
    }
  } catch (error) {
    if (error.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 400 }
      );
    }

    console.error('Contact form error:', error);
    return NextResponse.json(
      {
        success: false,
        message: 'Something went wrong. Please email directly.'
      },
      { status: 500 }
    );
  }
}
