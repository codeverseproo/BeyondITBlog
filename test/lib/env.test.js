import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';

describe('Environment Configuration', () => {
  it('should have .env.example file', () => {
    const envPath = path.join(process.cwd(), '.env.example');
    expect(fs.existsSync(envPath)).toBe(true);
  });

  it('should have required env vars documented', () => {
    const envPath = path.join(process.cwd(), '.env.example');
    const content = fs.readFileSync(envPath, 'utf-8');

    // Check critical vars are documented
    expect(content).toContain('BEEHIIV_API_KEY');
    expect(content).toContain('BEEHIIV_PUBLICATION_ID');
    expect(content).toContain('NEXT_PUBLIC_SUPABASE_URL');
    expect(content).toContain('NEXT_PUBLIC_SUPABASE_ANON_KEY');
    expect(content).toContain('GOOGLE_SERVICE_ACCOUNT_EMAIL');
    expect(content).toContain('GOOGLE_PRIVATE_KEY');
    expect(content).toContain('GOOGLE_PROJECT_ID');
    expect(content).toContain('SITE_URL');
    expect(content).toContain('WEBHOOK_SECRET');
    expect(content).toContain('WEB3FORMS_API_KEY');
  });

  it('should have server-only vars clearly marked', () => {
    const envPath = path.join(process.cwd(), '.env.example');
    const content = fs.readFileSync(envPath, 'utf-8');

    // Server-only vars should not have NEXT_PUBLIC_ prefix
    expect(content).toContain('BEEHIIV_API_KEY');
    expect(content).not.toContain('NEXT_PUBLIC_BEEHIIV');
  });

  it('should have helpful comments and structure', () => {
    const envPath = path.join(process.cwd(), '.env.example');
    const content = fs.readFileSync(envPath, 'utf-8');

    // Should have section headers
    expect(content).toContain('DATABASE');
    expect(content).toContain('NEWSLETTER');
    expect(content).toContain('GOOGLE');
    expect(content).toContain('WEBHOOK');

    // Should have warning about secrets
    expect(content).toContain('Never commit');
  });

  it('should document all env vars used in codebase', () => {
    const envPath = path.join(process.cwd(), '.env.example');
    const content = fs.readFileSync(envPath, 'utf-8');

    // All vars found in process.env usage
    const requiredVars = [
      'BEEHIIV_API_KEY',
      'BEEHIIV_PUBLICATION_ID',
      'GOOGLE_PRIVATE_KEY',
      'GOOGLE_PROJECT_ID',
      'GOOGLE_SERVICE_ACCOUNT_EMAIL',
      'NEXT_PUBLIC_SUPABASE_ANON_KEY',
      'NEXT_PUBLIC_SUPABASE_URL',
      'SITE_URL',
      'WEBHOOK_SECRET'
    ];

    requiredVars.forEach(varName => {
      expect(content).toContain(varName);
    });
  });
});
