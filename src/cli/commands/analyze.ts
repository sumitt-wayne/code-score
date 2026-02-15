/**
 * Analyze Command - Main CLI command
 */

import { Command } from 'commander';
import { ProjectAnalyzer } from '../../analyzer';
import { SuggestionGenerator } from '../../suggestions';
import { ConsoleReporter, JSONReporter, HTMLReporter } from '../../reporters';
import { AnalysisOptions } from '../../types';
import { Logger } from '../ui/logger';
import { Spinner } from '../ui/spinner';
import { fileExists, isDirectory } from '../../utils/file-utils';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';

const execAsync = promisify(exec);

export function createAnalyzeCommand(): Command {
  return new Command('analyze')
    .description('Analyze code quality and complexity')
    .argument('<path>', 'Path to project directory or file')
    .option('-e, --exclude <patterns...>', 'Glob patterns to exclude')
    .option('-i, --include <patterns...>', 'Glob patterns to include')
    .option('-f, --format <type>', 'Output format (console, json, html)', 'console')
    .option('-o, --output <file>', 'Output file path')
    .option('--open', 'Open HTML report in browser (only works with html format)', false)
    .option('-v, --verbose', 'Verbose output', false)
    .action(async (inputPath: string, options) => {
      try {
        await runAnalysis(inputPath, options);
      } catch (error) {
        Logger.error(`Analysis failed: ${error}`);
        process.exit(1);
      }
    });
}

async function runAnalysis(inputPath: string, cmdOptions: any): Promise<void> {
  if (!fileExists(inputPath)) {
    throw new Error(`Path does not exist: ${inputPath}`);
  }

  if (!isDirectory(inputPath)) {
    throw new Error(`Path is not a directory: ${inputPath}`);
  }

  const spinner = new Spinner();
  spinner.start('Scanning project files...');

  const analysisOptions: AnalysisOptions = {
    path: inputPath,
    exclude: cmdOptions.exclude,
    include: cmdOptions.include,
    format: cmdOptions.format,
    output: cmdOptions.output,
    verbose: cmdOptions.verbose,
  };

  try {
    const analyzer = new ProjectAnalyzer(analysisOptions);

    spinner.update('Analyzing code...');
    const result = await analyzer.analyze();

    spinner.update('Generating suggestions...');
    const suggestionGenerator = new SuggestionGenerator();
    result.suggestions = suggestionGenerator.generate(result);

    spinner.succeed('Analysis complete!');

    if (cmdOptions.format === 'json') {
      const reporter = new JSONReporter();
      if (cmdOptions.output) {
        reporter.export(result, cmdOptions.output);
        Logger.success(`Results saved to ${cmdOptions.output}`);
      } else {
        reporter.print(result);
      }
    } else if (cmdOptions.format === 'html') {
      const reporter = new HTMLReporter();
      const outputPath = cmdOptions.output || 'code-score-report.html';
      reporter.generate(result, outputPath);
      Logger.success(`HTML report saved to ${outputPath}`);

      if (cmdOptions.open) {
        Logger.info('Opening report in browser...');
        await openInBrowser(outputPath);
      } else {
        Logger.info(`To open in browser, run: code-score analyze ${inputPath} -f html --open`);
      }
    } else {
      const reporter = new ConsoleReporter();
      reporter.print(result);
    }
  } catch (error) {
    spinner.fail('Analysis failed');
    throw error;
  }
}

async function openInBrowser(filePath: string): Promise<void> {
  const fullPath = path.resolve(filePath);
  const command =
    process.platform === 'win32'
      ? `start ${fullPath}`
      : process.platform === 'darwin'
        ? `open ${fullPath}`
        : `xdg-open ${fullPath}`;

  try {
    await execAsync(command);
    Logger.success('Report opened in browser!');
  } catch (error) {
    Logger.warning(`Could not automatically open browser. Please open ${fullPath} manually.`);
  }
}
