import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(process.cwd());
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json'
};

test('browser boots Macro Drift and confirms player-controlled vehicle motion', { timeout: 180000 }, async () => {
  const server = http.createServer((req, res) => {
    const requestPath = decodeURIComponent(new URL(req.url, 'http://127.0.0.1').pathname);
    const pathname = requestPath === '/' ? '/index.html' : requestPath;
    const file = resolve(root, '.' + pathname);
    if (file !== root && !file.startsWith(root + sep)) {
      res.writeHead(403).end();
      return;
    }
    if (!existsSync(file) || !statSync(file).isFile()) {
      res.writeHead(404).end();
      return;
    }
    res.setHeader('content-type', mime[extname(file)] || 'application/octet-stream');
    res.setHeader('cache-control', 'no-store');
    createReadStream(file).pipe(res);
  });

  await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
  const address = server.address();
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--enable-webgl', '--use-gl=angle', '--use-angle=swiftshader', '--disable-dev-shm-usage', '--ignore-certificate-errors']
    });
    const page = await browser.newPage({ viewport: { width: 1365, height: 768 } });
    const pageErrors = [];
    const shaderErrors = [];
    page.on('console', message => {
      if (message.type() === 'error' && /shader|program|GL_INVALID/i.test(message.text())) shaderErrors.push(message.text());
    });
    page.on('pageerror', error => pageErrors.push(error.message));

    await page.goto('http://127.0.0.1:' + address.port + '/', { waitUntil: 'load', timeout: 60000 });
    await page.waitForFunction(() => typeof window.__macroDriftRuntime?.snapshot === 'function', null, { timeout: 45000 });

    const initial = await page.evaluate(() => window.__macroDriftRuntime.snapshot());
    assert.equal(initial.started, false, 'game should begin in the menu');
    assert.ok(initial.frames >= 0, 'runtime frame counter should be available');

    await page.locator('#startBtn').click();
    await page.locator('#startRaceBtn').click();
    await page.waitForFunction(() => window.__macroDriftRuntime.snapshot().started === true, null, { timeout: 30000 });

    await page.keyboard.down('w');
    try {
      await page.waitForFunction(() => window.__macroDriftRuntime.snapshot().speed > 0.25, null, { timeout: 15000 });
    } finally {
      await page.keyboard.up('w');
    }

    const driven = await page.evaluate(() => window.__macroDriftRuntime.snapshot());
    assert.ok(driven.physicsSteps > 0, 'physics loop must advance');
    assert.ok(driven.speed > 0.25, 'player input must move the vehicle');
    await page.waitForFunction(()=>window.__macroDriftRuntime.snapshot().vehicleModel?.assetSlot!=null,null,{timeout:60000});
    const activeVehicleModel=await page.evaluate(()=>window.__macroDriftRuntime.snapshot().vehicleModel);
    assert.match(activeVehicleModel.assetSlot,/^car_[0-3]\.glb$/,'selected garage car must load its mapped GLB model');
    assert.ok(activeVehicleModel.bounds.length>2 && activeVehicleModel.bounds.width>.35 && activeVehicleModel.bounds.height>.35,'imported model must be normalized to the game chassis scale');
    const activeVehiclePhysics=await page.evaluate(()=>window.__macroDriftRuntime.snapshot().vehiclePhysics);
    assert.ok(activeVehiclePhysics && activeVehiclePhysics.mass>0,'selected garage car must have a configured physical mass');
    assert.ok(activeVehiclePhysics.wheelbase>1 && activeVehiclePhysics.trackWidth>.7,'selected garage car must use its full-scale chassis geometry');
    assert.ok(activeVehiclePhysics.wheelRadius>.14 && activeVehiclePhysics.cgHeight>.2,'selected garage car must use calibrated wheel and CG dimensions');
    assert.ok(['FWD','RWD','AWD','TBD'].includes(activeVehiclePhysics.drivetrain),'selected garage car must expose its drivetrain configuration');

    assert.ok(driven.physicsPosition && Number.isFinite(driven.physicsPosition.x) && Number.isFinite(driven.physicsPosition.z), 'physics position must remain finite');
    const rainControl=page.locator('#rainIntensity');
    assert.equal(await rainControl.count(),1,'weather settings must expose rain intensity');
    await rainControl.evaluate(element=>{element.value='1';element.dispatchEvent(new Event('input',{bubbles:true}));});
    await page.waitForFunction(()=>window.__macroDriftRuntime.weatherSnapshot().wetness>0.2,null,{timeout:12000});
    const rainy=await page.evaluate(()=>window.__macroDriftRuntime.weatherSnapshot());
    assert.equal(rainy.rainIntensity,1,'weather control must update the shared rain input');
    assert.ok(rainy.wetness>0.2,'rain must advance the shared road wetness state');
    assert.match(await page.locator('#weatherSurfaceReadout').textContent(),/WET/,'settings must display the changing road wetness');
    await rainControl.evaluate(element=>{element.value='0';element.dispatchEvent(new Event('input',{bubbles:true}));});
    assert.equal((await page.evaluate(()=>window.__macroDriftRuntime.weatherSnapshot())).rainIntensity,0,'rain can be switched off');
    assert.equal(driven.lastRuntimeError, null, 'runtime must not report an uncaught error');
    assert.deepEqual(pageErrors, [], 'browser must not throw uncaught page errors');
    assert.deepEqual(shaderErrors, [], 'WebGL shader compilation must not report errors');
  } finally {
    if (browser) await browser.close();
    await new Promise(resolveClose => server.close(resolveClose));
  }
});
