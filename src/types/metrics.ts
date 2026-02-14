/**
 * Core metric types for code analysis
 */

export interface ComplexityMetric {
  name: string;
  complexity: number;
  line: number;
  column: number;
}

export interface NestingMetric {
  maxDepth: number;
  averageDepth: number;
  deepestLocation: {
    line: number;
    column: number;
  };
}

export interface LengthMetric {
  name: string;
  lines: number;
  statements: number;
  line: number;
}

export interface FileMetrics {
  filePath: string;
  fileSize: number;
  linesOfCode: number;
  complexity: {
    total: number;
    average: number;
    max: number;
    functions: ComplexityMetric[];
  };
  nesting: NestingMetric;
  length: {
    functions: LengthMetric[];
    longestFunction: LengthMetric | null;
  };
  maintainabilityIndex: number;
}

export enum Severity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export interface CodeIssue {
  file: string;
  line: number;
  severity: Severity;
  type: 'complexity' | 'nesting' | 'length' | 'maintainability';
  message: string;
  currentValue: number;
  threshold: number;
}
