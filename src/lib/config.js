/**
 * Environment Configuration Module
 *
 * Provides centralized, type-safe access to environment variables with:
 * - Validation and required variable checks
 * - Helpful error messages for missing configuration
 * - Default values for development
 * - Separation of client-side vs server-side variables
 */

// ============================================================================
// CONFIGURATION TYPES
// ============================================================================

/**
 * @typedef {Object} AppConfig
 * @property {string} siteUrl - Public site URL
 * @property {string} appVersion - Application version
 * @property {'development' | 'production' | 'test'} nodeEnv - Node environment
 */

/**
 * @typedef {Object} DatabaseConfig
 * @property {string} uri - Database connection URI
 * @property {'postgresql' | 'mongodb' | null} type - Database type
 */

/**
 * @typedef {Object} SupabaseConfig
 * @property {string} url - Supabase project URL
 * @property {string} anonKey - Anonymous key (safe for client-side)
 * @property {boolean} enabled - Whether Supabase is configured
 */

/**
 * @typedef {Object} BeehiivConfig
 * @property {string} apiKey - API key (server-side only)
 * @property {string} publicationId - Publication ID
 * @property {boolean} enabled - Whether Beehiiv is configured
 */

/**
 * @typedef {Object} GoogleIndexingConfig
 * @property {string} serviceAccountEmail - Service account email
 * @property {string} privateKey - Private key
 * @property {string} projectId - Google Cloud project ID
 * @property {string} keyBase64 - Base64-encoded service account JSON
 * @property {boolean} enabled - Whether Google Indexing is configured
 */

/**
 * @typedef {Object} SecurityConfig
 * @property {string} cspReportUri - CSP report URI
 * @property {string} webhookSecret - Webhook verification secret
 */

/**
 * @typedef {Object} LogConfig
 * @property {'trace' | 'debug' | 'info' | 'warn' | 'error' | 'fatal'} level - Log level
 * @property {boolean} jsonOutput - Force JSON output
 */

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Get environment variable with optional default
 * @param {string} key - Environment variable name
 * @param {string} [defaultValue] - Default value if not set
 * @returns {string | undefined}
 */
function getEnv(key, defaultValue) {
  const value = process.env[key];
  if (value !== undefined && value !== '') {
    return value;
  }
  return defaultValue;
}

/**
 * Get required environment variable with helpful error
 * @param {string} key - Environment variable name
 * @param {string} [description] - Description for error message
 * @throws {Error} If variable is not set
 * @returns {string}
 */
function getRequiredEnv(key, description) {
  const value = process.env[key];
  if (value === undefined || value === '') {
    const desc = description ? ` (${description})` : '';
    throw new Error(
      `Missing required environment variable: ${key}${desc}\n` +
      `Please set ${key} in your .env.local file or environment.\n` +
      `See .env.example for reference.`
    );
  }
  return value;
}

/**
 * Parse boolean environment variable
 * @param {string} key - Environment variable name
 * @param {boolean} [defaultValue=false] - Default value
 * @returns {boolean}
 */
function getBoolEnv(key, defaultValue = false) {
  const value = process.env[key];
  if (value === undefined || value === '') {
    return defaultValue;
  }
  return value === 'true' || value === '1' || value === 'yes';
}

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @param {string} context - Context for error message
 * @returns {string}
 */
function validateUrl(url, context) {
  try {
    new URL(url);
    return url;
  } catch {
    throw new Error(
      `Invalid URL for ${context}: "${url}"\n` +
      `Please provide a valid URL including protocol (e.g., https://example.com)`
    );
  }
}

// ============================================================================
// ENVIRONMENT DETECTION
// ============================================================================

/**
 * Check if running in development
 * @returns {boolean}
 */
export const isDevelopment = () =>
  process.env.NODE_ENV === 'development' || process.env.NODE_ENV === undefined;

/**
 * Check if running in production
 * @returns {boolean}
 */
export const isProduction = () => process.env.NODE_ENV === 'production';

/**
 * Check if running in test environment
 * @returns {boolean}
 */
export const isTest = () => process.env.NODE_ENV === 'test';

// ============================================================================
// CONFIGURATION OBJECTS
// ============================================================================

/**
 * Core application configuration
 * @returns {AppConfig}
 */
export const appConfig = {
  get siteUrl() {
    return validateUrl(
      getEnv('NEXT_PUBLIC_SITE_URL', 'https://beyondit.blog'),
      'NEXT_PUBLIC_SITE_URL'
    );
  },

  get appVersion() {
    return getEnv('APP_VERSION', process.env.npm_package_version || '1.0.0');
  },

  get nodeEnv() {
    return getEnv('NODE_ENV', 'development');
  },
};

