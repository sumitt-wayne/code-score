#!/usr/bin/env node

import('../dist/cli.mjs').catch((err) => {
  console.error('Failed to load code-score:', err);
  process.exit(1);
});
