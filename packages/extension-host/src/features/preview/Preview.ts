// packages/extension-host/src/features/preview/Preview.ts
// individual preview instance w/ stale detection & custom CSS support

import * as vscode from 'vscode';
import {
  PerformanceObserver,
  type PerformanceObserverEntryList,
  performance,
} from 'perf_hooks';
import { createTaggedLogger } from '../../shared/logging/logger';
import { LogTags, type ModuleDependency } from '@mdx-preview/contracts';
import { PreviewTailwindState } from './PreviewTailwindState';

// module-level tagged logger
const log = createTaggedLogger(LogTags.PREVIEW);

import { refreshPanel } from './webview-manager';
import evaluateInWebview from './evaluate-in-webview';
import { getOutlineProvider } from '../language';
import type { ResolvedConfig } from '../../shared/config/types';
import type { TypeScriptConfiguration } from '../module-runtime/types/module-system';
import type { WatcherManager } from './watchers/WatcherManager';
import type { DocumentTracker } from './watchers/DocumentTracker';

// extracted modules
import { PreviewConfiguration } from './PreviewConfiguration';
import type {
  ConfigurationState,
  PreviewRuntimeConfig,
} from '../../shared/config/types';
import type { StyleConfiguration } from './types/preview';
import {
  PreviewWebviewBridge,
  type WebviewHandle,
} from './PreviewWebviewBridge';
import { PreviewDocumentHandler } from './PreviewDocumentHandler';
import { PreviewInitializer } from './PreviewInitializer';
import { getPreviewManager } from '../../app/services/service-locator';
import { runPreviewUpdateFlow } from './preview-update-flow';
import {
  disposeScrollSyncForPreview,
  resetPreviewScrollSync,
  supportsEditorToPreviewScrollSync,
  syncPreviewScrollFromActiveEditor,
} from './scroll-sync';
import { normalizePathForComparison } from '../../shared/utils/path-utils';

// re-export types for consumers
export type { StyleConfiguration, WebviewHandle };

// * individual preview instance for a document (manage webview, evaluation, & watchers)
export class Preview {
  active = false;
  private _webview?: vscode.Webview;
  private disposed = false;
  private documentUri?: string;

  get webview(): vscode.Webview | undefined {
    return this._webview;
  }

  set webview(value: vscode.Webview | undefined) {
    this._webview = value;
    if (value) {
      this.webviewBridge.setWebview(value);
    }
  }

  // composed modules (existing)
  private configManager: PreviewConfiguration;
  private webviewBridge: PreviewWebviewBridge;
  private documentHandler: PreviewDocumentHandler;
  private initializer: PreviewInitializer;

  // watcher manager for coordinated lifecycle management
  private watcherManager: WatcherManager;

  // Tailwind request tracking (delegated to PreviewTailwindState)
  private tailwindState = new PreviewTailwindState();
  private evaluationSeq = 0;

  // performance tracking (development only)
  private _performanceObserver?: PerformanceObserver;
  private _tailwindWatchSet = '';
  private _tailwindWatchFiles = new Set<string>();
  private _evaluationDuration = 0;
  private _previewDuration = 0;

  // handshake state
  webviewHandshakePromise!: Promise<void>;
  private resolveWebviewHandshakePromise!: () => void;
  private webviewHandshakeId = 0;

  getWebviewHandshakeId(): number {
    return this.webviewHandshakeId;
  }

  // public method for RPC handle to complete handshake
  completeHandshake(handshakeId: number): boolean {
    if (this.disposed || handshakeId !== this.webviewHandshakeId) {
      log.debug(
        `Ignoring stale handshake: ${handshakeId} !== ${this.webviewHandshakeId}`
      );
      return false;
    }

    const arrivedAfterTimeout = this.initializer.consumeHandshakeTimeout();
    this.resolveWebviewHandshakePromise();
    // a timed-out race stays rejected, so late recovery needs a resolved gate
    if (arrivedAfterTimeout) {
      this.webviewHandshakePromise = Promise.resolve();
    }
    this.watcherManager.setReadyGate(this.webviewHandshakePromise);

    if (arrivedAfterTimeout) {
      log.debug('Late handshake after timeout - re-rendering');
      void this.updateWebview(true).catch((err) =>
        log.error('Failed to render after late handshake', err)
      );
    }
    return true;
  }

