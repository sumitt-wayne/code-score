/**
 * File scanner - discovers all relevant files in a project
 */

import { glob } from 'glob';
import * as path from 'path';
import { DEFAULT_INCLUDE_PATTERNS, DEFAULT_EXCLUDE_PATTERNS } from '../utils/constants';
import { isDirectory, isSupportedFile } from '../utils/file-utils';

export interface ScanOptions {
  include?: string[];
  exclude?: string[];
}

export class FileScanner {
  private basePath: string;
  private includePatterns: string[];
  private excludePatterns: string[];

  constructor(basePath: string, options: ScanOptions = {}) {
    this.basePath = path.resolve(basePath);
    this.includePatterns = options.include || DEFAULT_INCLUDE_PATTERNS;
    this.excludePatterns = options.exclude || DEFAULT_EXCLUDE_PATTERNS;
  }

  /**
   * Scan and return all matching files
   */
  async scan(): Promise<string[]> {
    if (!isDirectory(this.basePath)) {
      throw new Error(`Path is not a directory: ${this.basePath}`);
    }

    const files: string[] = [];

    for (const pattern of this.includePatterns) {
      const matches = await glob(pattern, {
        cwd: this.basePath,
        absolute: true,
        ignore: this.excludePatterns,
        nodir: true,
      });

      files.push(...matches);
    }

    // Remove duplicates and filter only supported files
    const uniqueFiles = [...new Set(files)];
    return uniqueFiles.filter(isSupportedFile).sort();
  }

  /**
   * Get count of files without scanning
   */
  async count(): Promise<number> {
    const files = await this.scan();
    return files.length;
  }
}
