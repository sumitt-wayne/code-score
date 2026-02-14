/**
 * CLI Entry Point
 */

import { Command } from 'commander';
import { createAnalyzeCommand } from './cli/commands/analyze';
import { APP_NAME, APP_VERSION, APP_DESCRIPTION } from './utils/constants';

const program = new Command();

program
  .name(APP_NAME)
  .description(APP_DESCRIPTION)
  .version(APP_VERSION);

program.addCommand(createAnalyzeCommand());

program.action(() => {
  program.help();
});

program.parse(process.argv);
