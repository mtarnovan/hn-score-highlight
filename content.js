scorePalette.watch(name => {
    for (const score of document.querySelectorAll('.score')) {
        const match = score.textContent.trim().match(/^(\d+(?:,\d{3})*)\s+points?\b/i);
        if (!match) continue;
        const points = Number(match[1].replaceAll(',', ''));
        scorePalette.paint(score, points, name);
    }
});
