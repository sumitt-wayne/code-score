/**
 * Metrics Calculator - Orchestrates all metric calculations
 */

import { File } from '@babel/types';
import { ASTVisitor } from '../parser';
import { FileMetrics } from '../types';
import { ComplexityCalculator } from './complexity';
import { NestingCalculator } from './nesting';
import { LengthCalculator } from './length';
import { MaintainabilityCalculator } from './maintainability';

export class MetricsCalculator {
  private complexityCalc: ComplexityCalculator;
  private nestingCalc: NestingCalculator;
  private lengthCalc: LengthCalculator;
  private maintainabilityCalc: MaintainabilityCalculator;
  private visitor: ASTVisitor;

  constructor() {
    this.complexityCalc = new ComplexityCalculator();
    this.nestingCalc = new NestingCalculator();
    this.lengthCalc = new LengthCalculator();
    this.maintainabilityCalc = new MaintainabilityCalculator();
    this.visitor = new ASTVisitor();
  }

  /**
   * Calculate all metrics for a file
   */
  calculateFileMetrics(ast: File, filePath: string, fileSize: number, loc: number): FileMetrics {
    const functions = this.visitor.findFunctions(ast);

    const complexityMetrics = functions.map((fn) =>
      this.complexityCalc.calculate(fn.node, fn.name)
    );

    const lengthMetrics = functions.map((fn) => this.lengthCalc.calculate(fn.node, fn.name));

    const nestingResults = functions.map((fn) => this.nestingCalc.calculate(fn.node));

    const nestingMetric = this.nestingCalc.aggregateMetrics(nestingResults);

    const maintainabilityIndex = this.maintainabilityCalc.calculate({
      linesOfCode: loc,
      averageComplexity: this.complexityCalc.calculateAverage(complexityMetrics),
      totalComplexity: this.complexityCalc.calculateTotal(complexityMetrics),
    });

    return {
      filePath,
      fileSize,
      linesOfCode: loc,
      complexity: {
        total: this.complexityCalc.calculateTotal(complexityMetrics),
        average: this.complexityCalc.calculateAverage(complexityMetrics),
        max: this.complexityCalc.findMax(complexityMetrics),
        functions: complexityMetrics,
      },
      nesting: nestingMetric,
      length: {
        functions: lengthMetrics,
        longestFunction: this.lengthCalc.findLongest(lengthMetrics),
      },
      maintainabilityIndex,
    };
  }
}
