/**
 * Console Reporter - Beautiful terminal output
 */

import chalk from 'chalk';
import Table from 'cli-table3';
import { AnalysisResult, Severity } from '../types';
import { SCORE_GRADES } from '../utils/constants';
import { Logger } from '../cli/ui/logger';

export class ConsoleReporter {
  /**
   * Print complete analysis report
   */
  print(result: AnalysisResult): void {
    this.printHeader();
    this.printSummary(result);
    this.printScoreBreakdown(result);
    this.printRiskyFiles(result);
    this.printTopIssues(result);
    this.printSuggestions(result);
    this.printFooter(result);
  }

  private printHeader(): void {
    console.log('\n');
    console.log(chalk.bold.cyan('╔════════════════════════════════════════════════╗'));
    console.log(chalk.bold.cyan('║         CODE SCORE ANALYSIS REPORT            ║'));
    console.log(chalk.bold.cyan('╚════════════════════════════════════════════════╝'));
    console.log('\n');
  }

  private printSummary(result: AnalysisResult): void {
    Logger.heading('📊 PROJECT SUMMARY');

    const table = new Table({
      chars: {
        top: '─',
        'top-mid': '┬',
        'top-left': '┌',
        'top-right': '┐',
        bottom: '─',
        'bottom-mid': '┴',
        'bottom-left': '└',
        'bottom-right': '┘',
        left: '│',
        'left-mid': '├',
        mid: '─',
        'mid-mid': '┼',
        right: '│',
        'right-mid': '┤',
        middle: '│',
      },
      style: { head: ['cyan'] },
    });

    table.push(
      ['Files Analyzed', chalk.bold(result.summary.totalFiles.toString())],
      ['Lines of Code', chalk.bold(result.summary.totalLines.toLocaleString())],
      ['Average Complexity', this.colorizeComplexity(result.summary.averageComplexity)],
      [
        'Average Maintainability',
        this.colorizeMaintainability(result.summary.averageMaintainability),
      ],
      ['Risky Files', this.colorizeRiskyCount(result.summary.riskyFiles)],
      [
        'Critical Issues',
        this.colorizeIssueCount(result.summary.issueCount.critical, Severity.CRITICAL),
      ],
      ['High Issues', this.colorizeIssueCount(result.summary.issueCount.high, Severity.HIGH)]
    );

    console.log(table.toString());
    Logger.blank();
  }

  private printScoreBreakdown(result: AnalysisResult): void {
    Logger.heading('🎯 OVERALL SCORE');

    const score = result.score.overall;
    const grade = this.getGrade(score);

    console.log(chalk.bold(`  ${grade.emoji}  ${grade.label}: ${score.toFixed(1)}/10`));
    Logger.blank();

    const table = new Table({
      head: ['Metric', 'Score', 'Grade'],
      style: { head: ['cyan'] },
    });

    table.push(
      [
        'Complexity',
        this.colorizeScore(result.score.complexity),
        this.getGrade(result.score.complexity).label,
      ],
      [
        'Maintainability',
        this.colorizeScore(result.score.maintainability),
        this.getGrade(result.score.maintainability).label,
      ],
      [
        'Code Quality',
        this.colorizeScore(result.score.codeQuality),
        this.getGrade(result.score.codeQuality).label,
      ]
    );

    console.log(table.toString());
    Logger.blank();
  }

  private printRiskyFiles(result: AnalysisResult): void {
    if (result.riskyFiles.length === 0) {
      Logger.success('No risky files detected! 🎉');
      Logger.blank();
      return;
    }

    Logger.heading('⚠️  RISKY FILES (Top 5)');

    const table = new Table({
      head: ['File', 'Score', 'Issues'],
      style: { head: ['cyan'] },
      colWidths: [40, 10, 40],
      wordWrap: true,
    });

    result.riskyFiles.slice(0, 5).forEach((file) => {
      table.push([
        chalk.yellow(file.file),
        this.colorizeScore(file.score),
        file.reasons.join(', '),
      ]);
    });

    console.log(table.toString());
    Logger.blank();
  }

