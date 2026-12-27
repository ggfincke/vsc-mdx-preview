// scripts/smoke-vsix.ts
// exercise the packaged preview in disposable VS Code windows

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { transformSync } from 'esbuild';

const CODE = process.env.VSCODE_EXECUTABLE ?? '/usr/share/code/code';
const CASES = [
  { name: 'restricted', trusted: false, shims: true },
  { name: 'trusted-shim', trusted: true, shims: true },
  { name: 'trusted-local', trusted: true, shims: false },
];
type Scenario = (typeof CASES)[number];

function writeJson(file: string, value: unknown): void {
  writeFileSync(file, JSON.stringify(value));
}

function prepareHost(root: string, vsix: string, scenario: Scenario) {
  const profile = join(root, 'profile');
  const extensions = join(root, 'extensions');
  const driver = join(extensions, 'smoke-driver');
  const workspace = join(root, 'workspace');
  for (const dir of [join(profile, 'User'), driver]) {
    mkdirSync(dir, { recursive: true });
  }

  // unpack just this artifact so VS Code cannot install extension pack members
  execFileSync('unzip', ['-q', vsix, 'extension/*', '-d', extensions], {
    timeout: 15000,
  });
  writeJson(join(driver, 'package.json'), {
    name: 'smoke-driver',
    publisher: 'local',
    version: '0.0.1',
    engines: { vscode: '^1.104.0' },
    main: './driver.js',
    activationEvents: ['onStartupFinished'],
    capabilities: { untrustedWorkspaces: { supported: true } },
  });
  const source = readFileSync(join(__dirname, 'smoke-vsix/driver.ts'), 'utf8');
  writeFileSync(
    join(driver, 'driver.js'),
    transformSync(source, {
      loader: 'ts',
      format: 'cjs',
    }).code
  );
  const settings = {
    'security.workspace.trust.startupPrompt': 'never',
    'workbench.startupEditor': 'none',
    'update.mode': 'none',
    'extensions.autoUpdate': false,
    'extensions.autoCheckUpdates': false,
    'extensions.ignoreRecommendations': true,
    'chat.disableAIFeatures': true,
    'telemetry.telemetryLevel': 'off',
    'mdx-preview.preview.enableScripts': true,
    'mdx-preview.framework': 'nextjs',
    'mdx-preview.componentShims': scenario.shims,
  };
  const settingsFile = join(profile, 'User/settings.json');
  writeJson(settingsFile, settings);
  writeFixture(workspace);
  return { profile, extensions, workspace, driver, settings, settingsFile };
}

function writeFixture(workspace: string) {
  // leave next out of workspace dependencies so auto-detection stays generic
  const next = join(workspace, 'node_modules/next');
  mkdirSync(next, { recursive: true });
  writeFileSync(
    join(workspace, 'index.mdx'),
    `import Probe from './Probe.jsx'
import Link from 'next/link'

# Static heading

<Probe />

<Link href="/fixture">Fixture link</Link>
`
  );
  writeFileSync(
    join(workspace, 'Probe.jsx'),
    `import React from 'react'
document.body.dataset.probe = 'executed'
export default function Probe() { return <strong>Local JSX rendered</strong> }
`
  );
  writeJson(join(next, 'package.json'), {
    name: 'next',
    exports: { './link': './link.jsx' },
  });
  writeFileSync(
    join(next, 'link.jsx'),
    `import React from 'react'
export default function Link() { return <span>Workspace link</span> }
`
  );
}

interface Target {
  type: string;
  url: string;
  webSocketDebuggerUrl: string;
}

interface Preview {
  text: string;
  error?: string;
  safe: boolean;
  executed: boolean;
  shim: boolean;
}

// inspect the webview's active document, excluding editor text and notifications
const PREVIEW_EXPRESSION = `(() => {
  const doc = document.getElementById('active-frame')?.contentDocument;
  if (!doc?.body) return;
  return {
    text: doc.querySelector('.markdown-body')?.innerText ?? '',
    error: doc.querySelector('.mdx-preview-error-message')?.innerText,
    safe: !!doc.querySelector('.mdx-preview-trust-banner--warning'),
    executed: doc.body.dataset.probe === 'executed',
    shim: !!doc.querySelector('.markdown-body a[href="/fixture"]')
  };
})()`;

async function readPreview(port: number): Promise<Preview | undefined> {
  const response = await fetch(`http://127.0.0.1:${port}/json/list`, {
    signal: AbortSignal.timeout(3000),
  });
  const targets = (await response.json()) as Target[];
  const frame = targets.find(
    (target) =>
      target.type === 'iframe' && target.url.startsWith('vscode-webview://')
  );
  if (!frame) {
    return;
  }
  const socket = new WebSocket(frame.webSocketDebuggerUrl);
  const signal = AbortSignal.timeout(3000);
  try {
    await once(socket, 'open', { signal });
    const reply = once(socket, 'message', { signal });
    socket.send(
      JSON.stringify({
        id: 1,
        method: 'Runtime.evaluate',
        params: { returnByValue: true, expression: PREVIEW_EXPRESSION },
      })
    );
    const [event] = await reply;
    const { result, error } = JSON.parse(event.data);
    if (error || result.exceptionDetails) {
      throw new Error(JSON.stringify(error ?? result.exceptionDetails));
    }
    return result.result.value;
  } finally {
    socket.close();
  }
}

