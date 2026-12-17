# Hacker News Score highlight

The same score gets the same color on every Hacker News page. The gradient
changes fastest in the first few hundred points and reaches its darkest shade
at 4,000 points. Higher scores keep that color. Text switches between black
and white using CSS `contrast-color()` with a fallback for older browsers.

## Choose a gradient

Click **Hacker News Score Highlighter** in Chrome’s Extensions menu. Pick
**Classic** (the default), **Ocean** (mint to navy), or **Ember**
(gold to plum). The selection updates open HN tabs and is saved locally
in this Chrome profile.

Classic keeps low scores a pale blue-grey. Muted blue fades into peach
around 300 points, then deepens to orange at 1,000 and red above that.
Ocean and Ember use stronger colors earlier in the scale.

## Installation

Extract [the latest release](https://github.com/mtarnovan/hn-score-highlight/releases/download/latest/release.zip)
to a permanent folder. Open `chrome://extensions`, enable Developer mode,
click **Load unpacked** and select the folder containing `manifest.json`.

To update, replace the files in the same folder, click **Reload** on the
extension card and refresh any open Hacker News tabs.

## Tests

Run `node --test` with Node.js 20 or newer. No packages are required.
