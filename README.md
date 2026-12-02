# 莊依文 · Design Island

A React + Three.js portfolio, deployed at https://zhuangyii11.github.io/ZHUANG-Yiwen/.

## Experience

- Procedural 3D island with four project destinations and a screening room, pointer orbit, zoom, reset, and day/night lighting.
- Accessible project directory, category filters, keyboard-operable destinations and focus-managed dialogs.
- Anhai case study adapted from the supplied 125-page *烟火巷陌* (2024) document: three narrative routes, tidal sharing, four functional zones, materials and public furnishings.
- Original portfolio garden image and on-demand GLB model viewer.
- Responsive layouts, reduced-motion support, offscreen rendering pause and WebGL fallback.

## Run

```sh
npm ci
npm run dev
npm run build
```

GitHub Actions builds and publishes `main` using the existing Pages workflow. Vite sets the repository base path in GitHub Actions.

## Media

`src/media.js` accepts image, MP4 video and PDF entries grouped by project ID. Store optimized files in `public/media/`; paths in the manifest are relative to `public/`. Videos render with native controls, inline playback and deferred loading. Add posters for a faster experience.

Six source films are integrated as H.264/AAC 720p MP4s with fast-start metadata, retained audio and original running times. The five short films belong to Anhai; the full landscape animation is displayed with its supplied title, 四时悸动 花朝如约. All videos use native controls, inline playback and on-demand loading.

The full 125-page Anhai document is available as a 16 MB browser edition. Selected original pages are also available independently for route, zoning, material and facility details. Three old-town boards have high-resolution views, and two additional structure renders form the spatial-object studies. Files in `public/media/` are derivatives; the user's original desktop files remain unchanged.

Project IDs: `anhai`, `deep-street`, `park`, `reading-room`; additional dialogs: `screening`, `objects`, `model`, `image`.
