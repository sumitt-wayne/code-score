/**
 * Analysis result types
 */

import { FileMetrics, CodeIssue, Severity } from './metrics';
import { ThresholdConfig } from './config';

export interface Suggestion {
  title: string;
  description: string;
  severity: Severity;
  files: string[];
  impact: 'performance' | 'readability' | 'maintainability' | 'testability';
}

export interface ScoreBreakdown {
  complexity: number;
  maintainability: number;
  codeQuality: number;
  overall: number;
}

export interface ProjectSummary {
  totalFiles: number;
  totalLines: number;
  averageComplexity: number;
  averageMaintainability: number;
  riskyFiles: number;
  issueCount: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

export interface AnalysisResult {
  projectPath: string;
  timestamp: Date;
  summary: ProjectSummary;
  score: ScoreBreakdown;
  files: FileMetrics[];
  issues: CodeIssue[];
  suggestions: Suggestion[];
  riskyFiles: Array<{
    file: string;
    score: number;
    reasons: string[];
  }>;
}

export interface AnalysisOptions {
  path: string;
  exclude?: string[];
  include?: string[];
  thresholds?: ThresholdConfig;
  format?: 'console' | 'json' | 'html';
  output?: string;
  verbose?: boolean;
}