/**
 * Database configuration
 * @returns {DatabaseConfig}
 */
export const databaseConfig = {
  get uri() {
    // Check multiple possible database URL variables
    const uri =
      process.env.DATABASE_URI ||
      process.env.POSTGRES_URL ||
      process.env.MONGODB_URI;

    if (!uri && isProduction()) {
      console.warn(
        'Warning: Database URL not set. ' +
        'Set DATABASE_URI, POSTGRES_URL, or MONGODB_URI.'
      );
    }

    return uri || null;
  },

  get type() {
    const uri = this.uri;
    if (!uri) return null;
    if (uri.startsWith('postgres')) return 'postgresql';
    if (uri.startsWith('mongodb')) return 'mongodb';
    return null;
  },
};

/**
 * Payload CMS configuration
 * @returns {{ secret: string | null, configured: boolean }}
 */
export const payloadConfig = {
  get secret() {
    return getEnv('PAYLOAD_SECRET', null);
  },

  get configured() {
    return !!this.secret && this.secret.length >= 32;
  },

  validate() {
    if (isProduction() && !this.configured) {
      throw new Error(
        'PAYLOAD_SECRET is required in production.\n' +
        'Generate with: openssl rand -base64 32\n' +
        'Minimum 32 characters recommended.'
      );
    }
  },
};

/**
 * Supabase configuration (client-side safe)
 * @returns {SupabaseConfig}
 */
export const supabaseConfig = {
  get url() {
    return getEnv('NEXT_PUBLIC_SUPABASE_URL', null);
  },

  get anonKey() {
    return getEnv('NEXT_PUBLIC_SUPABASE_ANON_KEY', null);
  },

  get enabled() {
    return !!(this.url && this.anonKey);
  },

  validate() {
    if (this.url && !this.anonKey) {
      throw new Error(
        'NEXT_PUBLIC_SUPABASE_URL is set but NEXT_PUBLIC_SUPABASE_ANON_KEY is missing.\n' +
        'Both must be set for Supabase to work.'
      );
    }
    if (this.anonKey && !this.url) {
      throw new Error(
        'NEXT_PUBLIC_SUPABASE_ANON_KEY is set but NEXT_PUBLIC_SUPABASE_URL is missing.\n' +
        'Both must be set for Supabase to work.'
      );
    }
  },
};

/**
 * Beehiiv newsletter configuration (server-side only)
 * @returns {BeehiivConfig}
 */
export const beehiivConfig = {
  get apiKey() {
    return getEnv('BEEHIIV_API_KEY', null);
  },

  get publicationId() {
    return getEnv('BEEHIIV_PUBLICATION_ID', null);
  },

  get enabled() {
    return !!(this.apiKey && this.publicationId);
  },

  validate() {
    if (this.apiKey && !this.publicationId) {
      throw new Error(
        'BEEHIIV_API_KEY is set but BEEHIIV_PUBLICATION_ID is missing.\n' +
        'Both must be set for Beehiiv integration to work.'
      );
    }
    if (this.publicationId && !this.apiKey) {
      throw new Error(
        'BEEHIIV_PUBLICATION_ID is set but BEEHIIV_API_KEY is missing.\n' +
        'Both must be set for Beehiiv integration to work.'
      );
    }
  },
};

/**
 * Google Indexing API configuration (server-side only)
 * @returns {GoogleIndexingConfig}
 */
export const googleIndexingConfig = {
  get serviceAccountEmail() {
    return getEnv('GOOGLE_SERVICE_ACCOUNT_EMAIL', null);
  },

  get privateKey() {
    const key = getEnv('GOOGLE_PRIVATE_KEY', null);
    if (key) {
      // Handle escaped newlines
      return key.replace(/\\n/g, '\n');
    }
    return null;
  },

  get projectId() {
    return getEnv('GOOGLE_PROJECT_ID', null);
  },

  get keyBase64() {
    return getEnv('GOOGLE_SERVICE_ACCOUNT_KEY_BASE64', null);
  },

  get enabled() {
    // Enabled if either individual credentials OR base64 key is set
    return !!(
      (this.serviceAccountEmail && this.privateKey) ||
      this.keyBase64
    );
  },

  getCredentials() {
    if (this.keyBase64) {
      try {
        return JSON.parse(
          Buffer.from(this.keyBase64, 'base64').toString('utf-8')
        );
      } catch (error) {
        throw new Error(
          'Failed to parse GOOGLE_SERVICE_ACCOUNT_KEY_BASE64.\n' +
          'Ensure the value is a valid base64-encoded JSON string.'
        );
      }
    }

    if (this.serviceAccountEmail && this.privateKey) {
      return {
        client_email: this.serviceAccountEmail,
        private_key: this.privateKey,
        project_id: this.projectId,
      };
    }

    return null;
  },

  validate() {
    const hasIndividual = this.serviceAccountEmail || this.privateKey;
    const hasBase64 = this.keyBase64;

    if (hasIndividual && hasBase64) {
      console.warn(
        'Warning: Both individual Google credentials and base64 key are set.\n' +
        'The base64 key will take precedence.'
      );
    }

    if (this.serviceAccountEmail && !this.privateKey) {
      throw new Error(
        'GOOGLE_SERVICE_ACCOUNT_EMAIL is set but GOOGLE_PRIVATE_KEY is missing.'
      );
    }
  },
};

