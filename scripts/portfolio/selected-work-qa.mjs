/** Real-browser checks for the project catalog, surgical demos, filters and saved layouts. */
import assert from 'node:assert/strict';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { startBrowser } from '../watch-language/browser-helper.mjs';

const base = process.env.SELECTED_QA_URL ?? 'http://127.0.0.1:4373/';
const baseline = process.env.SELECTED_QA_BASELINE;
const output = process.env.SELECTED_QA_OUTPUT ?? '/tmp/selected-universal-browser';
await mkdir(output, { recursive: true });
const selected = [
  'universal-ai-proctor', 'fx-regime-radar', 'viscera-atlas', 'de-novo-drug-design',
  'ai-proctor', 'astro-pilot', 'pixel-morph', 'laparoscopic-skills-trainer',
];
const projectIds = (await readdir(new URL('../../src/content/projects/', import.meta.url)))
  .filter(name => name.endsWith('.md')).map(name => name.slice(0, -3)).sort();
const checks = [];
const browser = await startBrowser('about:blank', { width: 1440, height: 1000 });
const page = (fn, arg) => browser.evaluate(`(${fn.toString()})(${JSON.stringify(arg)})`);
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function waitFor(fn, label, arg) {
  for (let i = 0; i < 150; i++) {
    if (await page(fn, arg)) return;
    await pause(100);
  }
  throw new Error(`Timed out: ${label}`);
}
async function navigate(url) {
  const old = await page(() => performance.timeOrigin);
  await browser.send('Page.navigate', { url });
  await waitFor(({ old, target }) => performance.timeOrigin !== old && location.href === target && window.__siteReady && document.querySelector('[data-grid]'), 'site ready', { old, target: new URL(url).href });
  await page(() => document.fonts.ready.then(() => true));
}
async function resetLayout() {
  const old = await page(() => { localStorage.removeItem('catalog-view'); return performance.timeOrigin; });
  await browser.send('Page.reload');
  await waitFor(old => performance.timeOrigin !== old && window.__siteReady && document.querySelector('[data-grid]')?.dataset.view === 'list', 'default list', old);
  await page(() => document.fonts.ready.then(() => true));
}
async function measure() {
  return page(() => {
    const wrap = document.querySelector('#catalog [data-grid]');
    function cardBackground(element) {
      const color = getComputedStyle(element).backgroundColor;
      if (color === 'rgba(0, 0, 0, 0)' && element.parentElement) return cardBackground(element.parentElement);
      return color;
    }
    const sections = [...document.querySelectorAll('main section')];
    const research = sections.findIndex(section => section.id === 'research');
    return {
      view: wrap.dataset.view,
      theme: getComputedStyle(document.documentElement).colorScheme,
      catalogAfterResearch: research >= 0 && sections[research + 1] === wrap.closest('#catalog'),
      oldSections: !!document.querySelector('section#featured, section#virtamed'),
      gridWidth: wrap.getBoundingClientRect().width,
      overflow: document.documentElement.scrollWidth > innerWidth,
      rows: [...wrap.querySelectorAll(':scope > [data-card]')].map(card => {
        const image = card.querySelector('img');
        return {
          id: card.dataset.id, title: card.querySelector('h3')?.textContent.trim(),
          featured: card.classList.contains('card--featured'),
          background: cardBackground(card),
          width: card.getBoundingClientRect().width,
          image: !!image?.naturalWidth && image.getBoundingClientRect().width > 0,
          imagePath: image?.currentSrc && new URL(image.currentSrc).pathname,
          preview: !!card.querySelector('[data-preview]'), watch: !!card.querySelector('[data-video-open]'),
        };
      }),
      errors: window.__selectedErrors,
    };
  });
}
function checkCatalog(result) {
  assert.ok(result.catalogAfterResearch, 'The catalog should immediately follow Publications');
  assert.equal(result.oldSections, false);
  assert.equal(result.overflow, false);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(result.rows.slice(0, selected.length).map(card => card.id), selected);
  assert.deepEqual(result.rows.filter(card => card.featured).map(card => card.id), selected);
  assert.equal(result.rows[selected.length].id, 'virtamed');
  assert.deepEqual(result.rows.filter(card => card.id !== 'virtamed').map(card => card.id).sort(), projectIds);
  assert.equal(result.rows.length, projectIds.length + 1);
  assert.ok(Math.abs(result.gridWidth - result.rows[selected.length].width) < 2, 'VirtaMed should occupy a full row');
  const regular = result.rows.find(card => !card.featured && card.id !== 'virtamed');
  for (const card of result.rows) {
    if (result.theme === 'light') assert.equal(card.background, 'rgb(255, 255, 255)', `Expected white on ${card.id}`);
    if (card.featured) assert.equal(card.background, regular.background, `Unexpected highlight on ${card.id}`);
  }
  assert.ok(result.rows.filter(card => card.id !== 'virtamed').every(card => card.image), 'Every project thumbnail renders');
}
async function checkFiltersAndDemos(total) {
  const expectedSurgical = await page(() => [...document.querySelectorAll('[data-card][data-category="surgical-ai"]')]
    .map(card => card.dataset.id));
  assert.ok(expectedSurgical.includes('virtamed') && expectedSurgical.length < total);
  await page(() => document.querySelector('input[name="cat"][value="surgical-ai"]').click());
  await waitFor(() => new URLSearchParams(location.search).get('cat') === 'surgical-ai', 'surgical filter');
  const surgical = await page(() => ({
    ids: [...document.querySelectorAll('[data-card]:not([hidden])')].map(card => card.dataset.id),
    status: document.querySelector('[data-status]').textContent,
  }));
  assert.deepEqual(surgical.ids, expectedSurgical);
  assert.equal(surgical.status, `${expectedSurgical.length} of ${total} projects`);
  await page(() => document.querySelector('[data-clear]').click());
  await waitFor(total => document.querySelectorAll('[data-card]:not([hidden])').length === total, 'clear category', total);
  await page(() => {
    const input = document.querySelector('input[name="q"]');
    input.value = 'FX Regime Radar';
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await waitFor(() => document.querySelectorAll('[data-card]:not([hidden])').length === 1, 'search');
  assert.equal(await page(() => document.querySelector('[data-card]:not([hidden])').dataset.id), 'fx-regime-radar');
  await page(() => document.querySelector('[data-clear]').click());
  await waitFor(total => document.querySelectorAll('[data-card]:not([hidden])').length === total, 'clear search', total);

  const demos = await page(() => {
    const showcase = document.querySelector('#catalog #virtamed');
    const details = showcase.querySelector('details');
    const buttons = [...showcase.querySelectorAll('[data-video-open]')];
    const initiallyOpen = details.open;
    details.querySelector('summary').click();
    return { initiallyOpen, expanded: details.open,
      ids: buttons.map(button => JSON.parse(button.dataset.video).id),
      visible: buttons.every(button => button.getBoundingClientRect().width > 0) };
  });
  assert.equal(demos.initiallyOpen, false);
  assert.ok(demos.expanded && demos.visible);
  assert.deepEqual(demos.ids, ['ai-proctor-davos', 'ai-proctor-analyser', 'lap-stratafix', 'lap-peg-transfer',
    'lap-precision-cutting', 'lap-extracorporeal-knot', 'lap-ligating-loop']);
  const title = await page(() => {
    const button = document.querySelector('#virtamed details [data-video-open]');
    button.click();
    return JSON.parse(button.dataset.video).title;
  });
  await waitFor(title => document.querySelector('[data-video-dialog]').open
    && document.querySelector('[data-video-title]').textContent === title, 'showcase video', title);
  await page(() => {
    document.querySelector('[data-video-dialog]').close();
    document.querySelector('#virtamed details summary').click();
  });
}
async function screenshot(name) {
  await page(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true)))));
  await waitFor(() => [...document.querySelectorAll('#catalog .reveal.is-in')]
    .every(element => Number(getComputedStyle(element).opacity) >= 0.99), 'visible catalog controls');
  const result = await browser.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
  await writeFile(join(output, name), Buffer.from(result.data, 'base64'));
}
try {
  await browser.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__selectedErrors=[];
    addEventListener('error',e=>window.__selectedErrors.push(e.message));
    addEventListener('unhandledrejection',e=>window.__selectedErrors.push(String(e.reason)));
    addEventListener('securitypolicyviolation',e=>window.__selectedErrors.push('CSP: '+e.blockedURI));` });
  await browser.send('Emulation.setEmulatedMedia', { features: [
    { name: 'prefers-reduced-motion', value: 'reduce' },
    { name: 'prefers-color-scheme', value: 'light' },
  ] });
  if (baseline) {
    await navigate(baseline);
    const before = await page(() => [...document.querySelectorAll('#catalog [data-card]')].map(card => card.dataset.id));
    assert.deepEqual(before.filter(id => id !== 'virtamed').sort(), projectIds);
  }
  for (const width of [320, 390, 768, 1440]) {
    await browser.send('Emulation.setDeviceMetricsOverride', { width, height: 1000, deviceScaleFactor: 1, mobile: false });
    await navigate(base);
    await resetLayout();
    await page(() => { for (const image of document.querySelectorAll('#catalog img')) image.loading = 'eager'; });
    await waitFor(() => [...document.querySelectorAll('#catalog img')].every(img => img.complete && img.naturalWidth), 'selected images');
    const list = await measure();
    assert.equal(list.view, 'list');
    checkCatalog(list);
    const cuevertis = list.rows.find(row => row.id === 'universal-ai-proctor');
    assert.equal(cuevertis.title, 'Cuevertis');
    assert.match(cuevertis.imagePath, /\/cuevertis\./);
    assert.equal(cuevertis.preview, false);
    assert.equal(cuevertis.watch, false);
    const researchTile = await page(() => {
      const tile = document.querySelector('#catalog [data-id="de-novo-drug-design"]');
      return {
        title: tile.querySelector('h3').textContent.trim(),
        imageFit: getComputedStyle(tile.querySelector('img')).objectFit,
        actions: [...tile.querySelectorAll('.act')].map(link => link.href),
      };
    });
    assert.equal(researchTile.title, 'GenEuclidean');
    assert.equal(researchTile.imageFit, 'contain');
    assert.deepEqual(researchTile.actions, ['https://daniil-777.github.io/geneuclidean/', 'https://github.com/daniil-777/geneuclidean']);
    await page(() => document.querySelector('#catalog [data-id="universal-ai-proctor"]').scrollIntoView({ block: 'center' }));
    await waitFor(() => parseFloat(getComputedStyle(document.querySelector('#catalog [data-id="universal-ai-proctor"]')).opacity) >= 0.99, 'visible list card');
    await screenshot(`selected-list-${width}.png`);
    await page(() => document.querySelector('[data-view-btn="grid"]').focus());
    await browser.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', text: '\r', windowsVirtualKeyCode: 13 });
    await browser.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await waitFor(() => document.querySelector('[data-grid]').dataset.view === 'grid', 'keyboard grid');
    await waitFor(() => [...document.querySelectorAll('#catalog img')].every(img => img.complete && img.naturalWidth), 'grid image sources');
    const grid = await measure();
    checkCatalog(grid);
    assert.equal(await page(() => document.querySelector('[data-view-btn="grid"]').getAttribute('aria-pressed')), 'true');
    await page(() => document.querySelector('#catalog [data-id="universal-ai-proctor"]').scrollIntoView({ block: 'center' }));
    await waitFor(() => parseFloat(getComputedStyle(document.querySelector('#catalog [data-id="universal-ai-proctor"]')).opacity) >= 0.99, 'visible grid card');
    await screenshot(`selected-grid-${width}.png`);
    await page(() => document.querySelector('#virtamed').scrollIntoView({ block: 'center' }));
    await screenshot(`virtamed-${width}.png`);
    await checkFiltersAndDemos(list.rows.length);
    if (width === 1440) {
      await page(() => document.querySelector('[data-theme-toggle]').click());
      checkCatalog(await measure());
      await page(() => document.querySelector('[data-theme-toggle]').click());
    }
    await navigate(base);
    assert.equal((await measure()).view, 'grid', 'saved preference');
    const links = await page(() => {
      const tile = document.querySelector('#catalog [data-id="universal-ai-proctor"]');
      return { project: tile.querySelector('h3 a').getAttribute('href'), actions: [...tile.querySelectorAll('.act')].map(a => a.getAttribute('href')) };
    });
    assert.equal(new URL(links.project, base).pathname, '/work/universal-ai-proctor/');
    assert.ok(links.actions.includes('https://cueveris.demtsev.com/'));
    assert.ok(links.actions.includes('https://github.com/daniil-777/universal-ai-proctor'));
    await page(() => document.querySelector('#catalog [data-id="universal-ai-proctor"] h3 a').click());
    await waitFor(() => location.pathname === '/work/universal-ai-proctor/' && window.__siteReady && document.querySelector('h1')?.textContent.includes('Cuevertis'), 'project navigation');
    const description = await page(() => document.querySelector('main').innerText);
    assert.match(description, /local Qwen vision-language models/);
    assert.match(description, /Google EmbeddingGemma models power semantic search/);
    assert.match(description, /BM25 keyword search/);
    assert.deepEqual(await page(() => window.__selectedErrors), []);
    checks.push({ width, list, grid, links, savedPreference: true, keyboardToggle: true, projectNavigation: true });
  }
  const translations = [];
  for (const locale of ['de', 'fr', 'it', 'es', 'zh', 'ru']) {
    await page(locale => document.querySelector(`[data-language-option="${locale}"]`).click(), locale);
    await waitFor(locale => document.documentElement.dataset.language === locale, 'language update', locale);
    const translated = await page(() => ({ title: document.querySelector('h1').textContent.trim(), text: document.querySelector('main').innerText,
      overflow: document.documentElement.scrollWidth > innerWidth, errors: window.__selectedErrors }));
    assert.equal(translated.title, 'Cuevertis');
    assert.ok(translated.text.includes('Google EmbeddingGemma') && translated.text.includes('Qwen'));
    assert.ok(!translated.text.includes('The report assistant uses local Qwen vision-language models'));
    assert.equal(translated.overflow, false);
    assert.deepEqual(translated.errors, []);
    translations.push(locale);
  }
  await writeFile(join(output, 'report.json'), JSON.stringify({ base, baseline: baseline ?? null, checks, passed: true,
    translations,
    scope: 'Responsive consolidated catalog, unique project entries, card backgrounds, layout, filters, video demos and navigation.' }, null, 2));
  console.log(JSON.stringify({ passed: true, widths: checks.map(check => check.width), output }));
} finally {
  await browser.close();
}
