# Security

Tickr does not store a Yahoo password. Quotes are read from Yahoo Finance’s public chart API with no key.

## Reporting

Open a GitHub issue for a vulnerability in this repository. Describe the behavior and the impact. Do not paste secrets.

## What the app stores

UserDefaults domain `com.krsimmons.tickr` (macOS only) and Electron `prefs.json` hold the watchlist plus rotate, stack, scroll, pastel, and related display settings. Those are settings. `prefs.json` lives in `~/Library/Application Support/Tickr/` on macOS and `%APPDATA%\Tickr\` on Windows.

Logos downloaded for symbols you add are cached in `logos/` in that folder (`~/Library/Application Support/Tickr/logos/` on macOS and `%APPDATA%\Tickr\logos\` on Windows).

## Out of scope

The app is not sandboxed. It needs the network for Yahoo quotes and logo downloads.
