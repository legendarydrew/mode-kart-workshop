# MODE Kart Workshop

A React, TypeScript, and Three.js configurator for the MODE Kart LDraw model.
Choose a palette for each kart component, rotate and zoom the 3D preview, then
download the current selections as a versioned JSON configuration.

## Run locally

```sh
npm install
npm run dev
```

The configurator loads `public/kart.ldr` from this project and downloads LDraw
part files plus `LDConfig.ldr` at runtime from the public
[gkjohnson/ldraw-parts-library](https://github.com/gkjohnson/ldraw-parts-library)
GitHub mirror. An internet connection is required to load the 3D model. If the
library is unreachable, the viewer shows an error with a retry option.

## Configuration export

Use **Save configuration** to download
`mode-kart-configuration.json`. The payload includes `schemaVersion`, the model
name, and the selected name and hex value for each recolourable group. This
versioned shape is intended for future API integration; the app currently makes
no API requests and does not persist selections.

## Checks

```sh
npm test
npm run lint
npm run build
```
