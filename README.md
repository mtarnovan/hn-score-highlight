# Hacker News Score highlight

The same score gets the same color on every Hacker News page. The gradient
changes fastest in the first few hundred points and reaches its darkest shade
at 4,000 points. Higher scores keep that color. Text switches between black
and white using CSS `contrast-color()` with a fallback for older browsers.

[![Hacker News front page with Classic score badges ranging from pale blue-grey at 37 points to orange at 1,012 points](docs/classic.png)](docs/classic-full.png)

## Choose a gradient

Click **Hacker News Score Highlighter** in Chrome’s Extensions menu. Pick
**Classic** (the default), **Ocean** (mint to navy), or **Ember**
(gold to plum). The selection updates open HN tabs and is saved locally
in this Chrome profile.

All three gradients keep everyday scores muted and use stronger colors
above 1,000 points. Classic moves from blue-grey through peach to red,
Ocean from pale mint through teal to navy, and Ember from sand through
gold to plum.

## Installation

Extract [the latest release](https://github.com/mtarnovan/hn-score-highlight/releases/download/latest/release.zip)
to a permanent folder. Open `chrome://extensions`, enable Developer mode,
click **Load unpacked** and select the folder containing `manifest.json`.

To update, replace the files in the same folder and click **Reload** on the
extension card. The extension uses Chrome’s scripting permission to reconnect
the highlighter to open Hacker News tabs without refreshing the pages.
Its host permission covers only `https://news.ycombinator.com/*`.

## Tests

Run `node --test` with Node.js 20 or newer. No packages are required.

GitHub Actions runs the suite on pull requests and pushes to `main`.
Only a passing push to `main` publishes the latest extension ZIP.
