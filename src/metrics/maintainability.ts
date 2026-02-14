/**
 * Maintainability Index Calculator
 * Based on Microsoft's Maintainability Index formula
 */

import { FileMetrics } from '../types';

export class MaintainabilityCalculator {
  /**
   * Calculate Maintainability Index (0-100 scale)
   */
  calculate(metrics: {
    linesOfCode: number;
    averageComplexity: number;
    totalComplexity: number;
  }): number {
    const { linesOfCode, totalComplexity } = metrics;

    const loc = Math.max(linesOfCode, 1);
    const cc = Math.max(totalComplexity, 1);

    const halsteadVolume = loc * Math.log2(loc);
    const mi =
      Math.max(0, (171 - 5.2 * Math.log(halsteadVolume) - 0.23 * cc - 16.2 * Math.log(loc)) * 100) /
      171;

    return Math.max(0, Math.min(100, Math.round(mi * 100) / 100));
  }

  /**
   * Get maintainability rating
   */
  getRating(index: number): 'Good' | 'Moderate' | 'Poor' {
    if (index >= 70) return 'Good';
    if (index >= 50) return 'Moderate';
    return 'Poor';
  }

  /**
   * Calculate maintainability for entire project
   */
  calculateProjectMaintainability(files: FileMetrics[]): number {
    if (files.length === 0) return 0;

    const totalLoc = files.reduce((sum, f) => sum + f.linesOfCode, 0);
    const weightedSum = files.reduce((sum, f) => sum + f.maintainabilityIndex * f.linesOfCode, 0);

    return Math.round((weightedSum / totalLoc) * 100) / 100;
  }
}
