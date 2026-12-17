const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { runInNewContext } = require('node:vm');

const manifest = require('../manifest.json');
const script = manifest.content_scripts[0].js.map(file =>
    readFileSync(require.resolve('../' + file), 'utf8')).join('\n');

function page(labels, native, palette) {
    const scores = labels.map(textContent => ({ textContent, style: {} }));
    let change;
    runInNewContext(script, {
        document: { querySelectorAll: selector => selector === '.score' ? scores : [] },
        CSS: { supports: () => native },
        chrome: { storage: {
            local: { get: (key, callback) => callback({ palette }) },
            onChanged: { addListener: listener => { change = listener; } },
        } },
    });
    return { styles: scores.map(score => score.style), change };
}

function render(labels, native = false, palette) {
    return page(labels, native, palette).styles;
}

test('a story keeps its color alone, among ties, or next to an outlier', () => {
    const [low, mid, high] = render(['8 points', '203 points', '3821 points']);
    assert.deepEqual(render(['3,821 points']), [high]);
    assert.deepEqual(render(['203 points', '203 points']), [mid, mid]);
    assert.deepEqual(render(['8 points', '203 points']), [low, mid]);
    assert.equal(high.backgroundColor, 'rgb(141, 12, 27)');
    assert.equal(new Set([low, mid, high].map(s => s.backgroundColor)).size, 3);
});

for (const [name, expected] of Object.entries({
    Classic: ['rgb(220, 230, 236)', 'rgb(181, 205, 219)', 'rgb(231, 123, 67)', 'rgb(190, 17, 30)'],
    Ocean:   ['rgb(215, 233, 227)', 'rgb(182, 217, 205)', 'rgb(57, 148, 188)', 'rgb(35, 77, 145)'],
    Ember:   ['rgb(239, 229, 210)', 'rgb(234, 213, 173)', 'rgb(214, 103, 80)', 'rgb(163, 41, 73)'],
})) {
    test(name + ' keeps common scores muted and emphasizes high scores', () => {
        const labels = [100, 250, 1000, 2000].map(n => n + ' points');
        assert.deepEqual(render(labels, false, name).map(style => style.backgroundColor), expected);
    });
}

test('handles singular labels, missing scores and the top of the scale', () => {
    assert.deepEqual(render([]), []);
    const [one, missing, cap, above] = render(['1 point', 'hidden', '4000 points', '9999 points'], true);
    assert.equal(one.color, `contrast-color(${one.backgroundColor})`);
    assert.deepEqual(missing, {});
    assert.deepEqual(cap, above);
});

test('open pages follow local changes and recover from an unknown palette', () => {
    const labels = ['75 points', '3821 points'];
    const { styles, change } = page(labels, true);
    const classic = render(labels, true, 'Classic');
    assert.deepEqual(styles, classic);
    change({ palette: { newValue: 'Ocean' } }, 'sync');
    assert.deepEqual(styles, classic);
    for (const name of ['Ocean', 'Ember']) {
        change({ palette: { newValue: name } }, 'local');
        assert.deepEqual(styles, render(labels, true, name));
        assert.notDeepEqual(styles, classic);
        assert.deepEqual(styles[1], render(['3821 points'], true, name)[0]);
    }
    change({ palette: { newValue: 'unknown' } }, 'local');
    assert.deepEqual(styles, classic);
});

for (const name of ['Classic', 'Ocean', 'Ember']) {
    test(name + ' fallback text stays above 4.5 to 1 contrast', () => checkContrast(name));
}

function checkContrast(name) {
    const styles = render(Array.from({ length: 4001 }, (_, i) => i + ' points'), false, name);
    for (const [points, style] of styles.entries()) {
        const [r, g, b] = style.backgroundColor.match(/\d+/g).map(value => {
            const c = Number(value) / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        const bg = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const fg = { black: 0, white: 1 }[style.color];
        const ratio = (Math.max(bg, fg) + 0.05) / (Math.min(bg, fg) + 0.05);
        assert.ok(ratio >= 4.5, 'Insufficient contrast at ' + points + ' points');
    }
}