function launchCode(
  root: string,
  paths: ReturnType<typeof prepareHost>,
  trusted: boolean
) {
  const { profile, extensions, workspace } = paths;
  return spawn(
    CODE,
    [
      '--user-data-dir',
      profile,
      '--extensions-dir',
      extensions,
      '--new-window',
      '--skip-welcome',
      '--skip-release-notes',
      '--disable-updates',
      '--disable-telemetry',
      '--disable-gpu',
      '--password-store=basic',
      '--remote-debugging-port=0',
      ...(process.env.WAYLAND_DISPLAY ? ['--ozone-platform=wayland'] : []),
      ...(trusted ? ['--disable-workspace-trust'] : []),
      workspace,
    ],
    {
      cwd: root,
      stdio: ['ignore', 'ignore', 'pipe'],
      env: {
        ...process.env,
        HOME: root,
        XDG_CONFIG_HOME: root,
        XDG_CACHE_HOME: root,
        XDG_DATA_HOME: root,
        XDG_STATE_HOME: root,
        VSCODE_IPC_HOOK_CLI: undefined,
        VSCODE_PORTABLE: undefined,
      },
    }
  );
}

async function runCase(root: string, vsix: string, scenario: Scenario) {
  const paths = prepareHost(root, vsix, scenario);
  const host = launchCode(root, paths, scenario.trusted);
  await once(host, 'spawn');
  let logs = '';
  host.stderr.on('data', (chunk) => {
    logs = (logs + chunk).slice(-1800);
  });
  const exit = once(host, 'exit');
  const interrupt = () => host.kill('SIGTERM');
  process.once('SIGINT', interrupt);
  process.once('SIGTERM', interrupt);
  let preview: Preview | undefined;
  let toggled = false;
  try {
    const result = join(paths.driver, 'result.json');
    const portFile = join(paths.profile, 'DevToolsActivePort');
    const deadline = Date.now() + 45000;
    while (
      Date.now() < deadline &&
      host.exitCode === null &&
      !host.killed &&
      !host.signalCode
    ) {
      await delay(250);
      if (!existsSync(result)) {
        continue;
      }
      const state = JSON.parse(readFileSync(result, 'utf8'));
      assert.deepEqual(state, {
        trusted: scenario.trusted,
        scripts: true,
        language: 'mdx',
      });
      const port = parseInt(readFileSync(portFile, 'utf8'), 10);
      preview = await readPreview(port);
      if (preview?.error) {
        throw new Error(preview.error);
      }
      if (!preview?.text.includes('Static heading')) {
        continue;
      }
      assert.equal(preview.safe, !scenario.trusted);
      assert.equal(preview.executed, scenario.trusted);
      assert.equal(
        preview.text.includes('Local JSX rendered'),
        scenario.trusted
      );
      if (toggled && preview.shim) {
        continue;
      }
      const expectShim: boolean =
        scenario.trusted && scenario.shims && !toggled;
      assert.equal(preview.shim, expectShim);
      assert.equal(
        preview.text.includes('Workspace link'),
        scenario.trusted && !expectShim
      );
      console.log(
        `PASS ${toggled ? 'live-disable' : scenario.name}`,
        state,
        preview
      );
      if (expectShim) {
        // changing settings must invalidate aliases in the already open preview
        toggled = true;
        writeJson(paths.settingsFile, {
          ...paths.settings,
          'mdx-preview.componentShims': false,
        });
        continue;
      }
      return;
    }
    throw new Error('No rendered fixture before timeout or Code exit');
  } catch (error) {
    throw new Error(
      `${scenario.name} failed, preview ${JSON.stringify(preview)}\n${logs}`,
      { cause: error }
    );
  } finally {
    host.kill('SIGTERM');
    const force = setTimeout(() => host.kill('SIGKILL'), 5000);
    await exit;
    clearTimeout(force);
    process.off('SIGINT', interrupt);
    process.off('SIGTERM', interrupt);
  }
}

async function main() {
  const file = process.argv[2];
  assert(
    file && existsSync(file),
    'Usage: npm run test:vsix -- <path-to-vsix>'
  );
  assert(
    existsSync(CODE),
    'Set VSCODE_EXECUTABLE to the VS Code desktop binary'
  );
  const scratch = resolve('.vscode-test');
  mkdirSync(scratch, { recursive: true });
  const root = mkdtempSync(join(scratch, 'smoke-'));
  try {
    for (const scenario of CASES) {
      await runCase(join(root, scenario.name), resolve(file), scenario);
    }
  } finally {
    rmSync(root, { recursive: true, force: true, maxRetries: 3 });
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
