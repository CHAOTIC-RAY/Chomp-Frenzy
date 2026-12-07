import * as esbuild from 'esbuild';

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
