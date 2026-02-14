/**
 * Function and File Length Calculator
 */

import { NodePath } from '@babel/traverse';
import { Function as BabelFunction } from '@babel/types';
import { LengthMetric } from '../types';

export class LengthCalculator {
  /**
   * Calculate function length metrics
   */
  calculate(functionPath: NodePath<BabelFunction>, name: string): LengthMetric {
    const loc = functionPath.node.loc;
    const startLine = loc?.start.line || 0;
    const endLine = loc?.end.line || 0;
    const lines = endLine - startLine + 1;

    // Count statements
    let statements = 0;
    functionPath.traverse({
      Statement(path) {
        // Don't count nested function declarations
        if (path.isFunctionDeclaration() && path !== functionPath) {
          return;
        }
        statements++;
      },
    });

    return {
      name,
      lines,
      statements,
      line: startLine,
    };
  }

  /**
   * Find the longest function
   */
  findLongest(metrics: LengthMetric[]): LengthMetric | null {
    if (metrics.length === 0) return null;
    return metrics.reduce((longest, current) =>
      current.lines > longest.lines ? current : longest
    );
  }

  /**
   * Calculate average function length
   */
  calculateAverage(metrics: LengthMetric[]): number {
    if (metrics.length === 0) return 0;
    const total = metrics.reduce((sum, m) => sum + m.lines, 0);
    return Math.round((total / metrics.length) * 100) / 100;
  }
}
