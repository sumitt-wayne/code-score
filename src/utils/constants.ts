/**
 * Application constants
 */

export const SUPPORTED_EXTENSIONS = ['.js', '.jsx', '.ts', '.tsx', '.mjs', '.cjs'] as const;

export const DEFAULT_INCLUDE_PATTERNS = [
  '**/*.js',
  '**/*.jsx',
  '**/*.ts',
  '**/*.tsx',
  '**/*.mjs',
  '**/*.cjs',
];

export const DEFAULT_EXCLUDE_PATTERNS = [
  '**/node_modules/**',
  '**/dist/**',
  '**/build/**',
  '**/coverage/**',
  '**/.next/**',
  '**/.nuxt/**',
  '**/out/**',
  '**/*.min.js',
  '**/*.bundle.js',
  '**/__tests__/**',
  '**/*.test.{js,jsx,ts,tsx}',
  '**/*.spec.{js,jsx,ts,tsx}',
];

export const SCORE_GRADES = {
  EXCELLENT: { min: 9, label: 'Excellent', emoji: '🏆' },
  GOOD: { min: 7, label: 'Good', emoji: '✅' },
  FAIR: { min: 5, label: 'Fair', emoji: '⚠️' },
  POOR: { min: 3, label: 'Poor', emoji: '❌' },
  CRITICAL: { min: 0, label: 'Critical', emoji: '🔥' },
} as const;

export const APP_NAME = 'code-score';
export const APP_VERSION = '0.1.0';
export const APP_DESCRIPTION = 'Analyze code complexity and maintainability';
