// packages/webview-client/src/features/diagrams/utils/mermaidLoader.ts
// canonical lazy loader for Mermaid module

import { createLazyValueLoader } from '@mdx-preview/runtime-utils';

export type MermaidModule = typeof import('mermaid');

// mermaid 13 ignores registerIconPacks() unless the icons plugin is registered
async function importMermaid(): Promise<MermaidModule> {
  const [mermaid, { icons }] = await Promise.all([
    import('mermaid'),
    import('@mermaid-js/plugin-icons'),
  ]);
  await mermaid.default.registerPlugins([icons]);
  return mermaid;
}

const mermaidLoader = createLazyValueLoader(importMermaid, {
  allowRetry: true,
});

export function loadMermaid(): Promise<MermaidModule> {
  return mermaidLoader.load();
}