  get evaluationDuration(): number {
    return this._evaluationDuration;
  }

  set evaluationDuration(value: number) {
    this._evaluationDuration = value;
  }

  // delegate getters to composed modules
  get doc(): vscode.TextDocument {
    return this.documentHandler.doc;
  }

  get dependentFsPaths(): Set<string> {
    return this.documentHandler.dependentFsPaths;
  }

  get dependencyGeneration(): number {
    return this.documentHandler.getDependencyGeneration(this.watcherManager);
  }

  get fsPath(): string {
    return this.documentHandler.fsPath;
  }

  get text(): string {
    return this.documentHandler.text;
  }

  get entryFsDirectory(): string | null {
    return this.documentHandler.entryFsDirectory;
  }

  get typescriptConfiguration() {
    return this.documentHandler.typescriptConfiguration;
  }

  set typescriptConfiguration(value: TypeScriptConfiguration | undefined) {
    this.documentHandler.typescriptConfiguration = value;
  }

  get mdxPreviewConfig(): ResolvedConfig | undefined {
    return this.documentHandler.mdxPreviewConfig;
  }

  get configuration(): ConfigurationState {
    return this.configManager.configuration;
  }

  get styleConfiguration(): StyleConfiguration {
    return this.configManager.styleConfiguration;
  }

  get securityConfiguration() {
    return this.configManager.securityConfiguration;
  }

  get runtimeConfiguration(): PreviewRuntimeConfig {
    return this.configManager.runtimeConfiguration;
  }

  get webviewHandle(): WebviewHandle {
    return this.webviewBridge.getHandle()!;
  }

  constructor(doc: vscode.TextDocument) {
    log.debug('Preview constructor called');

    // initialize composed modules
    this.initializer = new PreviewInitializer();
    this.documentHandler = new PreviewDocumentHandler();
    this.webviewBridge = new PreviewWebviewBridge();
    this.configManager = new PreviewConfiguration(doc.uri, () =>
      this.updateWebview()
    );

    // initialize handshake
    this.initWebviewHandshakePromise();

    // create watchers w/ ready gate (callbacks wait for webview handshake, not started yet)
    this.watcherManager = this.initializer.createWatchers(
      this.configManager.configuration.customCss,
      async (fsPath) => {
        if (!this.active) {
          return;
        }
        await this.invalidateDependency(fsPath);
        await this.updateWebview(true);
      },
      this.webviewHandshakePromise
    );

    // set document handler actions (provides callbacks w/out per-call injection)
    this.documentHandler.setActions({
      markStale: () => this.markStale(),
      invalidate: (fsPath) => this.invalidateDependency(fsPath),
      debouncedUpdate: () => this.configManager.debouncedUpdateWebview(),
      updateWebview: () => this.updateWebview(),
    });

    // set document first (sets document directory for watchers)
    this.setDoc(doc);

    // then start watchers (now document directory is set)
    void this.initializer.startWatchers(this.watcherManager);

    // setup performance observer (development only)
    if (process.env.NODE_ENV === 'development') {
      this._performanceObserver = new PerformanceObserver(
        (list: PerformanceObserverEntryList) => {
          this._previewDuration = list.getEntries()[0].duration;
          vscode.window.showInformationMessage(
            `Previewing used: ${Number(this._previewDuration / 1000).toFixed(2)} seconds. ` +
              `Evaluation used: ${Number(this._evaluationDuration / 1000).toFixed(2)} seconds.`
          );
          performance.clearMarks();
        }
      );
      this._performanceObserver.observe({ entryTypes: ['measure'] });
    }
  }

