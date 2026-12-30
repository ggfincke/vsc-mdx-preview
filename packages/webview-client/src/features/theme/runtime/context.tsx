// packages/webview-client/src/features/theme/runtime/context.tsx
// React context for theme state - consumes state pushed from extension (server-driven theming)

import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  injectPreviewTheme,
  injectCodeBlockTheme,
  injectPreviewStyle,
} from './loader';
import {
  DEFAULT_PLANTUML_SERVER,
  DEFAULT_PREVIEW_STYLE,
  isLightPreviewTheme,
} from '@mdx-preview/contracts';
import type {
  CodeBlockTheme,
  MermaidTheme,
  PreviewStyleValue,
  PreviewTheme,
  ResolvedMermaidIconPack,
  WebviewThemeState,
} from '@mdx-preview/contracts';
import {
  getCurrentVSCodeTheme,
  onVSCodeThemeChange,
  type VSCodeTheme,
} from './detection';
import { createContextProvider } from '../../../app/providers/createContextProvider';

interface ThemeContextValue {
  // VS Code theme (detected locally for UI adjustments)
  vsCodeTheme: VSCodeTheme;
  isDark: boolean;
  isHighContrast: boolean;
  isPreviewContentLight: boolean;
  // preview style & themes (pushed from extension)
  previewStyle: PreviewStyleValue;
  previewTheme: PreviewTheme;
  codeBlockTheme: CodeBlockTheme;
  mermaidTheme: MermaidTheme;
  plantUmlServer: string;
  mermaidIconPacks: ResolvedMermaidIconPack[];
  // handler for extension to push theme state
  setPreviewThemeState: (state: WebviewThemeState) => void;
}

// build theme context value from extension payloads & local VS Code theme state
function useThemeValue(): ThemeContextValue {
  // VS Code theme detection (local, for UI adjustments only)
  const [vsCodeTheme, setVSCodeTheme] = useState<VSCodeTheme>(
    getCurrentVSCodeTheme
  );

  // preview style & themes (pushed from extension)
  const [previewStyle, setPreviewStyle] = useState<PreviewStyleValue>(
    DEFAULT_PREVIEW_STYLE
  );
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>('none');
  const [codeBlockTheme, setCodeBlockTheme] = useState<CodeBlockTheme>('auto');
  const [mermaidTheme, setMermaidTheme] = useState<MermaidTheme>('default');
  const [plantUmlServer, setPlantUmlServer] = useState<string>(
    DEFAULT_PLANTUML_SERVER
  );
  const [mermaidIconPacks, setMermaidIconPacks] = useState<
    ResolvedMermaidIconPack[]
  >([]);
  const [isVSCodeLight, setIsVSCodeLight] = useState(true);

  // track VS Code theme changes (local detection for UI only)
  useEffect(() => {
    return onVSCodeThemeChange(setVSCodeTheme);
  }, []);

  // inject preview theme CSS when it changes
  useEffect(() => {
    injectPreviewTheme(previewTheme);
  }, [previewTheme]);

  // inject code block theme CSS when it changes
  useEffect(() => {
    injectCodeBlockTheme(codeBlockTheme, isVSCodeLight);
  }, [codeBlockTheme, isVSCodeLight]);

  // inject preview style CSS when it changes
  useEffect(() => {
    injectPreviewStyle(previewStyle);
  }, [previewStyle]);

  // handler for setting preview theme state from extension
  const setPreviewThemeState = useCallback((state: WebviewThemeState) => {
    setPreviewStyle(state.previewStyle);
    setPreviewTheme(state.previewTheme);
    setCodeBlockTheme(state.codeBlockTheme);
    setMermaidTheme(state.mermaidTheme);
    setIsVSCodeLight(state.isLight);
    setPlantUmlServer(state.plantUmlServer);
    setMermaidIconPacks(state.mermaidIconPacks);
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      vsCodeTheme,
      isDark: vsCodeTheme === 'dark' || vsCodeTheme === 'high-contrast',
      isHighContrast: vsCodeTheme === 'high-contrast',
      isPreviewContentLight:
        previewTheme === 'none'
          ? isVSCodeLight
          : isLightPreviewTheme(previewTheme),
      previewStyle,
      previewTheme,
      codeBlockTheme,
      mermaidTheme,
      plantUmlServer,
      mermaidIconPacks,
      setPreviewThemeState,
    }),
    [
      vsCodeTheme,
      previewStyle,
      previewTheme,
      isVSCodeLight,
      codeBlockTheme,
      mermaidTheme,
      plantUmlServer,
      mermaidIconPacks,
      setPreviewThemeState,
    ]
  );

  return value;
}

const { Provider, useContextValue } = createContextProvider<ThemeContextValue>(
  'Theme',
  useThemeValue
);

export const ThemeProvider = Provider;
export const useTheme = useContextValue;
