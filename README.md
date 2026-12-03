# 莊依文 · Design Island

A React + Three.js portfolio at https://zhuangyii11.github.io/ZHUANG-Yiwen/.

The graduation project 《烟火巷陌》 is the main journey. A walking character follows a shared path graph through six chapters: 初见安海、三味街巷、潮汐市集、邻里日常、民宿书院、细部工坊. Click a destination to walk there and open its chapter. Click the paths, use WASD / arrow keys, or the mobile direction pad to explore freely; press E near a station to read. Camera orbit, zoom, character location, return to the dock and day/night controls are available. Exploration progress is remembered locally. The chapter browser also provides direct reading, including when WebGL is unavailable.

Chapter interactions include three themed street routes and a morning / shared parking / night market study linked to the island lighting. Chapters use selected individual drawings from the original graduation design rather than requiring a PDF. The full graduation case remains available as an additional reading view.

Three other projects are supporting trails. Original-proportion video covers remain: entrance/courtyard for Anhai, corridor light for the sensory garden, and the full Flower Festival film for the waterside courtyard. Covers play silently in view, provide native controls, and respect reduced motion. The Anhai case contains only the three additional guesthouse, shop and academy films. There is no separate screening room or full PDF download.

The old-town case uses individual research, strategy, planning and spatial images extracted from the supplied boards. Selected Anhai document details are identified as material studies in the other project areas. Images and spatial-object renderings appear directly at original proportions. The original spatial model is visible inline, rotates automatically when in view, and supports orbit and zoom.

## Development

```sh
npm ci
npm run dev
npm run build
```

The existing GitHub Actions workflow builds and deploys main to GitHub Pages. Media is in public/media; source provenance is recorded in project captions. Original user files are preserved.
