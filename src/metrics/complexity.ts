/**
 * Cyclomatic Complexity Calculator
 * Formula: M = E - N + 2P
 * Simplified: Count decision points + 1
 */

import { NodePath } from '@babel/traverse';
import { Function as BabelFunction } from '@babel/types';
import { ComplexityMetric } from '../types';

export class ComplexityCalculator {
  /**
   * Calculate cyclomatic complexity for a function
   */
  calculate(functionPath: NodePath<BabelFunction>, name: string): ComplexityMetric {
    let complexity = 1; // Base complexity

    const loc = functionPath.node.loc?.start || { line: 0, column: 0 };

    functionPath.traverse({
      // Conditional statements
      IfStatement() {
        complexity++;
      },
      ConditionalExpression() {
        complexity++;
      },
      SwitchCase(path) {
        // Don't count default case
        if (path.node.test !== null) {
          complexity++;
        }
      },

      // Loops
      ForStatement() {
        complexity++;
      },
      ForInStatement() {
        complexity++;
      },
      ForOfStatement() {
        complexity++;
      },
      WhileStatement() {
        complexity++;
      },
      DoWhileStatement() {
        complexity++;
      },

      // Logical operators
      LogicalExpression(path) {
        if (path.node.operator === '&&' || path.node.operator === '||') {
          complexity++;
        }
      },

      // Exception handling
      CatchClause() {
        complexity++;
      },

      // Optional chaining
      OptionalMemberExpression() {
        complexity++;
      },
      OptionalCallExpression() {
        complexity++;
      },
    });

    return {
      name,
      complexity,
      line: loc.line,
      column: loc.column,
    };
  }

  /**
   * Calculate average complexity from multiple functions
   */
  calculateAverage(metrics: ComplexityMetric[]): number {
    if (metrics.length === 0) return 0;
    const total = metrics.reduce((sum, m) => sum + m.complexity, 0);
    return Math.round((total / metrics.length) * 100) / 100;
  }

  /**
   * Find maximum complexity
   */
  findMax(metrics: ComplexityMetric[]): number {
    if (metrics.length === 0) return 0;
    return Math.max(...metrics.map((m) => m.complexity));
  }

  /**
   * Calculate total complexity
   */
  calculateTotal(metrics: ComplexityMetric[]): number {
    return metrics.reduce((sum, m) => sum + m.complexity, 0);
  }
}