  initWebviewHandshakePromise(): void {
    if (this.disposed) {
      return;
    }
    this.evaluationSeq += 1;
    this.webviewBridge.beginHandshake();
    this.webviewHandshakeId += 1;
    const handshake = this.initializer.createHandshake();
    this.webviewHandshakePromise = handshake.promise;
    this.resolveWebviewHandshakePromise = handshake.resolve;
    // keep the watcher gate on the live handshake, not a stale (possibly rejected) one
    // (first call runs from the constructor before watcherManager exists; createWatchers seeds the gate)
    if (this.watcherManager) {
      this.watcherManager.setReadyGate(this.webviewHandshakePromise);
    }
  }

  setDoc(doc: vscode.TextDocument): void {
    if (this.disposed) {
      return;
    }
    const nextDocumentUri = doc.uri.toString();
    if (this.documentUri === nextDocumentUri) {
      this.documentHandler.setDoc(doc, this.watcherManager);
      return;
    }
    const documentChanged =
      this.documentUri !== undefined && this.documentUri !== nextDocumentUri;
    this.documentUri = nextDocumentUri;
    this.evaluationSeq += 1;
    this.webviewBridge.invalidateThemeRequests();
    if (documentChanged) {
      this.webviewBridge.clearFrontmatterTheme();
      this.tailwindState.resetForDocument();
    }
    this.configManager.setDocument(doc.uri, () => this.updateWebview());
    this.documentHandler.setDoc(doc, this.watcherManager);
    this.setupConfigWatcher();
    this.setupTypeScriptConfigWatcher();
    this.setupTailwindDetectionWatcher();
    this.initializer.setupCustomCssWatcher(
      this.watcherManager,
      this.configuration.customCss,
      this.entryFsDirectory,
      this.webviewBridge
    );
    if (documentChanged) {
      this.updateTailwindWatchFiles([]);
    }
    this.pushRuntimeConfiguration();
    if (documentChanged) {
      resetPreviewScrollSync(this);
    }
  }

  private setupConfigWatcher(): void {
    // setup config watcher directly via initializer (coordinator was removed)
    this.initializer.setupConfigWatcher(
      this.watcherManager,
      this.doc.uri.scheme,
      this.doc.uri.fsPath,
      () => {
        this.documentHandler.reloadMdxConfig();
        this.refreshWebview().catch((err) =>
          log.error('Failed to refresh after config change', err)
        );
      }
    );
  }

  private setupTypeScriptConfigWatcher(): void {
    this.initializer.setupTypeScriptConfigWatcher(
      this.watcherManager,
      this.doc.uri.scheme,
      this.doc.uri.fsPath,
      () => {
        this.handleTypeScriptConfigChange().catch((err) =>
          log.error('Failed to refresh after TypeScript config change', err)
        );
      }
    );
  }

  private async handleTypeScriptConfigChange(): Promise<void> {
    this.documentHandler.reloadTypescriptConfig(this.watcherManager);
    await this.clearAllCaches();
    await this.updateWebview(true);
  }

  private setupTailwindDetectionWatcher(): void {
    const workspaceRoot = vscode.workspace.getWorkspaceFolder(this.doc.uri)?.uri
      .fsPath;
    this.initializer.setupTailwindDetectionWatcher(
      this.watcherManager,
      this.doc.uri.scheme,
      workspaceRoot,
      () => {
        if (!this.active) {
          return;
        }
        this.updateWebview(true).catch((err) =>
          log.error('Failed to refresh after Tailwind input creation', err)
        );
      },
      (changedPath) => this._tailwindWatchFiles.has(changedPath)
    );
  }

