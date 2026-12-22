// Ejecutar con node tests/ui/run.mjs. Usa Chrome instalado y las dependencias de Vite.
import { build } from 'vite';
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const dir = mkdtempSync(join(tmpdir(), 'ragnar-coach-'));
try {
  const fake = resolve('tests/ui/fakeStore.js');
  await build({
    configFile: false, publicDir: false,
    define: { 'process.env.NODE_ENV': JSON.stringify('production') },
    resolve: { alias: [
      { find: /^(firebase\/(auth|firestore)|\.\.\/firebase)$/, replacement: fake }
    ] },
    build: {
      outDir: dir,
      lib: { entry: 'tests/ui/coach.jsx', name: 'CoachUI', formats: ['iife'], fileName: () => 'check.js', cssFileName: 'check' }
    }
  });
  const css = readFileSync(join(dir, 'check.css'), 'utf8');
  const js = readFileSync(join(dir, 'check.js'), 'utf8');
  const page = '<!doctype html><meta charset="utf-8"><style>' + css +
    '*{animation:none!important;transition:none!important}</style><div id="root"></div><script>window.onerror = (message) => { parent.document.querySelector("#result").textContent=message; };' +
    js.replaceAll('</script', '<\\/script') + '</script>';
  for (const [w,h] of [[1365,600],[1024,480],[390,844],[320,480]]) {
    const file = join(dir, 'run.html');
    writeFileSync(file, `<!doctype html><meta charset="utf-8"><pre id="result">Sin resultado</pre>
      <iframe width="${w}" height="${h}"></iframe>
      <script>document.querySelector('iframe').srcdoc=${JSON.stringify(page).replaceAll('<','\\u003c')}</script>`);
    const out = execFileSync(process.env.CHROME_BIN || 'google-chrome', [
      '--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
      '--user-data-dir=' + join(dir, 'profile'), '--virtual-time-budget=5000', '--dump-dom', pathToFileURL(file).href
    ], {encoding:'utf8',maxBuffer:8*1024*1024,timeout:30000,stdio:['ignore','pipe','pipe']});
    const result = out.match(/<pre id="result">([^<]*)<\/pre>/)?.[1];
    assert.equal(result, 'OK', `${w}×${h} · ${result}`);
    console.log(`OK · ${w}×${h} · claro y oscuro`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
