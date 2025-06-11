import fs from 'node:fs';
import siteMetadata from '../src/utils/siteMetaData.js';

(async function integrationTest() {
  console.log('Running integration test...');

  // ✅ Read blogs.json manually
  const blogs = JSON.parse(await fs.promises.readFile(
    new URL('../.velite/generated/blogs.json', import.meta.url),
    'utf-8'
  ));

  const baseUrl = process.env.SITE_URL || siteMetadata.siteUrl;

  const sampleBlogs = blogs
    .filter(blog => blog.isPublished)
    .slice(0, 3);

  if (sampleBlogs.length === 0) {
    console.log('No published blogs found for testing');
    return;
  }

  console.log(`Testing with ${sampleBlogs.length} blog posts:`);
  sampleBlogs.forEach(blog => {
    console.log(`- ${blog.title} (${blog.slug})`);
  });

  const testUrls = sampleBlogs.map(blog => `${baseUrl}${blog.url}`);

  try {
    const response = await fetch(`${baseUrl}/api/index-bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        urls: testUrls,
        type: 'URL_UPDATED'
      })
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const result = await response.json();

    console.log('\n✅ Integration test results:');
    console.log(`Total URLs: ${result.summary.total}`);
    console.log(`Successful: ${result.summary.successful}`);
    console.log(`Failed: ${result.summary.failed}`);

    if (result.summary.failed > 0) {
      console.log('\n❌ Failed submissions:');
      result.results
        .filter(r => !r.success)
        .forEach(failure => {
          console.log(`- ${failure.url}: ${failure.error}`);
        });
    }

    console.log('\n✅ Integration test completed successfully!');
  } catch (error) {
    console.error('❌ Integration test failed:', error);
  }
})();

