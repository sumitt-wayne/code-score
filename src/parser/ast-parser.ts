/**
 * AST Parser - converts source code to Abstract Syntax Tree
 */

import { parse, ParserOptions } from '@babel/parser';
import { File } from '@babel/types';

export class ASTParser {
  private parserOptions: ParserOptions;

  constructor() {
    this.parserOptions = {
      sourceType: 'module',
      plugins: [
        'jsx',
        'typescript',
        'classProperties',
        'decorators-legacy',
        'optionalChaining',
        'nullishCoalescingOperator',
      ],
    };
  }

  /**
   * Parse source code into AST
   */
  parse(code: string, filePath: string): File {
    try {
      // Detect if file is TypeScript
      const isTypeScript = /\.(ts|tsx)$/.test(filePath);

      return parse(code, {
        ...this.parserOptions,
        sourceFilename: filePath,
        plugins: isTypeScript
          ? [...(this.parserOptions.plugins || []), 'typescript']
          : this.parserOptions.plugins,
      });
    } catch (error) {
      throw new Error(`Failed to parse ${filePath}: ${error}`);
    }
  }
}
