// packages/webview-client/src/features/theme/styles/index.ts
// CSS text for each preview style: mdx-forge components, then the page

import type { PreviewStyleValue } from '@mdx-preview/contracts';
import softDocsComponents from 'mdx-forge/components/styles/looks/soft-docs.css?inline';
import editorNativeComponents from 'mdx-forge/components/styles/looks/editor-native.css?inline';
import quietReaderComponents from 'mdx-forge/components/styles/looks/quiet-reader.css?inline';
import sharedPage from './shared.css?inline';
import softDocsPage from './soft-docs.css?inline';
import editorNativePage from './editor-native.css?inline';
import quietReaderPage from './quiet-reader.css?inline';

export const previewStyles: Record<PreviewStyleValue, string> = {
  'soft-docs': [softDocsComponents, sharedPage, softDocsPage].join('\n'),
  'editor-native': [editorNativeComponents, sharedPage, editorNativePage].join(
    '\n'
  ),
  'quiet-reader': [quietReaderComponents, sharedPage, quietReaderPage].join(
    '\n'
  ),
};
