// scripts/smoke-vsix/driver.ts
// open the fixture through the installed extension in a real VS Code host

import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { commands, extensions, Uri, workspace } from 'vscode';

export async function activate(): Promise<void> {
  const result = join(__dirname, 'result.json');
  try {
    const folder = workspace.workspaceFolders?.[0];
    if (!folder || extensions.getExtension('unifiedjs.vscode-mdx')) {
      throw new Error('Expected one fixture folder without the MDX companion');
    }
    const uri = Uri.joinPath(folder.uri, 'index.mdx');
    const document = await workspace.openTextDocument(uri);
    const scripts = workspace
      .getConfiguration('mdx-preview', uri)
      .get('preview.enableScripts');
    await commands.executeCommand(
      'mdx-preview.commands.openPreviewFromExplorer',
      uri
    );
    writeFileSync(
      result,
      JSON.stringify({
        trusted: workspace.isTrusted,
        scripts,
        language: document.languageId,
      })
    );
  } catch (error) {
    writeFileSync(result, JSON.stringify({ error: String(error) }));
  }
}
