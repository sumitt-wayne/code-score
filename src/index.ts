/**
 * Programmatic API Entry Point
 */

// Core exports
export { ProjectAnalyzer } from './analyzer';
export { FileScanner } from './scanner';
export { ASTParser, ASTVisitor } from './parser';
export { MetricsCalculator } from './metrics';
export { SuggestionGenerator } from './suggestions';
export { ConsoleReporter, JSONReporter } from './reporters';

// Type exports
export * from './types';

// Utility exports
export * from './utils';
