# Skycast Weather

A fast, installable weather app (PWA): live location, hourly and 7-day forecast, air quality, °C/°F, offline app shell.

Data: [Open-Meteo](https://open-meteo.com) (forecast, geocoding, air quality) and [BigDataCloud](https://www.bigdatacloud.com) (reverse geocoding). Open-Meteo's free API is for non-commercial use.

## Run locally

```
node serve.js
```

Then open http://localhost:8123 (or double-click `Skycast.bat` on Windows to open it as an app window).
Live location needs HTTPS or `localhost`.

## Install as an app

Open the hosted URL in Edge/Chrome and choose **Install**, or on a phone use **Add to Home Screen**.

## Files

| File | Purpose |
|---|---|
| `index.html` | The whole app (HTML, CSS, JS) |
| `manifest.webmanifest`, `sw.js`, `icons/` | PWA install and offline support |
| `serve.js`, `Skycast.bat` | Local server and Windows launcher |
| `tools/make-icons.js` | Regenerates the icons (`node tools/make-icons.js`) |

After changing app files, bump `VERSION` in `sw.js` so installed copies update.