  private printTopIssues(result: AnalysisResult): void {
    const criticalIssues = result.issues
      .filter((i) => i.severity === Severity.CRITICAL || i.severity === Severity.HIGH)
      .slice(0, 5);

    if (criticalIssues.length === 0) {
      Logger.success('No critical issues found! 🎉');
      Logger.blank();
      return;
    }

    Logger.heading('🔥 TOP ISSUES');

    const table = new Table({
      head: ['Severity', 'File', 'Line', 'Message'],
      style: { head: ['cyan'] },
      colWidths: [12, 30, 8, 40],
      wordWrap: true,
    });

    criticalIssues.forEach((issue) => {
      table.push([
        this.colorizeSeverity(issue.severity),
        chalk.yellow(issue.file),
        issue.line.toString(),
        issue.message,
      ]);
    });

    console.log(table.toString());
    Logger.blank();
  }

  private printSuggestions(result: AnalysisResult): void {
    if (result.suggestions.length === 0) return;

    Logger.heading('💡 SUGGESTIONS');

    result.suggestions.forEach((suggestion, index) => {
      console.log(
        `  ${index + 1}. ${chalk.bold(suggestion.title)} ${this.colorizeSeverity(suggestion.severity)}`
      );
      console.log(`     ${chalk.gray(suggestion.description)}`);
      console.log(`     ${chalk.gray(`Impact: ${suggestion.impact}`)}`);
      Logger.blank();
    });
  }

  private printFooter(result: AnalysisResult): void {
    Logger.divider();
    console.log(chalk.gray(`Analysis completed at ${result.timestamp.toLocaleString()}`));
    console.log(chalk.gray(`Project: ${result.projectPath}`));
    Logger.blank();
  }

  private getGrade(score: number): { emoji: string; label: string } {
    if (score >= SCORE_GRADES.EXCELLENT.min) return SCORE_GRADES.EXCELLENT;
    if (score >= SCORE_GRADES.GOOD.min) return SCORE_GRADES.GOOD;
    if (score >= SCORE_GRADES.FAIR.min) return SCORE_GRADES.FAIR;
    if (score >= SCORE_GRADES.POOR.min) return SCORE_GRADES.POOR;
    return SCORE_GRADES.CRITICAL;
  }

  private colorizeScore(score: number): string {
    const grade = this.getGrade(score);
    const scoreStr = `${score.toFixed(1)}/10`;

    if (grade === SCORE_GRADES.EXCELLENT) return chalk.green(scoreStr);
    if (grade === SCORE_GRADES.GOOD) return chalk.blue(scoreStr);
    if (grade === SCORE_GRADES.FAIR) return chalk.yellow(scoreStr);
    return chalk.red(scoreStr);
  }

  private colorizeComplexity(complexity: number): string {
    if (complexity <= 5) return chalk.green(complexity.toFixed(1));
    if (complexity <= 10) return chalk.yellow(complexity.toFixed(1));
    return chalk.red(complexity.toFixed(1));
  }

  private colorizeMaintainability(index: number): string {
    if (index >= 70) return chalk.green(index.toFixed(1));
    if (index >= 50) return chalk.yellow(index.toFixed(1));
    return chalk.red(index.toFixed(1));
  }

  private colorizeRiskyCount(count: number): string {
    if (count === 0) return chalk.green('0');
    if (count <= 3) return chalk.yellow(count.toString());
    return chalk.red(count.toString());
  }

  private colorizeIssueCount(count: number, severity: Severity): string {
    if (count === 0) return chalk.green('0');
    if (severity === Severity.CRITICAL) return chalk.red.bold(count.toString());
    if (severity === Severity.HIGH) return chalk.red(count.toString());
    return chalk.yellow(count.toString());
  }

  private colorizeSeverity(severity: Severity): string {
    switch (severity) {
      case Severity.CRITICAL:
        return chalk.red.bold('CRITICAL');
      case Severity.HIGH:
        return chalk.red('HIGH');
      case Severity.MEDIUM:
        return chalk.yellow('MEDIUM');
      case Severity.LOW:
        return chalk.blue('LOW');
      default:
        return severity;
    }
  }
}
