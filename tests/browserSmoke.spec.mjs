import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep, join } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';

const root = resolve(process.cwd());
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.mjs':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.glb':'model/gltf-binary', '.json':'application/json' };

test('browser loads every selectable GLB with finite, consistently scaled geometry', { timeout: 300000 }, async () => {
  const server = http.createServer((req, res) => {
    const requestPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const pathname = requestPath === '/' ? '/index.html' : requestPath;
    const file = resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
    if (!existsSync(file) || !statSync(file).isFile()) { console.error('BROWSER TEST 404:', pathname, '=>', file); res.writeHead(404).end(); return; }
    res.setHeader('content-type', mime[extname(file)] || 'application/octet-stream');
    res.setHeader('cache-control', 'no-store');
    createReadStream(file).pipe(res);
  });
  await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
  const address = server.address();
  let browser;
  try {
    browser = await chromium.launch({ headless:true, args:['--no-sandbox','--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--disable-dev-shm-usage','--ignore-certificate-errors'] });
    const page = await browser.newPage({ viewport:{ width:1365, height:768 } });
    const pageErrors = [];
    const browserDiagnostics = [];
    const missingPaths = [];
    page.on('console', message => { if (message.type() === 'error') browserDiagnostics.push('console: ' + message.text() + ' @ ' + JSON.stringify(message.location())); });
    page.on('requestfailed', request => browserDiagnostics.push('request failed: ' + request.url() + ' :: ' + request.failure()?.errorText));
    const modelResponses = new Map();
    const screenshotDir = resolve(root, 'test-results/vehicle-models');
    await mkdir(screenshotDir, { recursive:true });
    page.on('pageerror', error => pageErrors.push(error.message));
    page.on('response', response => {
      if (response.status() >= 400) {
        browserDiagnostics.push('HTTP ' + response.status() + ': ' + response.url());
        if (response.status() === 404) missingPaths.push(response.url());
      }
      const match = response.url().match(/assets\/cars\/(car_[0-3]\.glb)$/);
      if (match) modelResponses.set(match[1], response.status());
    });
    await page.goto(`http://127.0.0.1:${address.port}/`, { waitUntil:'load', timeout:60000 });
    try { await page.waitForFunction(() => !!window.__macroDriftRuntime?.snapshot, null, { timeout:30000 }); }
    catch (error) {
      const runtimeState = await page.evaluate(() => ({ readyState: document.readyState, moduleScripts: [...document.querySelectorAll('script[type="module"]')].map(script => script.src), loadedResources: performance.getEntriesByType('resource').map(entry => entry.name).filter(name => /main|three|GLTF|meshopt|vehicleModel/.test(name)) }));
      throw new Error('Runtime did not initialize. ' + error.message + '\\nmissing paths: ' + JSON.stringify(missingPaths) + '\\nbrowser diagnostics: ' + browserDiagnostics.join('\\n') + '\\npage errors: ' + pageErrors.join('\\n') + '\\nstate: ' + JSON.stringify(runtimeState));
    }
    await page.locator('#startBtn').click();
    await page.locator('[data-menu-tab="garage"]').click();
    for (const [id, file] of [['timeAttack','car_0.glb'],['outlaw','car_1.glb'],['kei','car_2.glb'],['jdm','car_3.glb']]) {
      await page.locator(`[data-vehicle="${id}"]`).click();
      await page.waitForFunction(expected => {
        const model = window.__macroDriftRuntime?.snapshot()?.vehicleModel;
        return model?.loaded && model.modelId === expected;
      }, id, { timeout:90000 });
      const garageModel = await page.evaluate(() => window.__macroDriftRuntime.snapshot().vehicleModel);
      assert.ok(garageModel.meshCount > 0, `${id} must contain rendered mesh geometry`);
      assert.ok(garageModel.bounds && Object.values(garageModel.bounds).every(Number.isFinite), `${id} bounds must be finite`);
      assert.ok(Math.abs(Math.max(garageModel.bounds.x, garageModel.bounds.z) - 2.05) < 0.04, `${id} horizontal scale must target 2.05 units`);
      assert.ok(garageModel.bounds.y > 0, `${id} must have positive height`);
      assert.equal(modelResponses.get(file), 200, `${file} must load successfully`);

      // The garage panel obscures the rendered vehicle. Capture each model only
      // after entering the actual driving scene so the artifact proves appearance
      // and runtime selection, not merely that the menu was visible.
      await page.locator('#startRaceBtn').click();
      await page.waitForFunction(() => document.querySelector('#menu')?.classList.contains('hidden') || getComputedStyle(document.querySelector('#menu')).display === 'none', null, { timeout:30000 });
      await page.waitForTimeout(1500);
      const drivingState = await page.evaluate(() => ({
        model:window.__macroDriftRuntime.snapshot().vehicleModel,
        canvasSize:document.querySelector('canvas') ? { width:document.querySelector('canvas').width, height:document.querySelector('canvas').height } : null
      }));
      assert.ok(drivingState.model?.loaded && drivingState.model.modelId === id, `${id} GLB must remain active after entering gameplay`);
      assert.ok(drivingState.canvasSize?.width > 0 && drivingState.canvasSize?.height > 0, `${id} gameplay renderer must have a non-empty canvas`);
      await page.screenshot({ path:join(screenshotDir, `${id}-driving.png`), fullPage:false });

      if (id !== 'jdm') {
        await page.locator('#menuBtn').click();
        await page.waitForFunction(() => !document.querySelector('#menu')?.classList.contains('hidden') && getComputedStyle(document.querySelector('#menu')).display !== 'none', null, { timeout:30000 });
        await page.locator('[data-menu-tab="garage"]').click();
      }
    }
    assert.deepEqual(pageErrors, [], 'browser runtime must not throw uncaught page errors');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolveClose => server.close(resolveClose));
  }
});
