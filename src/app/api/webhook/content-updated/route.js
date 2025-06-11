import { NextResponse } from 'next/server';
import googleIndexingService from '@/src/utils/googleIndexing';
import siteMetadata from '@/src/utils/siteMetaData';

export async function POST(request) {
  try {
    // Verify webhook authenticity (implement your own verification logic)
    const authHeader = request.headers.get('authorization');
    const expectedToken = process.env.WEBHOOK_SECRET;
    
    if (!expectedToken || authHeader !== `Bearer ${expectedToken}`) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { action, slug, type = 'blog' } = await request.json();

    if (!slug || !action) {
      return NextResponse.json(
        { error: 'Slug and action are required' },
        { status: 400 }
      );
    }

    const baseUrl = process.env.SITE_URL || siteMetadata.siteUrl;
    let url;
    let indexingType;

    switch (type) {
      case 'blog':
        url = `${baseUrl}/blogs/${slug}`;
        break;
      default:
        return NextResponse.json(
          { error: 'Unsupported content type' },
          { status: 400 }
        );
    }

    switch (action) {
      case 'created':
      case 'updated':
        indexingType = 'URL_UPDATED';
        break;
      case 'deleted':
        indexingType = 'URL_DELETED';
        break;
      default:
        return NextResponse.json(
          { error: 'Unsupported action' },
          { status: 400 }
        );
    }

    const result = await googleIndexingService.submitUrl(url, indexingType);

    return NextResponse.json({
      message: `Content ${action} notification sent`,
      url: url,
      result: result
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
