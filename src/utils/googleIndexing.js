import { google } from 'googleapis';
import dotenv from 'dotenv';
dotenv.config();

class GoogleIndexingService {
  constructor() {
    this.auth = null;
    this.indexing = null;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;

    try {
        // eslint-disable-next-line no-console
        console.log(process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL)
      // Method 1: Using individual environment variables
      if (process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL && process.env.GOOGLE_PRIVATE_KEY) {
        this.auth = new google.auth.GoogleAuth({
          credentials: {
            client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
            private_key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
            project_id: process.env.GOOGLE_PROJECT_ID,
          },
          scopes: ['https://www.googleapis.com/auth/indexing'],
        });
      }
      // Method 2: Using base64-encoded service account key
      else if (process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64) {
        const serviceAccountKey = JSON.parse(
          Buffer.from(process.env.GOOGLE_SERVICE_ACCOUNT_KEY_BASE64, 'base64').toString()
        );
        
        this.auth = new google.auth.GoogleAuth({
          credentials: serviceAccountKey,
          scopes: ['https://www.googleapis.com/auth/indexing'],
        });
      } else {
        throw new Error('Google service account credentials not found in environment variables');
      }

      this.indexing = google.indexing({ version: 'v3', auth: this.auth });
      this.initialized = true;

      // eslint-disable-next-line no-console
      console.log('Google Indexing API initialized successfully');
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to initialize Google Indexing API:', error);
      throw error;
    }
  }

  async submitUrl(url, type = 'URL_UPDATED') {
    await this.initialize();

    try {
    const response = await this.indexing.urlNotifications.publish({
      requestBody: {
        url: url,
        type: type,
      },
    });

    await indexingLogger.success(`Successfully submitted ${type} notification`, {
      url,
      type,
      response: response.data
    });

    return {
      success: true,
      data: response.data,
      url: url,
      type: type
    };
  } catch (error) {
    await indexingLogger.error(`Failed to submit ${type} notification`, {
      url,
      type,
      error: error.message
    });

    return {
      success: false,
      error: error.message,
      url: url,
      type: type
    };
  }
  }

  async submitMultipleUrls(urls, type = 'URL_UPDATED') {
    const results = [];
    
    // Process URLs in batches to avoid rate limiting
    const batchSize = 5;
    for (let i = 0; i < urls.length; i += batchSize) {
      const batch = urls.slice(i, i + batchSize);
      const batchPromises = batch.map(url => this.submitUrl(url, type));
      const batchResults = await Promise.allSettled(batchPromises);
      
      batchResults.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          results.push(result.value);
        } else {
          results.push({
            success: false,
            error: result.reason.message,
            url: batch[index],
            type: type
          });
        }
      });

      // Add delay between batches to respect rate limits
      if (i + batchSize < urls.length) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    return results;
  }

  async getUrlStatus(url) {
    await this.initialize();

    try {
      const response = await this.indexing.urlNotifications.getMetadata({
        url: url,
      });

      return {
        success: true,
        data: response.data,
        url: url
      };
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`Failed to get status for ${url}:`, error);
      return {
        success: false,
        error: error.message,
        url: url
      };
    }
  }
}

// Export singleton instance
const googleIndexingService = new GoogleIndexingService();
export default googleIndexingService;
