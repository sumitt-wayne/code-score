/**
 * Configuration types
 */

export interface ThresholdConfig {
  complexity: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
  nesting: {
    max: number;
  };
  functionLength: {
    max: number;
  };
  fileLength: {
    max: number;
  };
  maintainability: {
    good: number;
    moderate: number;
    poor: number;
  };
}

export const DEFAULT_THRESHOLDS: ThresholdConfig = {
  complexity: {
    low: 5,
    medium: 10,
    high: 20,
    critical: 21,
  },
  nesting: {
    max: 4,
  },
  functionLength: {
    max: 50,
  },
  fileLength: {
    max: 300,
  },
  maintainability: {
    good: 70,
    moderate: 50,
    poor: 0,
  },
};

export interface ScoreWeights {
  complexity: number;
  maintainability: number;
  codeQuality: number;
}

export const DEFAULT_WEIGHTS: ScoreWeights = {
  complexity: 0.4,
  maintainability: 0.3,
  codeQuality: 0.3,
};
