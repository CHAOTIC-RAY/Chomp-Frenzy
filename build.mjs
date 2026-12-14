import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import * as esbuild from 'esbuild';

// Rebuild Rust WASM engine automatically when cargo + wasm32 target are installed
function tryBuildRustWasm() {
  const cargoDirs = [
    path.join(process.env.HOME || '/root', '.cargo', 'bin'),
    '/usr/local/cargo/bin',
  ];
  const envPath = `${cargoDirs.join(path.delimiter)}${path.delimiter}${process.env.PATH || ''}`;
  try {
    execSync('cargo --version', { stdio: 'ignore', env: { ...process.env, PATH: envPath } });
    execSync(
      'cargo build --manifest-path rust/chomp_engine/Cargo.toml --target wasm32-unknown-unknown --release',
      { stdio: 'inherit', env: { ...process.env, PATH: envPath } }
    );
    const builtWasm = path.join(
      'rust',
      'chomp_engine',
      'target',
      'wasm32-unknown-unknown',
      'release',
      'chomp_engine.wasm'
    );
    if (fs.existsSync(builtWasm)) {
      fs.mkdirSync(path.join('assets', 'wasm'), { recursive: true });
      fs.copyFileSync(builtWasm, path.join('assets', 'wasm', 'chomp_engine.wasm'));
    }
  } catch {
    // Keep checked-in prebuilt assets/wasm/chomp_engine.wasm if Rust toolchain is absent
  }
}

tryBuildRustWasm();

fs.mkdirSync('dist', { recursive: true });
fs.copyFileSync('node_modules/phaser/dist/phaser.min.js', 'dist/phaser.min.js');

const phaserGlobalPlugin = {
  name: 'phaser-global',
  setup(build) {
    build.onResolve({ filter: /^phaser$/ }, () => ({
      path: 'phaser',
      namespace: 'phaser-global',
    }));
    build.onLoad({ filter: /.*/, namespace: 'phaser-global' }, () => ({
      contents: 'module.exports = window.Phaser;',
      loader: 'js',
    }));
  },
};

await esbuild.build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'iife',
  outfile: 'dist/bundle.js',
  define: { global: 'window' },
  plugins: [phaserGlobalPlugin],
});

console.log('Static build ready in project root (index.html, dist/bundle.js, assets/)');
