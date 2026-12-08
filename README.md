# MODE Kart Workshop

*Customise your own MODE Kart in the browser!*

This is a side project for SilentMode's *MODE Kart* concept, where users can customise his kart model with their choice of colours.

The idea behind this project is threefold:

- to raise awareness of the MODE Kart project, which SilentMode hopes will turn into an actual game;
- to build an entire fleet of MODE Karts as actual models;
- to potentially raise money.

The project was initially built using Github Copilot to save time, and later refined by human. The interface was built using React and TypeScript, with Three.js providing the display of the kart model.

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
name, and the selected name and hex value for each recolourable group. A
**Default** selection uses a `null` hex value to indicate that the model's
original part colours should be retained. This versioned shape is intended for
future API integration; the app currently makes no API requests and does not
persist selections.

## Checks

```sh
npm test
npm run lint
npm run build
```

## Part colour availability

Run the analysis script to see which colours each supplier has for every part
type in each configured group:

```sh
npm run analyse:colours
```

The script maps LDraw steps to `PROPOSED_GROUPS` in order and prints JSON to
stdout. A colour is listed for a supplier only when that supplier has it for
every part type in the group. It requires Node.js 22.6 or newer for built-in
TypeScript type stripping.
