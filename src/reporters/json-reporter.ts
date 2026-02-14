/**
 * JSON Reporter - Export analysis as JSON
 */

import { AnalysisResult } from '../types';
import { writeFile } from '../utils/file-utils';

export class JSONReporter {
  /**
   * Export analysis result to JSON file
   */
  export(result: AnalysisResult, outputPath: string): void {
    const json = JSON.stringify(result, null, 2);
    writeFile(outputPath, json);
  }

  /**
   * Print JSON to console
   */
  print(result: AnalysisResult): void {
    console.log(JSON.stringify(result, null, 2));
  }
}