  updateTailwindWatchFiles(watchFiles: string[]): void {
    // keep the existing watcher when the canonical path set is unchanged
    const normalizedWatchFiles = new Set(
      watchFiles.map(normalizePathForComparison)
    );
    const nextWatchSet = [...normalizedWatchFiles].sort().join('\0');
    if (nextWatchSet === this._tailwindWatchSet) {
      return;
    }
    this._tailwindWatchSet = nextWatchSet;
    this._tailwindWatchFiles = normalizedWatchFiles;
    // setup tailwind watcher directly via initializer (coordinator was removed)
    this.initializer.setupTailwindConfigWatcher(
      this.watcherManager,
      watchFiles,
      (_changedPaths) => {
        this.updateWebview(true).catch((err) =>
          log.error('Failed to refresh after Tailwind change', err)
        );
      }
    );
  }

  // Tailwind request tracking (delegate to PreviewTailwindState)
  nextTailwindRequestId(): number {
    return this.tailwindState.nextRequestId();
  }

  isTailwindRequestCurrent(requestId: number): boolean {
    return this.tailwindState.isRequestCurrent(requestId);
  }

  setTailwindBrowserRuntimeEnabled(enabled: boolean): boolean {
    return this.tailwindState.setBrowserRuntimeEnabled(enabled);
  }

  isTailwindBrowserRuntimeEnabled(): boolean {
    return this.tailwindState.isBrowserRuntimeEnabled();
  }

  markTailwindFallbackReason(reason: string): boolean {
    return this.tailwindState.markFallbackReason(reason);
  }

  clearTailwindFallbackReason(): void {
    this.tailwindState.clearFallbackReason();
  }

  resetRenderedVersion(): void {
    this.documentHandler.resetRenderedVersion(this.watcherManager);
  }

  getWebviewUri(fsPath: string): string | undefined {
    return this.webviewBridge.getWebviewUri(fsPath);
  }

  setWebviewHandle(handle: WebviewHandle): void {
    this.webviewBridge.setWebviewHandle(handle, this.watcherManager);
  }

  onWebviewReady(): void {
    this.webviewBridge.onWebviewReady(this.doc.uri);
  }

  applyFrontmatterTheme(
    frontmatter: Record<string, unknown> | undefined
  ): void {
    this.webviewBridge.applyFrontmatterTheme(this.doc.uri, frontmatter);
  }

  pushThemeState(): void {
    this.webviewBridge.pushThemeState(this.doc.uri);
  }

  pushRuntimeConfiguration(): void {
    this.webviewBridge.pushRuntimeConfiguration(this.runtimeConfiguration);
  }

  // clear all caches in the webview (for manual cache refresh command)
  async clearAllCaches(): Promise<void> {
    await this.webviewBridge.clearAllCaches();
  }

  scrollToLine(line: number): void {
    this.webviewBridge.scrollToLine(line);
  }

  syncEditorScrollToPreview(): void {
    if (!supportsEditorToPreviewScrollSync(this.configuration.scrollSync)) {
      return;
    }
    resetPreviewScrollSync(this);
    syncPreviewScrollFromActiveEditor(this);
  }

  markStale(): void {
    this.documentHandler.markStale(this.watcherManager);
  }

  updateDependencies(dependencies: readonly ModuleDependency[]): void {
    this.documentHandler.updateDependencies(dependencies, this.watcherManager);
  }

  commitModuleDependencySnapshot(
    ownerFsPath: string,
    dependencies: readonly ModuleDependency[],
    watchFiles: string[] | undefined,
    generation: number
  ): void {
    this.documentHandler.commitModuleDependencySnapshot(
      ownerFsPath,
      dependencies,
      watchFiles,
      this.watcherManager,
      generation
    );
  }

  // a closed TextDocument keeps its last text, so follow the live one instead
  private async adoptLiveDocument(): Promise<void> {
    const closedDoc = this.doc;
    if (closedDoc.uri.scheme !== 'file') {
      return;
    }
    try {
      const liveDoc = await vscode.workspace.openTextDocument(closedDoc.uri);
      if (this.doc === closedDoc) {
        this.setDoc(liveDoc);
      }
    } catch (error) {
      log.debug('Previewed file is no longer readable', error);
    }
  }

