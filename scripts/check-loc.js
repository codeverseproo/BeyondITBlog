#!/usr/bin/env node

/**
 * LOC Size Check Script
 * Enforces 300 lines of code cap per file
 *
 * Usage: node scripts/check-loc.js
 * Exit: 0 if all files under cap, 1 if violations found
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const MAX_LOC = 300;
const EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx', '.mjs'];
// Exclude test directory - test files are inherently larger with fixtures/cases
const DIRECTORIES = ['src', 'scripts'];
// Legacy files exceeding cap - document as tech debt for future refactoring
const EXCLUSIONS = [
  'src/lib/security.js',     // Security module - comprehensive validation
  'src/lib/config.js',        // Config module - environment variables
  'src/lib/observability.js', // Observability - logging & metrics
  'src/lib/resilience.js',    // Resilience - circuit breaker & retry
];

function getAllFiles(dir, files = []) {
  if (!fs.existsSync(dir)) return files;

  const items = fs.readdirSync(dir);
  for (const item of items) {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);

    if (stat.isDirectory()) {
      getAllFiles(fullPath, files);
    } else if (stat.isFile()) {
      const ext = path.extname(fullPath);
      if (EXTENSIONS.includes(ext)) {
        files.push(fullPath);
      }
    }
  }
  return files;
}

function countLines(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return content.split('\n').length;
}

const violations = [];

console.log('Checking LOC caps (max 300 lines per file)...\n');

for (const dir of DIRECTORIES) {
  const files = getAllFiles(dir);

  for (const file of files) {
    // Skip excluded files
    if (EXCLUSIONS.some(excl => file.includes(excl))) continue;

    const loc = countLines(file);
    if (loc > MAX_LOC) {
      violations.push({ file, loc });
    }
  }
}

if (violations.length > 0) {
  console.error(`❌ Found ${violations.length} file(s) exceeding ${MAX_LOC} LOC:\n`);

  violations.sort((a, b) => b.loc - a.loc);

  for (const v of violations) {
    console.error(`  ${v.file}: ${v.loc} lines (${Math.ceil(v.loc / MAX_LOC)}x cap)`);
  }

  console.error(`\nTotal violations: ${violations.length}`);
  process.exit(1);
}

console.log('✅ All files under 300 LOC cap');
process.exit(0);
