/**
 * Suggestion Rules Engine
 */

import { FileMetrics, Suggestion, Severity } from '../types';
import { DEFAULT_THRESHOLDS } from '../types/config';

export class SuggestionRules {
  /**
   * Generate suggestions based on metrics
   */
  generateSuggestions(files: FileMetrics[]): Suggestion[] {
    const suggestions: Suggestion[] = [];

    const highComplexityFiles = files.filter(
      (f) => f.complexity.average > DEFAULT_THRESHOLDS.complexity.high
    );

    if (highComplexityFiles.length > 0) {
      suggestions.push({
        title: 'Reduce Cyclomatic Complexity',
        description: `${highComplexityFiles.length} file(s) have high average complexity. Consider breaking down complex functions into smaller, more manageable pieces.`,
        severity: Severity.HIGH,
        files: highComplexityFiles.map((f) => f.filePath),
        impact: 'maintainability',
      });
    }

    const deepNestingFiles = files.filter(
      (f) => f.nesting.maxDepth > DEFAULT_THRESHOLDS.nesting.max
    );

    if (deepNestingFiles.length > 0) {
      suggestions.push({
        title: 'Reduce Nesting Depth',
        description: `${deepNestingFiles.length} file(s) have deep nesting. Use early returns, guard clauses, or extract nested logic into separate functions.`,
        severity: Severity.MEDIUM,
        files: deepNestingFiles.map((f) => f.filePath),
        impact: 'readability',
      });
    }

    const longFunctionFiles = files.filter((f) => {
      const longest = f.length.longestFunction;
      return longest && longest.lines > DEFAULT_THRESHOLDS.functionLength.max;
    });

    if (longFunctionFiles.length > 0) {
      suggestions.push({
        title: 'Split Long Functions',
        description: `${longFunctionFiles.length} file(s) contain very long functions. Break them into smaller, focused functions with single responsibilities.`,
        severity: Severity.MEDIUM,
        files: longFunctionFiles.map((f) => f.filePath),
        impact: 'testability',
      });
    }

    const lowMaintainabilityFiles = files.filter(
      (f) => f.maintainabilityIndex < DEFAULT_THRESHOLDS.maintainability.moderate
    );

    if (lowMaintainabilityFiles.length > 0) {
      suggestions.push({
        title: 'Improve Code Maintainability',
        description: `${lowMaintainabilityFiles.length} file(s) have low maintainability scores. Focus on simplifying logic, reducing complexity, and improving code organization.`,
        severity: Severity.HIGH,
        files: lowMaintainabilityFiles.map((f) => f.filePath),
        impact: 'maintainability',
      });
    }

    return suggestions;
  }
}
