/**
 * Project Analyzer - Main orchestrator for code analysis
 */

import { FileScanner } from '../scanner';
import { ASTParser } from '../parser';
import { MetricsCalculator } from '../metrics';
import { Scorer } from './scorer';
import {
  AnalysisOptions,
  AnalysisResult,
  FileMetrics,
  ProjectSummary,
  CodeIssue,
  Severity,
} from '../types';
import { readFileContent, getFileSize, countLines, getRelativePath } from '../utils/file-utils';
import { DEFAULT_THRESHOLDS } from '../types/config';

export class ProjectAnalyzer {
  private scanner: FileScanner;
  private parser: ASTParser;
  private metricsCalc: MetricsCalculator;
  private scorer: Scorer;
  private options: AnalysisOptions;

  constructor(options: AnalysisOptions) {
    this.options = options;
    this.scanner = new FileScanner(options.path, {
      include: options.include,
      exclude: options.exclude,
    });
    this.parser = new ASTParser();
    this.metricsCalc = new MetricsCalculator();
    this.scorer = new Scorer();
  }

  /**
   * Run complete analysis
   */
  async analyze(): Promise<AnalysisResult> {
    const files = await this.scanner.scan();
    const fileMetrics: FileMetrics[] = [];
    const issues: CodeIssue[] = [];

    for (const filePath of files) {
      try {
        const content = readFileContent(filePath);
        const fileSize = getFileSize(filePath);
        const linesOfCode = countLines(content);

        const ast = this.parser.parse(content, filePath);
        const metrics = this.metricsCalc.calculateFileMetrics(ast, filePath, fileSize, linesOfCode);

        fileMetrics.push(metrics);

        const fileIssues = this.detectIssues(metrics);
        issues.push(...fileIssues);
      } catch (error) {
        console.warn(`Failed to analyze ${filePath}: ${error}`);
      }
    }

    const summary = this.calculateSummary(fileMetrics, issues);
    const score = this.scorer.calculateProjectScore(fileMetrics);
    const riskyFiles = this.identifyRiskyFiles(fileMetrics);

    return {
      projectPath: this.options.path,
      timestamp: new Date(),
      summary,
      score,
      files: fileMetrics,
      issues,
      suggestions: [],
      riskyFiles,
    };
  }

  /**
   * Detect issues in a file
   */
  private detectIssues(metrics: FileMetrics): CodeIssue[] {
    const issues: CodeIssue[] = [];
    const thresholds = this.options.thresholds || DEFAULT_THRESHOLDS;
    const relativePath = getRelativePath(this.options.path, metrics.filePath);

    metrics.complexity.functions.forEach((fn) => {
      if (fn.complexity >= thresholds.complexity.critical) {
        issues.push({
          file: relativePath,
          line: fn.line,
          severity: Severity.CRITICAL,
          type: 'complexity',
          message: `Function '${fn.name}' has very high complexity`,
          currentValue: fn.complexity,
          threshold: thresholds.complexity.critical,
        });
      } else if (fn.complexity >= thresholds.complexity.high) {
        issues.push({
          file: relativePath,
          line: fn.line,
          severity: Severity.HIGH,
          type: 'complexity',
          message: `Function '${fn.name}' has high complexity`,
          currentValue: fn.complexity,
          threshold: thresholds.complexity.high,
        });
      }
    });

    if (metrics.nesting.maxDepth > thresholds.nesting.max) {
      issues.push({
        file: relativePath,
        line: metrics.nesting.deepestLocation.line,
        severity: Severity.MEDIUM,
        type: 'nesting',
        message: `Deep nesting detected (${metrics.nesting.maxDepth} levels)`,
        currentValue: metrics.nesting.maxDepth,
        threshold: thresholds.nesting.max,
      });
    }

    if (metrics.maintainabilityIndex < thresholds.maintainability.moderate) {
      issues.push({
        file: relativePath,
        line: 1,
        severity: Severity.HIGH,
        type: 'maintainability',
        message: 'Low maintainability index',
        currentValue: metrics.maintainabilityIndex,
        threshold: thresholds.maintainability.moderate,
      });
    }

    return issues;
  }

  /**
   * Calculate project summary
   */
  private calculateSummary(fileMetrics: FileMetrics[], issues: CodeIssue[]): ProjectSummary {
    const totalFiles = fileMetrics.length;
    const totalLines = fileMetrics.reduce((sum, f) => sum + f.linesOfCode, 0);
    const averageComplexity =
      fileMetrics.reduce((sum, f) => sum + f.complexity.average, 0) / totalFiles || 0;
    const averageMaintainability =
      fileMetrics.reduce((sum, f) => sum + f.maintainabilityIndex, 0) / totalFiles || 0;

    const issueCount = {
      critical: issues.filter((i) => i.severity === Severity.CRITICAL).length,
      high: issues.filter((i) => i.severity === Severity.HIGH).length,
      medium: issues.filter((i) => i.severity === Severity.MEDIUM).length,
      low: issues.filter((i) => i.severity === Severity.LOW).length,
    };

    const riskyFiles = fileMetrics.filter((f) => {
      const score = this.scorer.calculateFileScore(f);
      return score.overall < 5;
    }).length;

    return {
      totalFiles,
      totalLines,
      averageComplexity: Math.round(averageComplexity * 100) / 100,
      averageMaintainability: Math.round(averageMaintainability * 100) / 100,
      riskyFiles,
      issueCount,
    };
  }

  /**
   * Identify risky files
   */
  private identifyRiskyFiles(
    fileMetrics: FileMetrics[]
  ): Array<{ file: string; score: number; reasons: string[] }> {
    return fileMetrics
      .map((metrics) => {
        const score = this.scorer.calculateFileScore(metrics);
        const reasons: string[] = [];

        if (metrics.complexity.average > DEFAULT_THRESHOLDS.complexity.high) {
          reasons.push('High average complexity');
        }
        if (metrics.maintainabilityIndex < DEFAULT_THRESHOLDS.maintainability.moderate) {
          reasons.push('Low maintainability');
        }
        if (metrics.nesting.maxDepth > DEFAULT_THRESHOLDS.nesting.max) {
          reasons.push('Deep nesting');
        }

        return {
          file: getRelativePath(this.options.path, metrics.filePath),
          score: score.overall,
          reasons,
        };
      })
      .filter((f) => f.score < 5)
      .sort((a, b) => a.score - b.score)
      .slice(0, 10);
  }
}
