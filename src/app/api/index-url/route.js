import { NextResponse } from 'next/server';
import googleIndexingService from '@/src/utils/googleIndexing';

export async function POST(request) {
  try {
    const { url, type = 'URL_UPDATED' } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Submit to Google Indexing API
    const result = await googleIndexingService.submitUrl(url, type);

    if (result.success) {
      return NextResponse.json({
        message: 'URL submitted successfully',
        result: result
      });
    } else {
      return NextResponse.json(
        { error: 'Failed to submit URL', details: result.error },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const url = searchParams.get('url');

    if (!url) {
      return NextResponse.json(
        { error: 'URL parameter is required' },
        { status: 400 }
      );
    }

    const result = await googleIndexingService.getUrlStatus(url);

    return NextResponse.json(result);
  } catch (error) {
    console.error('API route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
