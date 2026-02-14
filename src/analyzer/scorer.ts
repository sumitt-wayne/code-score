/**
 * Score Calculator - Converts metrics to 0-10 scores
 */

import { FileMetrics, ScoreBreakdown } from '../types';
import { DEFAULT_THRESHOLDS, DEFAULT_WEIGHTS } from '../types/config';
import { normalizeToTen, weightedAverage, clamp } from '../utils/math-utils';

export class Scorer {
  /**
   * Calculate complexity score (0-10, higher is better)
   */
  calculateComplexityScore(averageComplexity: number): number {
    const threshold = DEFAULT_THRESHOLDS.complexity.medium;
    return normalizeToTen(averageComplexity, threshold * 2, true);
  }

  /**
   * Calculate maintainability score (0-10)
   */
  calculateMaintainabilityScore(maintainabilityIndex: number): number {
    return clamp(maintainabilityIndex / 10, 0, 10);
  }

  /**
   * Calculate code quality score based on nesting and length
   */
  calculateCodeQualityScore(file: FileMetrics): number {
    const nestingScore = normalizeToTen(
      file.nesting.maxDepth,
      DEFAULT_THRESHOLDS.nesting.max * 2,
      true
    );

    const longestFunctionLines = file.length.longestFunction?.lines || 0;
    const lengthScore = normalizeToTen(
      longestFunctionLines,
      DEFAULT_THRESHOLDS.functionLength.max * 2,
      true
    );

    return (nestingScore + lengthScore) / 2;
  }

  /**
   * Calculate overall file score
   */
  calculateFileScore(file: FileMetrics): ScoreBreakdown {
    const complexity = this.calculateComplexityScore(file.complexity.average);
    const maintainability = this.calculateMaintainabilityScore(file.maintainabilityIndex);
    const codeQuality = this.calculateCodeQualityScore(file);

    const overall = weightedAverage(
      [complexity, maintainability, codeQuality],
      [DEFAULT_WEIGHTS.complexity, DEFAULT_WEIGHTS.maintainability, DEFAULT_WEIGHTS.codeQuality]
    );

    return {
      complexity: Math.round(complexity * 100) / 100,
      maintainability: Math.round(maintainability * 100) / 100,
      codeQuality: Math.round(codeQuality * 100) / 100,
      overall: Math.round(overall * 100) / 100,
    };
  }

  /**
   * Calculate project-wide score
   */
  calculateProjectScore(files: FileMetrics[]): ScoreBreakdown {
    if (files.length === 0) {
      return { complexity: 0, maintainability: 0, codeQuality: 0, overall: 0 };
    }

    const fileScores = files.map((f) => this.calculateFileScore(f));

    const avgComplexity = fileScores.reduce((sum, s) => sum + s.complexity, 0) / fileScores.length;
    const avgMaintainability =
      fileScores.reduce((sum, s) => sum + s.maintainability, 0) / fileScores.length;
    const avgCodeQuality =
      fileScores.reduce((sum, s) => sum + s.codeQuality, 0) / fileScores.length;

    const overall = weightedAverage(
      [avgComplexity, avgMaintainability, avgCodeQuality],
      [DEFAULT_WEIGHTS.complexity, DEFAULT_WEIGHTS.maintainability, DEFAULT_WEIGHTS.codeQuality]
    );

    return {
      complexity: Math.round(avgComplexity * 100) / 100,
      maintainability: Math.round(avgMaintainability * 100) / 100,
      codeQuality: Math.round(avgCodeQuality * 100) / 100,
      overall: Math.round(overall * 100) / 100,
    };
  }
}
