// packages/webview-client/src/features/preview/safe/hooks/useSafeModeProcessing.ts
// encapsulates Safe Mode HTML sanitization & DOM injection

import { useLayoutEffect, type RefObject } from 'react';
import DOMPurify from 'dompurify';
import { DOMPURIFY_CONFIG, ensureSafeModeStyles } from '../security';

// inert source text read back by diagram renderers & the copy button
// DOMPurify drops any attribute value holding `-->`, `]>` or `</style` etc,
// so encode these values during the string round trip & restore them on the DOM
const SOURCE_TEXT_ATTRIBUTES = [
  'data-code',
  'data-mermaid-chart',
  'data-plantuml-code',
  'data-graphviz-code',
];

function encodeSourceTextAttribute(
  node: Element,
  event: { attrName: string; attrValue: string }
): void {
  if (SOURCE_TEXT_ATTRIBUTES.includes(event.attrName)) {
    // read the node since DOMPurify already trimmed first-line indentation
    event.attrValue = (node.getAttribute(event.attrName) ?? '')
      .trimEnd()
      .replace(/[%<>]/g, (char) => `%${char.charCodeAt(0).toString(16)}`);
  }
}

function restoreSourceTextAttributes(root: DocumentFragment): void {
  for (const name of SOURCE_TEXT_ATTRIBUTES) {
    root.querySelectorAll(`[${name}]`).forEach((element) => {
      const value = element.getAttribute(name) ?? '';
      element.setAttribute(
        name,
        value.replace(/%(25|3c|3e)/g, (_, hex: string) =>
          String.fromCharCode(parseInt(hex, 16))
        )
      );
    });
  }
}

function sanitizeHtml(html: string): string {
  DOMPurify.addHook('uponSanitizeAttribute', encodeSourceTextAttribute);
  try {
    return DOMPurify.sanitize(html, DOMPURIFY_CONFIG) as string;
  } finally {
    DOMPurify.removeHook('uponSanitizeAttribute', encodeSourceTextAttribute);
  }
}

// hook for processing Safe Mode HTML content
// handle sanitization & inject into container
// use useLayoutEffect for synchronous DOM injection before paint
export function useSafeModeProcessing(
  containerRef: RefObject<HTMLDivElement | null>,
  html: string
): void {
  useLayoutEffect(() => {
    if (!containerRef.current) {
      return;
    }

    // 1. sanitize HTML before rendering
    const sanitizedHTML = sanitizeHtml(html);

    // 2. parse into template for off-DOM manipulation
    // using <template> element which creates a DocumentFragment
    const template = document.createElement('template');
    template.innerHTML = sanitizedHTML;
    const fragment = template.content;
    restoreSourceTextAttributes(fragment);

    // 3. single DOM update - only one layout recalculation
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(fragment);

    // 4. style injection (no layout, just CSS)
    ensureSafeModeStyles();
  }, [html, containerRef]);
}
