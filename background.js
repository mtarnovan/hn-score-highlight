// Chrome disconnects the old content scripts on extension reload. The
// manifest only covers future navigations, so reconnect existing HN pages.
chrome.runtime.onInstalled.addListener(async ({ reason }) => {
    if (reason !== 'install' && reason !== 'update') return;

    const [script] = chrome.runtime.getManifest().content_scripts;
    const tabs = await chrome.tabs.query({ url: script.matches, discarded: false });
    await Promise.all(tabs.map(async tab => {
        try {
            await chrome.scripting.executeScript({
                target: { tabId: tab.id },
                files: script.js,
            });
        } catch (error) {
            // A tab can close or leave HN between the query and injection.
            console.warn('Could not reconnect the HN score highlighter.', error.message);
        }
    }));
});
