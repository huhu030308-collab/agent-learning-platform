import * as esbuild from 'esbuild';
import { readFileSync } from 'fs';

const isWatch = process.argv.includes('--watch');

/** @type {esbuild.BuildOptions} */
const extConfig = {
  entryPoints: ['src/extension.ts'],
  bundle: true,
  outfile: 'dist/extension.js',
  platform: 'node',
  format: 'cjs',
  external: ['vscode'],
  sourcemap: true,
  minify: false,
  tsconfig: './tsconfig.json',
};

/** @type {esbuild.BuildOptions} */
const webviewConfig = {
  entryPoints: ['webview-ui/src/index.tsx'],
  bundle: true,
  outfile: 'dist/webview.js',
  platform: 'browser',
  format: 'iife',
  target: ['chrome102', 'node16.17'],
  sourcemap: true,
  minify: false,
  tsconfig: './webview-ui/tsconfig.json',
  loader: { '.css': 'css' },
};

async function build() {
  const buildTime = Date.now();
  console.log('[build] Starting...');

  if (isWatch) {
    const extCtx = await esbuild.context(extConfig);
    const webCtx = await esbuild.context(webviewConfig);
    await extCtx.watch();
    await webCtx.watch();
    console.log('[build] Watching for changes...');
  } else {
    await esbuild.build(extConfig);
    console.log('  ✓ dist/extension.js');
    await esbuild.build(webviewConfig);
    console.log('  ✓ dist/webview.js');
    console.log(`[build] Done in ${Date.now() - buildTime}ms`);
  }
}

build().catch((err) => {
  console.error('[build] Failed:', err);
  process.exit(1);
});
