// packages/webview-client/src/features/diagrams/ui/MermaidRenderer/MermaidRenderer.tsx
// lazy-loaded mermaid diagram renderer w/ error handling & source toggle

import {
  LogTags,
  MERMAID_THEMES,
  type MermaidTheme,
} from '@mdx-preview/contracts';
import { createDiagramRenderer } from '../DiagramRenderer/createDiagramRenderer';
import { useTheme } from '../../../theme/runtime';
import { useEffect } from 'react';
import { loadMermaid } from '../../utils/mermaidLoader';
import {
  registerBuiltinIconPacks,
  registerDynamicIconPacks,
  setPendingDynamicPacks,
  getPendingDynamicPacks,
  getMermaidIconPacksFingerprint,
} from '../../utils/mermaidIconPacks';
import './MermaidRenderer.css';

// read the mermaid theme
function useMermaidThemeValue(): MermaidTheme {
  return useTheme().mermaidTheme;
}

function isMermaidTheme(theme: string): theme is MermaidTheme {
  return MERMAID_THEMES.some((candidate) => candidate === theme);
}

// keep icon packs in sync & expose their content fingerprint to the cache
function useMermaidIconPacksFingerprint(): string {
  const { mermaidIconPacks } = useTheme();
  useEffect(() => {
    setPendingDynamicPacks(mermaidIconPacks);
  }, [mermaidIconPacks]);
  return getMermaidIconPacksFingerprint(mermaidIconPacks);
}

// check if mermaid theme is dark (needs dark background)
function isDarkMermaidTheme(theme: string): boolean {
  return theme === 'dark';
}

// cache for mermaid initialization - avoid re-initializing w/ same config
let lastInitializedTheme: string | null = null;

interface MermaidProps {
  code: string;
  id: string;
}

// render a single mermaid diagram w/ error handling
export const MermaidRenderer = createDiagramRenderer<MermaidProps>({
  cacheFamily: 'mermaid',
  classPrefix: 'mdx-preview-mermaid',
  errorLabel: 'Mermaid parse error',
  loadingText: 'Loading diagram...',
  logTag: LogTags.MERMAID_RENDERER,
  useThemeValue: useMermaidThemeValue,
  useCacheKeyValue: useMermaidIconPacksFingerprint,
  includeIdInCacheKey: true,
  toDataTheme: (theme) => (isDarkMermaidTheme(theme) ? 'dark' : 'light'),
  render: async (_props, signal, mermaidTheme) => {
    const { code, id } = _props;
    const theme = isMermaidTheme(mermaidTheme) ? mermaidTheme : 'default';

    const mermaid = await loadMermaid();

    // register icon packs (idempotent) so architecture-beta diagrams can use
    // icons like logos:aws-lambda or user-configured packs
    registerBuiltinIconPacks(mermaid);
    registerDynamicIconPacks(mermaid, getPendingDynamicPacks());

    // only re-initialize if theme changed (perf optimization)
    if (lastInitializedTheme !== theme) {
      // mermaid 13 draws labels as SVG text & picks readable label colors
      // theme is controlled by user setting (mdx-preview.preview.mermaidTheme)
      mermaid.default.initialize({
        startOnLoad: false,
        theme,
        securityLevel: 'strict',
        sequence: { useMaxWidth: true },
      });
      lastInitializedTheme = theme;
    }

    if (signal.isCancelled()) {
      return '';
    }

    // render diagram to SVG
    const { svg } = await mermaid.default.render(`mermaid-svg-${id}`, code);
    return svg;
  },
});
