// tests/shared/constant-parity.test.ts
// verify cross-repo constant alignment & theme label completeness

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import {
  SHIM_LOAD_MAX_RETRIES,
  SHIM_LOAD_RETRY_DELAY_MS,
  FRAMEWORK_IDS,
} from '@mdx-preview/contracts';
import { CODE_COPY_FEEDBACK_DURATION_MS } from '../../packages/webview-client/src/app/constants';

const HERE = path.dirname(fileURLToPath(import.meta.url));

// extract a single quoted string literal value for the given object key
function extractQuotedValue(source: string, key: string): string {
  const re = new RegExp(`${key}:\\s*'((?:\\\\.|[^'\\\\])*)'`);
  const match = source.match(re);
  if (!match) {
    throw new Error(`could not extract '${key}' literal`);
  }
  return match[1];
}

describe('cross-repo constant parity', () => {
  it('contracts shim retry constants have expected canonical values', () => {
    // these are the canonical values both mdx-forge & vsc-mdx-preview must use
    // mdx-forge's own tests verify its constants match these values
    // see: mdx-forge/tests/browser/constants-contract.test.ts
    expect(SHIM_LOAD_MAX_RETRIES).toBe(3);
    expect(SHIM_LOAD_RETRY_DELAY_MS).toBe(200);
  });

  it('code copy feedback duration matches mdx-forge canonical value', () => {
    // must match: mdx-forge/src/components/internal/constants.ts
    // see: mdx-forge/tests/components/constants-contract.test.ts
    expect(CODE_COPY_FEEDBACK_DURATION_MS).toBe(2000);
  });
});

describe('framework union parity (Finding 15)', () => {
  // ! cross-repo parity: mdx-forge/src/browser/types.ts & mdx-forge/src/components/registry/types.ts
  // declare their own Framework/FrameworkId unions

  it('FRAMEWORK_IDS matches expected canonical set', () => {
    const expected = ['generic', 'docusaurus', 'nextjs', 'starlight', 'nextra'];
    expect([...FRAMEWORK_IDS].sort()).toEqual(expected.sort());
  });
});

describe('code-block copy icon cross-repo parity', () => {
  // ! cross-repo duplicate: CodeBlock COPY_ICONS must stay byte-identical w/
  // mdx-forge GITHUB_ICONS.copy/.check (no shared import across the seam)
  it('COPY_ICONS copy/check match mdx-forge GITHUB_ICONS', () => {
    const codeBlockSource = fs.readFileSync(
      path.resolve(
        HERE,
        '../../packages/webview-client/src/features/code-block/ui/CodeBlock.tsx'
      ),
      'utf8'
    );
    const iconsSource = fs.readFileSync(
      path.resolve(
        HERE,
        '../../node_modules/mdx-forge/dist/esm/internal/icons.js'
      ),
      'utf8'
    );

    expect(extractQuotedValue(codeBlockSource, 'copy')).toBe(
      extractQuotedValue(iconsSource, 'copy')
    );
    expect(extractQuotedValue(codeBlockSource, 'check')).toBe(
      extractQuotedValue(iconsSource, 'check')
    );
  });
});
