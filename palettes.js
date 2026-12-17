const scorePalette = (() => {
    // Fixed point counts keep list and discussion badges identical. Wider
    // intervals at the top leave more of the gradient for everyday scores.
    const vividStops = [0, 50, 125, 250, 500, 1000, 2000, 4000];
    const palettes = {
        Classic: {
            stops: [0, 100, 250, 350, 600, 1000, 2000, 4000],
            colors: ['edf0ef', 'dce6ec', 'b5cddb', 'f1dbc5', 'edb783', 'e77b43', 'be111e', '880c1b'],
        },
        Ocean: {
            stops: vividStops,
            colors: ['defbee', '92ebd3', '42d2c8', '15aec7', '1986be', '265aaf', '263b89', '141f53'],
        },
        Ember: {
            stops: vividStops,
            colors: ['fff4c9', 'ffdc79', 'ffb436', 'ff8729', 'e94c23', 'bd203f', '851745', '4c1133'],
        },
    };
    const names = Object.keys(palettes);
    for (const palette of Object.values(palettes)) {
        palette.colors = palette.colors.map(hex => hex.match(/../g).map(pair => parseInt(pair, 16)));
    }

    function scoreColor(points, { stops, colors: ramp }) {
        for (let i = 1; i < stops.length; i++) {
            const hi = stops[i];
            if (points > hi) continue;
            const lo = stops[i - 1];
            const t = (points - lo) / (hi - lo);
            return ramp[i - 1].map((value, j) => Math.round(value + t * (ramp[i][j] - value)));
        }
        return ramp.at(-1);
    }

    // For browsers without contrast-color(), pick the higher contrast ratio.
    function fallbackText(rgb) {
        const [r, g, b] = rgb.map(value => {
            const c = value / 255;
            return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        return (luminance + 0.05) / 0.05 > 1.05 / (luminance + 0.05) ? 'black' : 'white';
    }

    const nativeContrast = CSS.supports('color', 'contrast-color(red)');
    function paint(score, points, name) {
        const rgb = scoreColor(points, palettes[name]);
        const background = `rgb(${rgb.join(', ')})`;
        score.style.backgroundColor = background;
        score.style.color = nativeContrast ? `contrast-color(${background})` : fallbackText(rgb);
        score.style.padding = '2px 4px';
        score.style.borderRadius = '3px';
    }

    function watch(update) {
        const select = name => update(names.includes(name) ? name : 'Classic');
        chrome.storage.local.get('palette', data => select(data.palette));
        chrome.storage.onChanged.addListener((changes, area) => {
            if (area === 'local' && changes.palette) select(changes.palette.newValue);
        });
    }

    return { names, paint, watch };
})();