  // update webview w/ current document content (force bypasses version tracking)
  async updateWebview(force = false): Promise<void> {
    if (!this.disposed && this.doc.isClosed) {
      await this.adoptLiveDocument();
    }
    if (this.disposed) {
      return;
    }
    const doc = this.doc;
    const documentIdentity = {
      uri: doc.uri.toString(),
      version: doc.version,
    };
    // monotonic id: stale evaluations must not push over newer ones
    const evaluationId = ++this.evaluationSeq;
    const isCurrent = () => evaluationId === this.evaluationSeq;

    await runPreviewUpdateFlow({
      force,
      doc,
      text: doc.getText(),
      entryFsDirectory: this.entryFsDirectory,
      updateMode: this.configuration.updateMode,
      isCurrent,
      getDocumentTracker: () =>
        this.watcherManager.get<DocumentTracker>('document'),
      evaluate: (content, targetFsPath) =>
        evaluateInWebview(
          this,
          content,
          targetFsPath,
          isCurrent,
          documentIdentity
        ),
    });

    if (!isCurrent()) {
      return;
    }
    // refresh outline tree view after content update
    getOutlineProvider()?.update(this.doc);
  }

  async refreshWebview(): Promise<void> {
    log.debug('refreshWebview called');
    if (this.disposed) {
      return;
    }
    const currentPreview = getPreviewManager().getCurrentPreview();
    if (!currentPreview) {
      return;
    }

    refreshPanel(currentPreview);
    await this.updateWebview(true);
  }

  async handleDidChangeTextDocument(
    fsPath: string,
    doc: vscode.TextDocument
  ): Promise<void> {
    await this.documentHandler.handleDidChangeTextDocument(
      fsPath,
      doc,
      this.active,
      this.configuration.updateMode
    );
  }

  async handleDidSaveTextDocument(fsPath: string): Promise<void> {
    await this.documentHandler.handleDidSaveTextDocument(
      fsPath,
      this.active,
      this.configuration.updateMode
    );
  }

  private async invalidateDependency(fsPath: string): Promise<void> {
    const invalidationPaths =
      this.documentHandler.getDependencyInvalidationPaths(
        fsPath,
        this.watcherManager
      );
    for (const invalidationPath of invalidationPaths) {
      await this.webviewBridge.invalidate(invalidationPath);
    }
  }

  updateConfiguration(): void {
    if (this.disposed) {
      return;
    }
    const result = this.configManager.updateConfiguration(this.doc.uri, () =>
      this.updateWebview()
    );

    if (result.needsRuntimeConfigPush) {
      this.pushRuntimeConfiguration();
    }

    if (result.scrollSyncChanged) {
      if (supportsEditorToPreviewScrollSync(this.configuration.scrollSync)) {
        this.syncEditorScrollToPreview();
      } else {
        resetPreviewScrollSync(this);
      }
    }

    if (result.needsCssWatcherUpdate) {
      // setup custom CSS watcher directly via initializer (coordinator was removed)
      this.initializer.setupCustomCssWatcher(
        this.watcherManager,
        this.configuration.customCss,
        this.entryFsDirectory,
        this.webviewBridge
      );
    }

    if (result.needsWebviewRefresh) {
      this.refreshWebview().catch((err) =>
        log.error('Failed to refresh preview', err)
      );
    }
  }

  // dispose of resources held by this preview
  dispose(): void {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.evaluationSeq += 1;
    this.tailwindState.resetForDocument();
    this._performanceObserver?.disconnect();
    this._performanceObserver = undefined;
    this.configManager.dispose();
    this.initializer.dispose();
    disposeScrollSyncForPreview(this);
    this.watcherManager.dispose();
    this.webviewBridge.dispose();
    this._webview = undefined;
  }
}
