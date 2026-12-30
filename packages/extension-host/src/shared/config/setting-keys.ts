// packages/extension-host/src/shared/config/setting-keys.ts
// canonical extension setting keys & value types

import {
  type FrameworkSetting,
  type MermaidIconPackSetting,
  type PreviewScrollSyncValue,
  type PreviewStyleValue,
  type SecurityPolicyValue,
  type SourceLineHighlightColorValue,
  type TailwindEnabledValue,
  type UnknownBehaviorValue,
  type UpdateModeValue,
  SETTINGS_DEFAULTS,
} from '@mdx-preview/contracts';

// VS Code setting keys (relative to 'mdx-preview' namespace)
export type SettingKey = keyof typeof SETTINGS_DEFAULTS;

// type mapping for settings
// enum types imported from @mdx-preview/shared (canonical source)
export interface SettingTypes {
  'preview.updateMode': UpdateModeValue;
  'preview.debounceDelay': number;
  'preview.enableScripts': boolean;
  'preview.openMdxLinksInPreview': boolean;
  'preview.security': SecurityPolicyValue;
  'preview.useVscodeMarkdownStyles': boolean;
  'preview.useWhiteBackground': boolean;
  'preview.customCss': string;
  'preview.mdx.customLayoutFilePath': string;
  'preview.previewStyle': PreviewStyleValue;
  'preview.previewTheme': string;
  'preview.codeBlockTheme': string;
  'preview.mermaidTheme': string;
  'preview.autoTheme': boolean;
  'preview.sourceLineHighlight': boolean;
  'preview.sourceLineHighlightColor': SourceLineHighlightColorValue;
  'preview.scrollSync': PreviewScrollSyncValue;
  'preview.shimSideRail': boolean;
  'diagrams.plantUmlServer': string;
  'diagrams.mermaidIconPacks': MermaidIconPackSetting[];
  'build.useSucraseTranspiler': boolean;
  'tailwind.enabled': TailwindEnabledValue;
  'tailwind.maxFileSizeBytes': number;
  'tailwind.maxCssFilesToSearch': number;
  'tailwind.cacheMaxEntries': number;
  'tailwind.cacheTtlSeconds': number;
  'tailwind.compilationTimeout': number;
  framework: FrameworkSetting;
  componentShims: boolean;
  'components.builtins': boolean;
  'components.unknownBehavior': UnknownBehaviorValue;
  'advanced.watcherDebounceMs': number;
  'advanced.debugOutput': boolean;
}

const DEFAULT_SECURITY_POLICY =
  (SETTINGS_DEFAULTS['preview.security'] as string) === 'disabled'
    ? 'disabled'
    : 'strict';

// default values for all settings
export const DEFAULTS: SettingTypes = {
  ...SETTINGS_DEFAULTS,
  'preview.security': DEFAULT_SECURITY_POLICY,
};

// centralized key constants for high-churn settings
// reduce string repetition across the codebase
export const SETTINGS = {
  ENABLE_SCRIPTS: 'preview.enableScripts' as const,
  SECURITY: 'preview.security' as const,
  UPDATE_MODE: 'preview.updateMode' as const,
  DEBOUNCE_DELAY: 'preview.debounceDelay' as const,
  PREVIEW_STYLE: 'preview.previewStyle' as const,
  PREVIEW_THEME: 'preview.previewTheme' as const,
  CODE_BLOCK_THEME: 'preview.codeBlockTheme' as const,
  MERMAID_THEME: 'preview.mermaidTheme' as const,
  AUTO_THEME: 'preview.autoTheme' as const,
  SOURCE_LINE_HIGHLIGHT: 'preview.sourceLineHighlight' as const,
  SOURCE_LINE_HIGHLIGHT_COLOR: 'preview.sourceLineHighlightColor' as const,
  SCROLL_SYNC: 'preview.scrollSync' as const,
  SHIM_SIDE_RAIL: 'preview.shimSideRail' as const,
  USE_VSCODE_MARKDOWN_STYLES: 'preview.useVscodeMarkdownStyles' as const,
  USE_WHITE_BACKGROUND: 'preview.useWhiteBackground' as const,
  CUSTOM_CSS: 'preview.customCss' as const,
  CUSTOM_LAYOUT_PATH: 'preview.mdx.customLayoutFilePath' as const,
  USE_SUCRASE: 'build.useSucraseTranspiler' as const,
  TAILWIND_ENABLED: 'tailwind.enabled' as const,
  FRAMEWORK: 'framework' as const,
  FRAMEWORK_SHIMS: 'componentShims' as const,
  COMPONENTS_BUILTINS: 'components.builtins' as const,
  COMPONENTS_UNKNOWN_BEHAVIOR: 'components.unknownBehavior' as const,
  PLANTUML_SERVER: 'diagrams.plantUmlServer' as const,
  MERMAID_ICON_PACKS: 'diagrams.mermaidIconPacks' as const,
  OPEN_MDX_LINKS_IN_PREVIEW: 'preview.openMdxLinksInPreview' as const,
  DEBUG_OUTPUT: 'advanced.debugOutput' as const,
  WATCHER_DEBOUNCE_MS: 'advanced.watcherDebounceMs' as const,
  TAILWIND_MAX_FILE_SIZE: 'tailwind.maxFileSizeBytes' as const,
  TAILWIND_MAX_CSS_FILES: 'tailwind.maxCssFilesToSearch' as const,
  TAILWIND_CACHE_MAX_ENTRIES: 'tailwind.cacheMaxEntries' as const,
  TAILWIND_CACHE_TTL: 'tailwind.cacheTtlSeconds' as const,
  TAILWIND_COMPILATION_TIMEOUT: 'tailwind.compilationTimeout' as const,
} satisfies Record<string, SettingKey>;

