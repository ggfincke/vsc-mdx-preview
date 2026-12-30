// packages/extension-host/src/features/module-runtime/handlers/SassHandler.ts
// handler for SASS/SCSS files - compile to CSS using workspace's sass package

import * as fs from 'fs';
import * as path from 'path';
import * as vscode from 'vscode';
import { fileURLToPath, pathToFileURL } from 'url';
import { LogTags } from '@mdx-preview/contracts';
import { extractErrorMessage } from '@mdx-preview/runtime-utils';
import type {
  FileTypeHandler,
  FileTypeHandlerResult,
  ModuleExecutionContext,
} from '../types/handlers';
import { getBrowserResolver } from '../resolution/resolver-factory';
import { buildCssResult } from './result-builders';
import { createTaggedLogger } from '../../../shared/logging/logger';
import { SASS_EXTENSIONS } from '../../../shared/constants';
import {
  createKeyedLazyImport,
  loadModuleWithEsmFallback,
} from '../../../shared/utils/lazy-import';
import { normalizePathForComparison } from '../../../shared/utils/path-utils';

// module-level tagged logger for SASS handler
const log = createTaggedLogger(LogTags.SASS_HANDLER);

// type-only import for sass module (doesn't bundle the implementation)
type SassModule = typeof import('sass');
type CompileResult = import('sass').CompileResult;

// keyed lazy import for sass module (per workspace root)
const sassLoader = createKeyedLazyImport<SassModule>({
  async loadFn(workspaceRoot: string) {
    const sassPath = path.join(workspaceRoot, 'node_modules', 'sass');
    return loadModuleWithEsmFallback<SassModule>(sassPath);
  },

  validate(mod) {
    return typeof mod.compileStringAsync === 'function';
  },

  onValidationFailed(key) {
    const sassPath = path.join(key, 'node_modules', 'sass');
    log.warn(`sass at ${sassPath} missing compileStringAsync`);
  },

  onLoaded(key) {
    const sassPath = path.join(key, 'node_modules', 'sass');
    log.debug(`Loaded sass from workspace: ${sassPath}`);
  },

  onLoadFailed(key, error) {
    log.debug(
      `sass not found in workspace ${key}: ${extractErrorMessage(error)}`
    );
  },
});

// clear cached sass modules (call when workspace changes or on refresh)
export function clearSassCache(): void {
  sassLoader.clear();
  log.debug('Sass cache cleared');
}

// boxed-comment border (length must stay exact)
const SASS_COMMENT_BORDER =
  '════════════════════════════════════════════════════════════════════════════';

// build a boxed CSS comment w/ title & precomputed body
function buildSassCssComment(title: string, body: string): string {
  return `/* ${SASS_COMMENT_BORDER}
   ${title}
   ${SASS_COMMENT_BORDER}

${body}

   ${SASS_COMMENT_BORDER} */
`;
}

// generate helpful CSS comment when sass is not available
function buildSassNotInstalledResult(
  fsPath: string,
  context: ModuleExecutionContext
): FileTypeHandlerResult {
  const fileName = path.basename(fsPath);
  const body = `   The file "${fileName}" could not be compiled because the 'sass'
   package is not installed in your workspace.

   To enable SCSS/Sass support, run one of the following commands in your
   project directory:

     npm install -D sass
     # or
     yarn add -D sass
     # or
     pnpm add -D sass

   After installing, refresh the MDX preview (Cmd/Ctrl+Shift+P -> "MDX: Refresh Preview")`;
  const helpfulCss = buildSassCssComment(
    'MDX Preview: SCSS/Sass Support Not Available',
    body
  );
  return buildCssResult(fsPath, helpfulCss, context);
}

