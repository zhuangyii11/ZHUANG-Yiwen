# 莊依文 · Design Island

A React + Three.js portfolio, deployed at https://zhuangyii11.github.io/ZHUANG-Yiwen/.

## Experience

- Procedural 3D island with four project destinations, pointer orbit, zoom, reset, and day/night lighting.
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

The six attached MP4 files could not be materialized in the editing environment and are not included or represented as playable content. The original PDF's text was readable; its images and original binary were unavailable. Illustrations in the Anhai study explicitly identify themselves as explanatory diagrams, not original plan drawings. The original GLB remains in `public/ting.glb`.

Project IDs: `anhai`, `deep-street`, `park`, `reading-room`. Keep a video's association with a project verified before adding it.
