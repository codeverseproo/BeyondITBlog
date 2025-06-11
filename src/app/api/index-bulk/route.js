import { NextResponse } from 'next/server';
import googleIndexingService from '@/src/utils/googleIndexing';

export async function POST(request) {
  try {
    const { urls, type = 'URL_UPDATED' } = await request.json();

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      return NextResponse.json(
        { error: 'URLs array is required and must not be empty' },
        { status: 400 }
      );
    }

    // Validate all URLs
    const invalidUrls = [];
    urls.forEach((url, index) => {
      try {
        new URL(url);
      } catch {
        invalidUrls.push({ index, url });
      }
    });

    if (invalidUrls.length > 0) {
      return NextResponse.json(
        { 
          error: 'Invalid URL formats found',
          invalidUrls: invalidUrls
        },
        { status: 400 }
      );
    }

    // Submit all URLs
    const results = await googleIndexingService.submitMultipleUrls(urls, type);

    const successCount = results.filter(r => r.success).length;
    const failureCount = results.filter(r => !r.success).length;

    return NextResponse.json({
      message: `Submitted ${urls.length} URLs`,
      summary: {
        total: urls.length,
        successful: successCount,
        failed: failureCount
      },
      results: results
    });
  } catch (error) {
    console.error('Bulk indexing API route error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
