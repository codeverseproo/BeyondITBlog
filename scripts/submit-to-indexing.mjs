import fs from 'fs/promises';
import path from 'path';
const blogs = JSON.parse(
  await fs.readFile(
    new URL('../.velite/generated/blogs.json', import.meta.url),
    'utf-8'
  )
);
import siteMetadata from '../src/utils/siteMetaData.js';

async function submitBlogUrlsToIndexing() {
  const baseUrl = process.env.SITE_URL || siteMetadata.siteUrl;
  
  // Get all published blog URLs
  const blogUrls = blogs
    .filter(blog => blog.isPublished)
    .map(blog => `${baseUrl}${blog.url}`);

  console.log(`Found ${blogUrls.length} published blog posts to submit for indexing`);

  try {
    const response = await fetch(`${baseUrl}/api/index-bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        urls: blogUrls,
        type: 'URL_UPDATED'
      })
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('Bulk indexing submission completed:', result.summary);
      console.log(`Successfully submitted: ${result.summary.successful} URLs`);
      if (result.summary.failed > 0) {
        console.log(`Failed submissions: ${result.summary.failed} URLs`);
        const failedUrls = result.results.filter(r => !r.success);
        failedUrls.forEach(failure => {
          console.log(`Failed: ${failure.url} - ${failure.error}`);
        });
      }
    } else {
      console.error('Bulk indexing submission failed:', result.error);
    }
  } catch (error) {
    console.error('Error submitting URLs for indexing:', error);
  }
}

// Run the script
submitBlogUrlsToIndexing().catch(console.error);
