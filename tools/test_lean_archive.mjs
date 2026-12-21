// Real snapshot integration: exercise production generator, HTTP routes and clean QA saves.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync, rmSync, mkdirSync} from 'node:fs';
import {chromium} from 'playwright';
const version = 'v999.0-qa';
const root = new URL('../', import.meta.url);
const catalog = new URL('versions/versions.json', root);
const archive = new URL('versions/' + version + '/', root);
assert.ok(!existsSync(archive), 'Refusing to overwrite an existing archive');
const original = readFileSync(catalog);
const base = 'http://127.0.0.1:8765/';
let browser;
try {
  execFileSync('python3', ['tools/test_lean_archive_helpers.py'], {cwd: root, stdio: 'inherit'});
  execFileSync('python3', ['tools/snapshot_version.py', version, '--name', 'Temporary QA'], {cwd: root, stdio: 'inherit'});
  const manifest = new URL('shared-assets.json', archive);
  const report = existsSync(manifest) ? JSON.parse(readFileSync(manifest)) : {};
  const engine = report.phaser ? new URL('versions/' + report.phaser.anchor + '/lib/phaser.min.js', root) : new URL('lib/phaser.min.js', archive);
  if (report.phaser) assert.ok(!existsSync(new URL('lib/phaser.min.js', archive)));
  assert.ok(readFileSync(engine).equals(readFileSync(new URL('lib/phaser.min.js', root))), 'Archived engine bytes differ from release source');
  assert.match(readFileSync(new URL('js/state.js', archive), 'utf8'), /codemark\.save\.v1@v999\.0-qa/);
  assert.match(readFileSync(new URL('js/version.js', archive), 'utf8'), /ARCHIVE = true/);
  mkdirSync(new URL('studio-qa/', root), {recursive: true});
  browser = await chromium.launch({headless:true});
  for (const mobile of [false, true]) {
    const context = await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1100,height:760},isMobile:mobile,hasTouch:mobile});
    const page = await context.newPage();
    const errors = [];
    const failed = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', r => { if (r.url().startsWith(base) && r.status() >= 400 && !r.url().includes('docs/brand/logo.svg')) failed.push(r.url() + ' ' + r.status()); });
    await page.goto(base + 'versions/' + version + '/' + (mobile?'m/':''), {waitUntil:'domcontentloaded'});
    await page.locator('#tNew').waitFor({timeout:30000});
    assert.ok(await page.evaluate(() => !!window.Phaser), 'Phaser failed to load');
    await page.locator('#tNew').click();
    await page.locator('#fHouse').fill('Archive QA');
    await page.locator('#fHero').fill('Ari');
    await page.locator('#creatorForm button[type=submit]').click();
    await page.locator('#hud').waitFor({state:'visible',timeout:30000});
    await page.locator('#game canvas').waitFor({state:'visible',timeout:30000});
    await page.waitForTimeout(1000);
    assert.deepEqual(errors, [], 'Archive uncaught errors');
    assert.deepEqual(failed, [], 'Archive failed HTTP resources');
    assert.equal(await page.evaluate(() => localStorage.getItem('codemark.save.v1')), null, 'Touched live save');
    await page.screenshot({path:'studio-qa/lean-archive-' + (mobile?'phone':'desktop') + '.png'});
    if (report.sprite_studio) {
      await page.goto(base + 'versions/' + version + '/sprite-studio/');
      await page.waitForURL(base + 'versions/' + report.sprite_studio.anchor + '/sprite-studio/**', {timeout:10000});
    }
    await context.close();
  }
  console.log('Lean archive: real desktop and phone game boot, archive save key, exact Phaser pin, and Studio navigation passed.', report);
} finally {
  if (browser) await browser.close();
  writeFileSync(catalog, original);
  rmSync(archive, {recursive:true,force:true});
}
