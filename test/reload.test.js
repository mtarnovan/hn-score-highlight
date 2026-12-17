const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext, createContext } = require('node:vm');
const manifest = require('../manifest.json');
const source = file => readFileSync(require.resolve('../' + file), 'utf8');

test('install and update reconnect existing HN tabs without navigating them', async () => {
    let installed;
    const calls = [];
    const hosts = ['https://news.ycombinator.com/*'];
    assert.deepEqual(manifest.host_permissions, hosts);
    runInNewContext(source(manifest.background.service_worker), { chrome: {
        runtime: {
            getManifest: () => manifest,
            onInstalled: { addListener: callback => { installed = callback; } },
        },
        tabs: { query: async ({ url, discarded }) => {
            assert.deepEqual(url, hosts);
            assert.equal(discarded, false);
            return [{ id: 1 }, { id: 2 }];
        } },
        scripting: { executeScript: async ({ target, files }) => {
            assert.deepEqual(files, manifest.content_scripts[0].js);
            calls.push(target.tabId);
        } },
    } });
    await installed({ reason: 'chrome_update' });
    assert.deepEqual(calls, []);
    for (const reason of ['install', 'update']) {
        await installed({ reason });
        assert.deepEqual(calls, [1, 2]);
        calls.length = 0;
    }
});

test('overlapping page load and reconnect register one working listener', () => {
    const listeners = [];
    const badge = { textContent: '3826 points', style: {} };
    const tab = createContext({
        document: { querySelectorAll: () => [badge] },
        CSS: { supports: () => true },
        chrome: { storage: {
            local: { get: (_, callback) => callback({ palette: 'Classic' }) },
            onChanged: { addListener: listener => listeners.push(listener) },
        } },
    });
    function inject() {
        for (const file of manifest.content_scripts[0].js) runInNewContext(source(file), tab);
    }
    inject();
    inject();
    assert.equal(listeners.length, 1);
    const classic = badge.style.backgroundColor;
    listeners[0]({ palette: { newValue: 'Ocean' } }, 'local');
    assert.notEqual(badge.style.backgroundColor, classic);
});
