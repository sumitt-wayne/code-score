/**
 * Logger - Colored console output
 */

import chalk from 'chalk';

export class Logger {
  static info(message: string): void {
    console.log(chalk.blue('ℹ'), message);
  }

  static success(message: string): void {
    console.log(chalk.green('✓'), message);
  }

  static warning(message: string): void {
    console.log(chalk.yellow('⚠'), message);
  }

  static error(message: string): void {
    console.log(chalk.red('✖'), message);
  }

  static heading(message: string): void {
    console.log('\n' + chalk.bold.cyan(message));
    console.log(chalk.gray('─'.repeat(message.length)));
  }

  static divider(): void {
    console.log(chalk.gray('─'.repeat(50)));
  }

  static blank(): void {
    console.log('');
  }
}
