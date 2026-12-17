const choices = document.querySelector('fieldset');
const error = document.querySelector('#error');
let saved;

for (const name of scorePalette.names) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'palette';
    radio.value = name;

    const samples = document.createElement('span');
    samples.className = 'samples';
    samples.setAttribute('aria-hidden', 'true');
    for (const points of [10, 75, 200, 500, 1000, 3000]) {
        const badge = document.createElement('span');
        badge.textContent = points;
        scorePalette.paint(badge, points, name);
        samples.append(badge);
    }
    label.append(radio, name, samples);
    choices.append(label);
}

scorePalette.watch(name => {
    saved = choices.querySelector(`input[value="${name}"]`);
    saved.checked = true;
});

choices.addEventListener('change', async event => {
    error.hidden = true;
    try {
        await chrome.storage.local.set({ palette: event.target.value });
    } catch {
        if (saved) saved.checked = true;
        error.hidden = false;
    }
});
