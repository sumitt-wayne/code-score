/**
 * Suggestion Generator
 */

import { AnalysisResult, Suggestion } from '../types';
import { SuggestionRules } from './rules';

export class SuggestionGenerator {
  private rules: SuggestionRules;

  constructor() {
    this.rules = new SuggestionRules();
  }

  /**
   * Generate all suggestions for analysis result
   */
  generate(result: AnalysisResult): Suggestion[] {
    return this.rules.generateSuggestions(result.files);
  }
}