/**
 * Security configuration
 * @returns {SecurityConfig}
 */
export const securityConfig = {
  get cspReportUri() {
    return getEnv('CSP_REPORT_URI', null);
  },

  get webhookSecret() {
    return getEnv('WEBHOOK_SECRET', null);
  },
};

/**
 * Logging configuration
 * @returns {LogConfig}
 */
export const logConfig = {
  get level() {
    const level = getEnv('LOG_LEVEL');
    const validLevels = ['trace', 'debug', 'info', 'warn', 'error', 'fatal'];

    if (level && !validLevels.includes(level)) {
      throw new Error(
        `Invalid LOG_LEVEL: "${level}"\n` +
        `Valid options: ${validLevels.join(', ')}`
      );
    }

    return level || (isProduction() ? 'info' : 'debug');
  },

  get jsonOutput() {
    return getBoolEnv('LOG_JSON', false);
  },
};

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validate all configuration for production readiness
 * @param {{ strict?: boolean }} options - Validation options
 * @returns {{ valid: boolean; errors: string[]; warnings: string[] }}
 */
export function validateConfig(options = { strict: true }) {
  const errors = [];
  const warnings = [];

  // Required in production
  if (isProduction()) {
    // Site URL
    try {
      appConfig.siteUrl;
    } catch (error) {
      errors.push(error.message);
    }

    // Database
    if (!databaseConfig.uri) {
      errors.push('Database URL is required in production.');
    }

    // Payload secret
    if (!payloadConfig.configured) {
      errors.push('PAYLOAD_SECRET is required in production (min 32 characters).');
    }
  }

  // Validate individual configs
  try {
    supabaseConfig.validate();
  } catch (error) {
    errors.push(error.message);
  }

  try {
    beehiivConfig.validate();
  } catch (error) {
    errors.push(error.message);
  }

  try {
    googleIndexingConfig.validate();
  } catch (error) {
    errors.push(error.message);
  }

  // Warnings for missing optional services
  if (!supabaseConfig.enabled) {
    warnings.push('Supabase is not configured. View counter and analytics will be disabled.');
  }

  if (!beehiivConfig.enabled) {
    warnings.push('Beehiiv is not configured. Newsletter subscription will be disabled.');
  }

  if (!googleIndexingConfig.enabled) {
    warnings.push('Google Indexing API is not configured. Automatic sitemap submission will be disabled.');
  }

  if (options.strict && errors.length > 0) {
    throw new Error(
      'Configuration validation failed:\n\n' +
      errors.map(e => `  - ${e}`).join('\n') +
      '\n\nFix these issues before deploying to production.'
    );
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * Get configuration summary for logging (safe to log, no secrets)
 * @returns {Object}
 */
export function getConfigSummary() {
  return {
    environment: appConfig.nodeEnv,
    version: appConfig.appVersion,
    siteUrl: appConfig.siteUrl,
    database: databaseConfig.type ? 'configured' : 'not configured',
    supabase: supabaseConfig.enabled ? 'enabled' : 'disabled',
    beehiiv: beehiivConfig.enabled ? 'enabled' : 'disabled',
    googleIndexing: googleIndexingConfig.enabled ? 'enabled' : 'disabled',
    logLevel: logConfig.level,
  };
}

// ============================================================================
// DEFAULT EXPORT
// ============================================================================

export default {
  app: appConfig,
  database: databaseConfig,
  payload: payloadConfig,
  supabase: supabaseConfig,
  beehiiv: beehiivConfig,
  googleIndexing: googleIndexingConfig,
  security: securityConfig,
  log: logConfig,

  // Utility functions
  isDevelopment,
  isProduction,
  isTest,
  validateConfig,
  getConfigSummary,

  // Environment getters
  getEnv,
  getBoolEnv,
};
