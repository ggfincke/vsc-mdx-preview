// packages/extension-host/src/shared/config/ConfigManager.ts
// centralized configuration management for MDX Preview extension

import * as vscode from 'vscode';
import { createTaggedLogger } from '../logging/logger';
import { WithSubscribers } from '../../app/services/SingletonService';
import { FRAMEWORK_SETTINGS, LogTags } from '@mdx-preview/contracts';
import {
  DEFAULTS,
  SETTINGS,
  type SettingKey,
  type SettingTypes,
} from './setting-keys';

// re-export setting keys & types so existing consumers don't break
export {
  SETTINGS,
  THEME_KEYS,
  PREVIEW_RUNTIME_CONFIG_KEYS,
  PREVIEW_SETTING_ACTIONS,
  PREVIEW_CONFIG_KEYS,
  TAILWIND_KEYS,
  ADVANCED_KEYS,
  type PreviewSettingAction,
  type SettingKey,
  type SettingTypes,
} from './setting-keys';

const log = createTaggedLogger(LogTags.CONFIG_MANAGER);

const LEGACY_FRAMEWORK_SHIMS_KEY = 'framework.componentShims';
const RESOURCE_SCOPES = [
  'workspaceFolderValue',
  'workspaceValue',
  'globalValue',
  'defaultValue',
] as const;

type SettingInspection<T> = Partial<
  Record<(typeof RESOURCE_SCOPES)[number], T>
>;
type ConfigChangeCallback = (affectedKeys: SettingKey[]) => void;

// VS Code can expose the old nested toggle as an object in place of the selector
function inspectSetting<K extends SettingKey>(
  config: vscode.WorkspaceConfiguration,
  key: K
): SettingInspection<SettingTypes[K]> | undefined {
  const current = config.inspect<SettingTypes[K]>(key);
  if (key !== SETTINGS.FRAMEWORK && key !== SETTINGS.FRAMEWORK_SHIMS) {
    return current;
  }

  const result: SettingInspection<unknown> = {};
  if (key === SETTINGS.FRAMEWORK) {
    for (const scope of RESOURCE_SCOPES) {
      result[scope] = FRAMEWORK_SETTINGS.find((id) => id === current?.[scope]);
    }
  } else {
    const legacy = config.inspect<boolean>(LEGACY_FRAMEWORK_SHIMS_KEY);
    const framework = config.inspect<{ componentShims?: boolean }>(
      SETTINGS.FRAMEWORK
    );
    for (const scope of RESOURCE_SCOPES) {
      // prefer the new key within each scope so folder overrides still win
      result[scope] = [
        current?.[scope],
        legacy?.[scope],
        framework?.[scope]?.componentShims,
      ].find((value) => typeof value === 'boolean');
    }
  }
  return result as SettingInspection<SettingTypes[K]>;
}

function readSetting<K extends SettingKey>(
  config: vscode.WorkspaceConfiguration,
  key: K
): SettingTypes[K] {
  if (key !== SETTINGS.FRAMEWORK && key !== SETTINGS.FRAMEWORK_SHIMS) {
    return config.get<SettingTypes[K]>(key, DEFAULTS[key]);
  }

  const values = inspectSetting(config, key);
  return (
    values?.workspaceFolderValue ??
    values?.workspaceValue ??
    values?.globalValue ??
    values?.defaultValue ??
    DEFAULTS[key]
  );
}

// * centralized configuration manager for MDX Preview w/ type safety & change notifications
export class ConfigManager extends WithSubscribers<
  ConfigManager,
  SettingKey[]
> {
  protected static override instance: ConfigManager | undefined;
  protected readonly logTag = LogTags.CONFIG_MANAGER;

  protected constructor() {
    super();
    // handle VS Code configuration changes
    this.addDisposable(
      vscode.workspace.onDidChangeConfiguration((e) => {
        if (e.affectsConfiguration('mdx-preview')) {
          this.notifyConfigurationSubscribers(e);
        }
      })
    );
  }

  // retrieve config value w/ type safety
  get<K extends SettingKey>(key: K, scope?: vscode.Uri): SettingTypes[K] {
    const config = vscode.workspace.getConfiguration('mdx-preview', scope);
    return readSetting(config, key);
  }

  // retrieve all config values as an object
  getAll(scope?: vscode.Uri): SettingTypes {
    const config = vscode.workspace.getConfiguration('mdx-preview', scope);
    const result = {} as SettingTypes;
    for (const key of Object.keys(DEFAULTS) as SettingKey[]) {
      (result as unknown as Record<string, unknown>)[key] = readSetting(
        config,
        key
      );
    }
    return result;
  }

  // update config value
  async set<K extends SettingKey>(
    key: K,
    value: SettingTypes[K],
    target: vscode.ConfigurationTarget = vscode.ConfigurationTarget.Global
  ): Promise<void> {
    const config = vscode.workspace.getConfiguration('mdx-preview');
    await config.update(key, value, target);
  }

  // inspect config value at different scopes (user, workspace, folder, default)
  inspect<K extends SettingKey>(
    key: K,
    scope?: vscode.Uri
  ): SettingInspection<SettingTypes[K]> | undefined {
    return inspectSetting(
      vscode.workspace.getConfiguration('mdx-preview', scope),
      key
    );
  }

  // register callback for configuration changes
  onDidChangeConfiguration(callback: ConfigChangeCallback): vscode.Disposable {
    return this.subscribe(callback);
  }

  // subscribe to changes for specific keys (convenience wrapper)
  onDidChangeKey(
    keys: SettingKey | SettingKey[],
    callback: () => void
  ): vscode.Disposable {
    const keySet = new Set(Array.isArray(keys) ? keys : [keys]);
    return this.onDidChangeConfiguration((affectedKeys) => {
      if (affectedKeys.some((k) => keySet.has(k))) {
        callback();
      }
    });
  }

  // dispatch configuration change notifications to subscribers
  private notifyConfigurationSubscribers(
    event: vscode.ConfigurationChangeEvent
  ): void {
    // determine which keys changed
    const affectedKeys = (Object.keys(DEFAULTS) as SettingKey[]).filter(
      (key) =>
        event.affectsConfiguration(`mdx-preview.${key}`) ||
        (key === SETTINGS.FRAMEWORK_SHIMS &&
          event.affectsConfiguration(
            `mdx-preview.${LEGACY_FRAMEWORK_SHIMS_KEY}`
          ))
    );

    if (affectedKeys.length === 0) {
      return;
    }

    log.debug(`Settings changed: ${affectedKeys.join(', ')}`);
    this.notifySubscribers(affectedKeys);
  }
}
