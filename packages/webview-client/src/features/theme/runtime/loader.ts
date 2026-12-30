// packages/webview-client/src/features/theme/runtime/loader.ts
// theme CSS loading & injection for preview & code blocks

import { previewThemes, codeBlockThemes } from '../data';
import { previewStyles } from '../styles';
import { StyleInjector, STYLE_IDS } from '../../../shared/utils/StyleInjector';
import type {
  CodeBlockTheme,
  PreviewStyleValue,
  PreviewTheme,
} from '@mdx-preview/contracts';

// inject preview theme CSS into the document
// * custom CSS can arrive first, so every theme layer inserts ahead of it
export function injectPreviewTheme(theme: PreviewTheme): void {
  const css = previewThemes[theme];
  // always inject to create the style element & set data attribute
  // only set CSS content if truthy (matches original behavior)
  StyleInjector.inject(STYLE_IDS.PREVIEW_THEME, css || '', {
    insertBefore: STYLE_IDS.CUSTOM_CSS,
    dataAttribute: { name: 'data-mpe-preview-theme', value: theme },
  });
}

// inject preview style CSS into the document
// * must follow the preview theme so shape rules win ties
export function injectPreviewStyle(style: PreviewStyleValue): void {
  StyleInjector.inject(STYLE_IDS.PREVIEW_STYLE, previewStyles[style], {
    insertBefore: STYLE_IDS.CUSTOM_CSS,
  });
}

// inject code block theme CSS into the document
// set Shiki CSS variables for syntax highlighting colors
export function injectCodeBlockTheme(
  theme: CodeBlockTheme,
  isLight: boolean
): void {
  // handle 'auto' theme by selecting appropriate light/dark variant
  const effectiveTheme = getEffectiveCodeBlockTheme(theme, isLight);

  // inject CSS variables for the code block theme
  const css = codeBlockThemes[effectiveTheme];
  StyleInjector.inject(STYLE_IDS.CODE_BLOCK_THEME, css || '', {
    insertBefore: STYLE_IDS.CUSTOM_CSS,
    dataAttribute: { name: 'data-mpe-code-block-theme', value: effectiveTheme },
  });
}

// get effective code block theme considering auto mode
function getEffectiveCodeBlockTheme(
  theme: CodeBlockTheme,
  isLight: boolean
): CodeBlockTheme {
  if (theme !== 'auto') {
    return theme;
  }

  // auto mode: select based on light/dark
  return isLight ? 'github' : 'github-dark';
}