// key groups for common subscription patterns
export const THEME_KEYS: readonly SettingKey[] = [
  SETTINGS.PREVIEW_STYLE,
  SETTINGS.PREVIEW_THEME,
  SETTINGS.CODE_BLOCK_THEME,
  SETTINGS.MERMAID_THEME,
  SETTINGS.AUTO_THEME,
  SETTINGS.PLANTUML_SERVER,
  SETTINGS.MERMAID_ICON_PACKS,
] as const;

export const PREVIEW_RUNTIME_CONFIG_KEYS: readonly SettingKey[] = [
  SETTINGS.SOURCE_LINE_HIGHLIGHT,
  SETTINGS.SOURCE_LINE_HIGHLIGHT_COLOR,
  SETTINGS.SCROLL_SYNC,
  SETTINGS.SHIM_SIDE_RAIL,
] as const;

export type PreviewSettingAction =
  | 'recompile'
  | 'runtime-push'
  | 'css-watcher-recreation'
  | 'full-webview-refresh';

type PreviewResourceSettingKey = Exclude<
  SettingKey,
  | typeof SETTINGS.DEBUG_OUTPUT
  | typeof SETTINGS.WATCHER_DEBOUNCE_MS
  | typeof SETTINGS.OPEN_MDX_LINKS_IN_PREVIEW
  | typeof SETTINGS.FRAMEWORK
  | typeof SETTINGS.FRAMEWORK_SHIMS
>;

// route every resource-scoped setting that changes compilation or presentation
export const PREVIEW_SETTING_ACTIONS = {
  [SETTINGS.ENABLE_SCRIPTS]: 'full-webview-refresh',
  [SETTINGS.UPDATE_MODE]: 'runtime-push',
  [SETTINGS.DEBOUNCE_DELAY]: 'runtime-push',
  [SETTINGS.SECURITY]: 'full-webview-refresh',
  [SETTINGS.USE_SUCRASE]: 'recompile',
  [SETTINGS.USE_VSCODE_MARKDOWN_STYLES]: 'full-webview-refresh',
  [SETTINGS.USE_WHITE_BACKGROUND]: 'full-webview-refresh',
  [SETTINGS.CUSTOM_LAYOUT_PATH]: 'full-webview-refresh',
  [SETTINGS.CUSTOM_CSS]: 'css-watcher-recreation',
  [SETTINGS.TAILWIND_ENABLED]: 'full-webview-refresh',
  [SETTINGS.TAILWIND_MAX_FILE_SIZE]: 'recompile',
  [SETTINGS.TAILWIND_MAX_CSS_FILES]: 'recompile',
  [SETTINGS.TAILWIND_CACHE_MAX_ENTRIES]: 'recompile',
  [SETTINGS.TAILWIND_CACHE_TTL]: 'recompile',
  [SETTINGS.TAILWIND_COMPILATION_TIMEOUT]: 'recompile',
  [SETTINGS.PREVIEW_STYLE]: 'runtime-push',
  [SETTINGS.PREVIEW_THEME]: 'runtime-push',
  [SETTINGS.CODE_BLOCK_THEME]: 'runtime-push',
  [SETTINGS.MERMAID_THEME]: 'runtime-push',
  [SETTINGS.AUTO_THEME]: 'runtime-push',
  [SETTINGS.PLANTUML_SERVER]: 'runtime-push',
  [SETTINGS.MERMAID_ICON_PACKS]: 'runtime-push',
  [SETTINGS.COMPONENTS_BUILTINS]: 'recompile',
  [SETTINGS.COMPONENTS_UNKNOWN_BEHAVIOR]: 'recompile',
  [SETTINGS.SOURCE_LINE_HIGHLIGHT]: 'runtime-push',
  [SETTINGS.SOURCE_LINE_HIGHLIGHT_COLOR]: 'runtime-push',
  [SETTINGS.SCROLL_SYNC]: 'runtime-push',
  [SETTINGS.SHIM_SIDE_RAIL]: 'runtime-push',
} as const satisfies Record<PreviewResourceSettingKey, PreviewSettingAction>;

export const PREVIEW_CONFIG_KEYS: readonly SettingKey[] = Object.keys(
  PREVIEW_SETTING_ACTIONS
) as SettingKey[];

export const TAILWIND_KEYS: readonly SettingKey[] = [
  SETTINGS.TAILWIND_ENABLED,
  SETTINGS.TAILWIND_MAX_FILE_SIZE,
  SETTINGS.TAILWIND_MAX_CSS_FILES,
  SETTINGS.TAILWIND_CACHE_MAX_ENTRIES,
  SETTINGS.TAILWIND_CACHE_TTL,
  SETTINGS.TAILWIND_COMPILATION_TIMEOUT,
] as const;

export const ADVANCED_KEYS: readonly SettingKey[] = [
  SETTINGS.DEBUG_OUTPUT,
  SETTINGS.WATCHER_DEBOUNCE_MS,
] as const;
