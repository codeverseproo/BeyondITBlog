#!/usr/bin/env node

/**
 * Ratchet coverage thresholds based on current coverage
 *
 * Reads coverage/coverage-summary.json and updates vitest.config.js
 * with new threshold values (current coverage - 2% buffer)
 *
 * Usage: node scripts/ratchet-coverage.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const COVERAGE_FILE = path.join(rootDir, 'coverage', 'coverage-summary.json');
const VITEST_CONFIG_FILE = path.join(rootDir, 'vitest.config.js');
const BUFFER_PERCENT = 2;

function log(message) {
  console.log(`[ratchet-coverage] ${message}`);
}

function error(message) {
  console.error(`[ratchet-coverage] ERROR: ${message}`);
}

function parseCoverageSummary() {
  if (!fs.existsSync(COVERAGE_FILE)) {
    error(`Coverage file not found: ${COVERAGE_FILE}`);
    error('Run "npm run test:coverage" first');
    process.exit(1);
  }

  try {
    const content = fs.readFileSync(COVERAGE_FILE, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    error(`Failed to parse coverage file: ${err.message}`);
    process.exit(1);
  }
}

function extractCoveragePercentages(coverageData) {
  const total = coverageData.total || {};

  return {
    lines: total.lines?.pct ?? 0,
    functions: total.functions?.pct ?? 0,
    branches: total.branches?.pct ?? 0,
    statements: total.statements?.pct ?? 0,
  };
}

function calculateNewThresholds(current) {
  return {
    lines: Math.max(0, Math.floor(current.lines - BUFFER_PERCENT)),
    functions: Math.max(0, Math.floor(current.functions - BUFFER_PERCENT)),
    branches: Math.max(0, Math.floor(current.branches - BUFFER_PERCENT)),
    statements: Math.max(0, Math.floor(current.statements - BUFFER_PERCENT)),
  };
}

function updateVitestConfig(newThresholds) {
  if (!fs.existsSync(VITEST_CONFIG_FILE)) {
    error(`Vitest config not found: ${VITEST_CONFIG_FILE}`);
    process.exit(1);
  }

  let content = fs.readFileSync(VITEST_CONFIG_FILE, 'utf8');

  // Check if thresholds block exists
  const thresholdsRegex = /thresholds:\s*\{[^}]+\}/s;

  if (!thresholdsRegex.test(content)) {
    error('No thresholds block found in vitest.config.js');
    process.exit(1);
  }

  const newThresholdsBlock = `thresholds: {
        // Updated ${new Date().toISOString().split('T')[0]} by ratchet-coverage.js
        lines: ${newThresholds.lines},
        functions: ${newThresholds.functions},
        branches: ${newThresholds.branches},
        statements: ${newThresholds.statements},
      }`;

  content = content.replace(thresholdsRegex, newThresholdsBlock);

  try {
    fs.writeFileSync(VITEST_CONFIG_FILE, content, 'utf8');
    log('Updated vitest.config.js with new thresholds');
  } catch (err) {
    error(`Failed to write vitest.config.js: ${err.message}`);
    process.exit(1);
  }
}

function main() {
  log('Reading coverage summary...');

  const coverageData = parseCoverageSummary();
  const current = extractCoveragePercentages(coverageData);

  log('Current coverage:');
  log(`  Lines: ${current.lines}%`);
  log(`  Functions: ${current.functions}%`);
  log(`  Branches: ${current.branches}%`);
  log(`  Statements: ${current.statements}%`);

  const newThresholds = calculateNewThresholds(current);

  log(`\nNew thresholds (${BUFFER_PERCENT}% buffer):`);
  log(`  Lines: ${newThresholds.lines}%`);
  log(`  Functions: ${newThresholds.functions}%`);
  log(`  Branches: ${newThresholds.branches}%`);
  log(`  Statements: ${newThresholds.statements}%`);

  updateVitestConfig(newThresholds);

  log('\nDone! Thresholds ratcheted successfully.');
}

main();
