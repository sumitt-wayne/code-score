/**
 * HTML Reporter - Generate beautiful web reports
 */

import { AnalysisResult, Severity } from '../types';
import { writeFile } from '../utils/file-utils';
import { SCORE_GRADES } from '../utils/constants';

export class HTMLReporter {
  /**
   * Generate and save HTML report
   */
  generate(result: AnalysisResult, outputPath: string): void {
    const html = this.createHTML(result);
    writeFile(outputPath, html);
  }

  /**
   * Create complete HTML document
   */
  private createHTML(result: AnalysisResult): string {
    const grade = this.getGrade(result.score.overall);

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Code Score Report - ${result.projectPath}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 20px;
            min-height: 100vh;
        }

        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
            overflow: hidden;
        }

        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }

        .header h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
        }

        .header p {
            opacity: 0.9;
            font-size: 1.1rem;
        }

        .score-card {
            background: linear-gradient(135deg, ${this.getGradeColor(grade)} 0%, ${this.getGradeColor(grade)}dd 100%);
            color: white;
            padding: 60px 40px;
            text-align: center;
        }

        .score-value {
            font-size: 5rem;
            font-weight: bold;
            margin: 20px 0;
        }

        .score-label {
            font-size: 2rem;
            opacity: 0.95;
        }

        .score-emoji {
            font-size: 4rem;
            margin-bottom: 20px;
        }

        .content {
            padding: 40px;
        }

        .section {
            margin-bottom: 40px;
        }

        .section-title {
            font-size: 1.8rem;
            color: #333;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 3px solid #667eea;
        }

        .metrics-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin: 20px 0;
        }

        .metric-card {
            background: #f8f9fa;
            border-radius: 12px;
            padding: 24px;
            border-left: 4px solid #667eea;
        }

        .metric-label {
            color: #666;
            font-size: 0.9rem;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 8px;
        }

        .metric-value {
            font-size: 2rem;
            font-weight: bold;
            color: #333;
        }

        .breakdown-table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
            background: white;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }

        .breakdown-table th {
            background: #667eea;
            color: white;
            padding: 16px;
            text-align: left;
            font-weight: 600;
        }

        .breakdown-table td {
            padding: 16px;
            border-bottom: 1px solid #e9ecef;
        }

        .breakdown-table tr:last-child td {
            border-bottom: none;
        }

        .breakdown-table tr:hover {
            background: #f8f9fa;
        }

        .score-badge {
            display: inline-block;
            padding: 6px 12px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 0.9rem;
        }

        .badge-excellent { background: #10b981; color: white; }
        .badge-good { background: #3b82f6; color: white; }
        .badge-fair { background: #f59e0b; color: white; }
        .badge-poor { background: #ef4444; color: white; }
        .badge-critical { background: #dc2626; color: white; }

        .risky-files {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }

        .risky-file-item {
            background: white;
            padding: 16px;
            border-radius: 8px;
            margin: 12px 0;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .file-path {
            font-family: 'Courier New', monospace;
            color: #667eea;
            font-weight: bold;
            margin-bottom: 8px;
        }

        .file-score {
            display: inline-block;
            background: #ef4444;
            color: white;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 0.9rem;
            margin-right: 10px;
        }

        .issue-list {
            list-style: none;
            margin-top: 12px;
        }

        .issue-list li {
            padding: 8px 0;
            color: #666;
        }

        .issue-list li:before {
            content: "⚠️ ";
            margin-right: 8px;
        }

        .suggestions {
            background: #e8f4fd;
            border-left: 4px solid #3b82f6;
            border-radius: 8px;
            padding: 20px;
            margin: 20px 0;
        }

        .suggestion-item {
            background: white;
            padding: 20px;
            border-radius: 8px;
            margin: 16px 0;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .suggestion-title {
            font-size: 1.2rem;
            font-weight: bold;
            color: #333;
            margin-bottom: 8px;
        }

        .suggestion-desc {
            color: #666;
            line-height: 1.6;
            margin: 12px 0;
        }

        .suggestion-impact {
            display: inline-block;
            background: #667eea;
            color: white;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 0.85rem;
        }

        .severity-critical { color: #dc2626; font-weight: bold; }
        .severity-high { color: #ef4444; font-weight: bold; }
        .severity-medium { color: #f59e0b; font-weight: bold; }
        .severity-low { color: #3b82f6; }

        .footer {
            background: #f8f9fa;
            padding: 30px;
            text-align: center;
            color: #666;
            border-top: 1px solid #e9ecef;
        }

        .footer p {
            margin: 8px 0;
        }

        .powered-by {
            margin-top: 20px;
            font-size: 0.9rem;
            color: #999;
        }

        .powered-by a {
            color: #667eea;
            text-decoration: none;
            font-weight: bold;
        }

        .powered-by a:hover {
            text-decoration: underline;
        }

        @media print {
            body {
                background: white;
                padding: 0;
            }
            .container {
                box-shadow: none;
            }
        }

        @media (max-width: 768px) {
            .header h1 {
                font-size: 1.8rem;
            }
            .score-value {
                font-size: 3.5rem;
            }
            .metrics-grid {
                grid-template-columns: 1fr;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 Code Quality Report</h1>
            <p>${result.projectPath}</p>
        </div>

        <div class="score-card">
            <div class="score-emoji">${grade.emoji}</div>
            <div class="score-label">${grade.label}</div>
            <div class="score-value">${result.score.overall.toFixed(1)}<span style="font-size: 3rem;">/10</span></div>
        </div>

        <div class="content">
            ${this.renderSummary(result)}
            ${this.renderScoreBreakdown(result)}
            ${this.renderRiskyFiles(result)}
            ${this.renderTopIssues(result)}
            ${this.renderSuggestions(result)}
        </div>

        <div class="footer">
            <p><strong>Analysis completed:</strong> ${result.timestamp.toLocaleString()}</p>
            <p><strong>Project:</strong> ${result.projectPath}</p>
            <div class="powered-by">
                Powered by <a href="https://www.npmjs.com/package/@sumit-wayne/code-score" target="_blank">code-score</a> by Sumit
            </div>
        </div>
    </div>
</body>
</html>`;
  }

  private renderSummary(result: AnalysisResult): string {
    return `
        <div class="section">
            <h2 class="section-title">📊 Project Summary</h2>
            <div class="metrics-grid">
                <div class="metric-card">
                    <div class="metric-label">Files Analyzed</div>
                    <div class="metric-value">${result.summary.totalFiles}</div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Lines of Code</div>
                    <div class="metric-value">${result.summary.totalLines.toLocaleString()}</div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Avg Complexity</div>
                    <div class="metric-value">${result.summary.averageComplexity.toFixed(1)}</div>
                </div>
                <div class="metric-card">
                    <div class="metric-label">Avg Maintainability</div>
                    <div class="metric-value">${result.summary.averageMaintainability.toFixed(1)}</div>
                </div>
            </div>

            <div class="metrics-grid" style="margin-top: 20px;">
                <div class="metric-card" style="border-left-color: #dc2626;">
                    <div class="metric-label">Critical Issues</div>
                    <div class="metric-value" style="color: #dc2626;">${result.summary.issueCount.critical}</div>
                </div>
                <div class="metric-card" style="border-left-color: #ef4444;">
                    <div class="metric-label">High Issues</div>
                    <div class="metric-value" style="color: #ef4444;">${result.summary.issueCount.high}</div>
                </div>
                <div class="metric-card" style="border-left-color: #f59e0b;">
                    <div class="metric-label">Medium Issues</div>
                    <div class="metric-value" style="color: #f59e0b;">${result.summary.issueCount.medium}</div>
                </div>
                <div class="metric-card" style="border-left-color: #3b82f6;">
                    <div class="metric-label">Risky Files</div>
                    <div class="metric-value" style="color: #3b82f6;">${result.summary.riskyFiles}</div>
                </div>
            </div>
        </div>
    `;
  }

  private renderScoreBreakdown(result: AnalysisResult): string {
    return `
        <div class="section">
            <h2 class="section-title">🎯 Score Breakdown</h2>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th>Metric</th>
                        <th>Score</th>
                        <th>Grade</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td><strong>Complexity</strong></td>
                        <td><strong>${result.score.complexity.toFixed(1)}/10</strong></td>
                        <td>${this.getGradeBadge(result.score.complexity)}</td>
                    </tr>
                    <tr>
                        <td><strong>Maintainability</strong></td>
                        <td><strong>${result.score.maintainability.toFixed(1)}/10</strong></td>
                        <td>${this.getGradeBadge(result.score.maintainability)}</td>
                    </tr>
                    <tr>
                        <td><strong>Code Quality</strong></td>
                        <td><strong>${result.score.codeQuality.toFixed(1)}/10</strong></td>
                        <td>${this.getGradeBadge(result.score.codeQuality)}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    `;
  }

  private renderRiskyFiles(result: AnalysisResult): string {
    if (result.riskyFiles.length === 0) {
      return `
            <div class="section">
                <h2 class="section-title">✅ No Risky Files Detected!</h2>
                <p style="color: #10b981; font-size: 1.2rem;">All files are in good shape! 🎉</p>
            </div>
        `;
    }

    const filesHTML = result.riskyFiles
      .slice(0, 10)
      .map(
        (file) => `
        <div class="risky-file-item">
            <div class="file-path">${file.file}</div>
            <span class="file-score">${file.score.toFixed(1)}/10</span>
            <ul class="issue-list">
                ${file.reasons.map((reason) => `<li>${reason}</li>`).join('')}
            </ul>
        </div>
    `
      )
      .join('');

    return `
        <div class="section">
            <h2 class="section-title">⚠️ Risky Files (Top ${Math.min(10, result.riskyFiles.length)})</h2>
            <div class="risky-files">
                ${filesHTML}
            </div>
        </div>
    `;
  }

  private renderTopIssues(result: AnalysisResult): string {
    const topIssues = result.issues
      .filter((i) => i.severity === Severity.CRITICAL || i.severity === Severity.HIGH)
      .slice(0, 10);

    if (topIssues.length === 0) {
      return `
            <div class="section">
                <h2 class="section-title">✅ No Critical Issues Found!</h2>
                <p style="color: #10b981; font-size: 1.2rem;">Your code looks great! 🎉</p>
            </div>
        `;
    }

    const issuesHTML = topIssues
      .map(
        (issue) => `
        <tr>
            <td><span class="severity-${issue.severity}">${issue.severity.toUpperCase()}</span></td>
            <td><code>${issue.file}</code></td>
            <td>${issue.line}</td>
            <td>${issue.message}</td>
        </tr>
    `
      )
      .join('');

    return `
        <div class="section">
            <h2 class="section-title">🔥 Top Issues</h2>
            <table class="breakdown-table">
                <thead>
                    <tr>
                        <th>Severity</th>
                        <th>File</th>
                        <th>Line</th>
                        <th>Message</th>
                    </tr>
                </thead>
                <tbody>
                    ${issuesHTML}
                </tbody>
            </table>
        </div>
    `;
  }

  private renderSuggestions(result: AnalysisResult): string {
    if (result.suggestions.length === 0) return '';

    const suggestionsHTML = result.suggestions
      .map(
        (suggestion, index) => `
        <div class="suggestion-item">
            <div class="suggestion-title">
                ${index + 1}. ${suggestion.title}
                <span class="severity-${suggestion.severity}">
                    [${suggestion.severity.toUpperCase()}]
                </span>
            </div>
            <div class="suggestion-desc">${suggestion.description}</div>
            <span class="suggestion-impact">Impact: ${suggestion.impact}</span>
        </div>
    `
      )
      .join('');

    return `
        <div class="section">
            <h2 class="section-title">💡 Suggestions for Improvement</h2>
            <div class="suggestions">
                ${suggestionsHTML}
            </div>
        </div>
    `;
  }

  private getGrade(score: number): { emoji: string; label: string } {
    if (score >= SCORE_GRADES.EXCELLENT.min) return SCORE_GRADES.EXCELLENT;
    if (score >= SCORE_GRADES.GOOD.min) return SCORE_GRADES.GOOD;
    if (score >= SCORE_GRADES.FAIR.min) return SCORE_GRADES.FAIR;
    if (score >= SCORE_GRADES.POOR.min) return SCORE_GRADES.POOR;
    return SCORE_GRADES.CRITICAL;
  }

  private getGradeColor(grade: { emoji: string; label: string }): string {
    if (grade === SCORE_GRADES.EXCELLENT) return '#10b981';
    if (grade === SCORE_GRADES.GOOD) return '#3b82f6';
    if (grade === SCORE_GRADES.FAIR) return '#f59e0b';
    return '#ef4444';
  }

  private getGradeBadge(score: number): string {
    const grade = this.getGrade(score);
    const className =
      grade === SCORE_GRADES.EXCELLENT
        ? 'badge-excellent'
        : grade === SCORE_GRADES.GOOD
          ? 'badge-good'
          : grade === SCORE_GRADES.FAIR
            ? 'badge-fair'
            : grade === SCORE_GRADES.POOR
              ? 'badge-poor'
              : 'badge-critical';

    return `<span class="score-badge ${className}">${grade.label}</span>`;
  }
}
