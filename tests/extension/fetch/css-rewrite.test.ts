// tests/extension/fetch/css-rewrite.test.ts
// verify imported CSS references resolve from the stylesheet directory

import * as path from 'path';
import { describe, expect, it, vi } from 'vitest';
import type { ModuleExecutionContext } from '../../../packages/extension-host/src/features/module-runtime/types/handlers';
import {
  buildCssResult,
  createSimpleHandler,
} from '../../../packages/extension-host/src/features/module-runtime/handlers/result-builders';
import { CSS_EXTENSIONS } from '../../../packages/extension-host/src/shared/constants';

describe('CSS reference rewriting', () => {
  it('rewrites relative url() & @import tokens while preserving inert URLs', async () => {
    const fsPath = path.resolve('/workspace', 'styles', 'main.css');
    const getWebviewUri = vi.fn(
      (resourcePath: string) => `webview:${resourcePath}`
    );
    const context = { getWebviewUri } as ModuleExecutionContext;
    const css = `
      /* url('../ignored-comment.png') */
      .label { content: "url('../ignored-string.png')"; }
      .hero { background: url('../images/hero.png?size=2#top'); }
      .icon { mask: url(icons/mask.svg); }
      @import './theme/base.css';
      @import url("../theme/fonts.css") screen;
      .remote { background: url(https://example.com/image.png); }
      .data { background: url(data:image/png;base64,AAAA); }
      .root { background: url('/images/root.png'); }
    `;

    const result = await createSimpleHandler(
      CSS_EXTENSIONS,
      buildCssResult
    ).handle(css, fsPath, context);

    expect(result.css).toContain(
      `url('webview:${path.resolve('/workspace', 'images', 'hero.png')}?size=2#top')`
    );
    expect(result.css).toContain(
      `url(webview:${path.resolve('/workspace', 'styles', 'icons', 'mask.svg')})`
    );
    expect(result.css).toContain(
      `@import 'webview:${path.resolve('/workspace', 'styles', 'theme', 'base.css')}'`
    );
    expect(result.css).toContain(
      `url("webview:${path.resolve('/workspace', 'theme', 'fonts.css')}")`
    );
    expect(result.css).toContain("url('../ignored-comment.png')");
    expect(result.css).toContain('"url(\'../ignored-string.png\')"');
    expect(result.css).toContain('url(https://example.com/image.png)');
    expect(result.css).toContain('url(data:image/png;base64,AAAA)');
    expect(result.css).toContain("url('/images/root.png')");
  });
});
