const blogs = JSON.parse(await fs.readFile(
  new URL('../.velite/generated/blogs.json', import.meta.url),
  'utf-8'
));
import siteMetadata from '../src/utils/siteMetaData.js';
import fs from 'fs/promises';
import path from 'path';

const INDEXING_CACHE_FILE = '.indexing-cache.json';

async function loadIndexingCache() {
  try {
    const cacheData = await fs.readFile(INDEXING_CACHE_FILE, 'utf-8');
    return JSON.parse(cacheData);
  } catch {
    return {};
  }
}

async function saveIndexingCache(cache) {
  await fs.writeFile(INDEXING_CACHE_FILE, JSON.stringify(cache, null, 2));
}

async function smartIndexingSubmission() {
  const baseUrl = process.env.SITE_URL || siteMetadata.siteUrl;
  const cache = await loadIndexingCache();
  
  const urlsToUpdate = [];
  const urlsToDelete = [];
  const newCache = {};

  // Check for new or updated blogs
  for (const blog of blogs) {
    if (!blog.isPublished) continue;

    const url = `${baseUrl}${blog.url}`;
    const blogKey = blog.slug;
    const currentHash = `${blog.publishedAt}-${blog.updatedAt || blog.publishedAt}`;

    newCache[blogKey] = {
      url: url,
      hash: currentHash,
      lastIndexed: cache[blogKey]?.lastIndexed || null
    };

    // Check if blog is new or updated
    if (!cache[blogKey] || cache[blogKey].hash !== currentHash) {
      urlsToUpdate.push(url);
      console.log(`Detected ${cache[blogKey] ? 'updated' : 'new'} blog: ${blog.title}`);
    }
  }

  // Check for deleted blogs
  for (const [blogKey, cacheEntry] of Object.entries(cache)) {
    const blogExists = blogs.some(blog => blog.slug === blogKey && blog.isPublished);
    if (!blogExists) {
      urlsToDelete.push(cacheEntry.url);
      console.log(`Detected deleted blog: ${cacheEntry.url}`);
    }
  }

  // Submit updates
  if (urlsToUpdate.length > 0) {
    console.log(`Submitting ${urlsToUpdate.length} URLs for indexing...`);
    
    try {
      const response = await fetch(`${baseUrl}/api/index-bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          urls: urlsToUpdate,
          type: 'URL_UPDATED'
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        console.log(`Successfully submitted ${result.summary.successful} URLs for indexing`);
        
        // Update cache with successful submissions
        const now = new Date().toISOString();
        urlsToUpdate.forEach(url => {
          const blogKey = Object.keys(newCache).find(key => newCache[key].url === url);
          if (blogKey) {
            newCache[blogKey].lastIndexed = now;
          }
        });
      } else {
        console.error('Failed to submit URLs:', result.error);
      }
    } catch (error) {
      console.error('Error submitting URLs:', error);
    }
  }

  // Submit deletions
  if (urlsToDelete.length > 0) {
    console.log(`Submitting ${urlsToDelete.length} URLs for deletion...`);
    
    try {
      const response = await fetch(`${baseUrl}/api/index-bulk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          urls: urlsToDelete,
          type: 'URL_DELETED'
        })
      });

      const result = await response.json();
      
      if (response.ok) {
        console.log(`Successfully submitted ${result.summary.successful} URLs for deletion`);
      } else {
        console.error('Failed to submit deletion URLs:', result.error);
      }
    } catch (error) {
      console.error('Error submitting deletion URLs:', error);
    }
  }

  // Save updated cache
  await saveIndexingCache(newCache);

  if (urlsToUpdate.length === 0 && urlsToDelete.length === 0) {
    console.log('No content changes detected. Skipping indexing submission.');
  }
}

smartIndexingSubmission().catch(console.error);