// keep only canonical local imports that need host-side invalidation
function collectSassWatchFiles(
  loadedUrls: readonly URL[],
  entryFsPath: string
): string[] {
  const entryKey = normalizePathForComparison(entryFsPath);
  const watchFiles = new Map<string, string>();

  for (const loadedUrl of loadedUrls) {
    if (loadedUrl.protocol !== 'file:') {
      continue;
    }

    let loadedFsPath: string;
    try {
      loadedFsPath = path.normalize(fileURLToPath(loadedUrl));
    } catch {
      continue;
    }

    const loadedKey = normalizePathForComparison(loadedFsPath);
    if (loadedKey === entryKey) {
      continue;
    }
    watchFiles.set(loadedKey, loadedFsPath);
  }

  return [...watchFiles.values()];
}

// resolve a package stylesheet URL, leaving partials, extensions, & index files to Sass
function findPackageStylesheet(url: string, containingDir: string): URL | null {
  try {
    const resolved = getBrowserResolver().resolveSync({}, containingDir, url);
    // NUL marks an escaped `#`, which the directory walk below handles
    if (
      resolved &&
      !resolved.includes('\0') &&
      /\.(?:css|scss|sass)$/i.test(resolved)
    ) {
      // pathToFileURL handles Windows drive letters & special chars
      return pathToFileURL(resolved);
    }
  } catch {
    // extensionless & partial names are not JavaScript modules
  }

  const packageName = url.split('/', url.startsWith('@') ? 2 : 1).join('/');
  let currentDir = containingDir;
  for (;;) {
    const modulesDir = path.join(currentDir, 'node_modules');
    if (fs.existsSync(path.join(modulesDir, packageName))) {
      return pathToFileURL(path.join(modulesDir, url));
    }
    const parentDir = path.dirname(currentDir);
    if (parentDir === currentDir) {
      return null;
    }
    currentDir = parentDir;
  }
}

// handler for .scss & .sass files - compile SASS/SCSS to CSS using workspace's sass
export class SassHandler implements FileTypeHandler {
  extensions = [...SASS_EXTENSIONS];

  async handle(
    code: string,
    fsPath: string,
    context: ModuleExecutionContext
  ): Promise<FileTypeHandlerResult> {
    const workspaceRoot =
      vscode.workspace.getWorkspaceFolder(context.documentUri)?.uri.fsPath ??
      context.entryFsDirectory;

    // if no workspace root, return helpful message
    if (!workspaceRoot) {
      log.debug('No workspace root available');
      return buildSassNotInstalledResult(fsPath, context);
    }

    // try to load sass from workspace
    const sass = await sassLoader.get(workspaceRoot);

    if (!sass) {
      // return CSS comment explaining how to enable SCSS support
      log.warn(
        `sass not installed in workspace, returning help message for ${fsPath}`
      );
      return buildSassNotInstalledResult(fsPath, context);
    }

    // compile the selected live source while retaining the file import base
    try {
      const entryUrl = pathToFileURL(fsPath);

      const result: CompileResult = await sass.compileStringAsync(code, {
        url: entryUrl,
        syntax:
          path.extname(fsPath).toLowerCase() === '.sass' ? 'indented' : 'scss',
        importers: [
          {
            findFileUrl: (url: string) =>
              findPackageStylesheet(url, path.dirname(fsPath)),
          },
        ],
      });

      return buildCssResult(
        fsPath,
        result.css,
        context,
        collectSassWatchFiles(result.loadedUrls, fsPath)
      );
    } catch (error: unknown) {
      // sass compilation error - return error as CSS comment for visibility
      const errorMessage = extractErrorMessage(error);
      const indentedError = errorMessage
        .split('\n')
        .map((line) => '   ' + line)
        .join('\n');
      const body = `   File: ${path.basename(fsPath)}

   Error:
${indentedError}`;
      const errorCss = buildSassCssComment(
        'MDX Preview: SCSS Compilation Error',
        body
      );
      log.warn(`Compilation error for ${fsPath}: ${errorMessage}`);
      return buildCssResult(fsPath, errorCss, context);
    }
  }
}
