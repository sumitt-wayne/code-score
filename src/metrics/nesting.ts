/**
 * Nesting Depth Calculator
 */

import { NodePath } from '@babel/traverse';
import { Function as BabelFunction } from '@babel/types';
import { NestingMetric } from '../types';

export class NestingCalculator {
  /**
   * Calculate nesting depth for a function
   */
  calculate(functionPath: NodePath<BabelFunction>): {
    maxDepth: number;
    depths: number[];
    location: { line: number; column: number };
  } {
    let maxDepth = 0;
    let maxDepthLocation = { line: 0, column: 0 };
    const depths: number[] = [];

    const calculateDepth = (path: NodePath, currentDepth: number): void => {
      if (
        path.isIfStatement() ||
        path.isForStatement() ||
        path.isWhileStatement() ||
        path.isDoWhileStatement() ||
        path.isSwitchStatement() ||
        path.isTryStatement() ||
        path.isBlockStatement()
      ) {
        currentDepth++;
        depths.push(currentDepth);

        if (currentDepth > maxDepth) {
          maxDepth = currentDepth;
          const loc = path.node.loc?.start;
          if (loc) {
            maxDepthLocation = { line: loc.line, column: loc.column };
          }
        }
      }

      // Safely traverse children
      try {
        path.traverse({
          enter(childPath: NodePath) {
            calculateDepth(childPath, currentDepth);
            childPath.skip();
          },
        });
      } catch (error) {
        // Ignore traversal errors
      }
    };

    calculateDepth(functionPath, 0);

    return {
      maxDepth,
      depths,
      location: maxDepthLocation,
    };
  }

  /**
   * Calculate average nesting depth
   */
  calculateAverage(depths: number[]): number {
    if (depths.length === 0) return 0;
    const sum = depths.reduce((acc, d) => acc + d, 0);
    return Math.round((sum / depths.length) * 100) / 100;
  }

  /**
   * Aggregate nesting metrics for entire file
   */
  aggregateMetrics(
    functionResults: Array<{
      maxDepth: number;
      depths: number[];
      location: { line: number; column: number };
    }>
  ): NestingMetric {
    const allDepths = functionResults.flatMap((r) => r.depths);
    const maxResult = functionResults.reduce(
      (max, r) => (r.maxDepth > max.maxDepth ? r : max),
      {
        maxDepth: 0,
        location: { line: 0, column: 0 },
      }
    );

    return {
      maxDepth: maxResult.maxDepth,
      averageDepth: this.calculateAverage(allDepths),
      deepestLocation: maxResult.location,
    };
  }
}
