# image-embedding-viz

Live: [poaboagye.github.io/image-embedding-viz](https://poaboagye.github.io/image-embedding-viz/)

This is the interactive viewer for my research, Latent Space Visualization of Designs, at the Scientific Computing and Imaging (SCI) Institute, University of Utah (2019–2020), advised by Dr. Ross Whitaker. A 3D CNN that I trained places supershape particles in a 2-D design space that predicts their simulated performance.

An interactive scatter plot of image embeddings, built with TypeScript and d3. Each dot is one image, placed by a 2-D projection of its embedding. Drag across the plot to select points and see their images, switch between projections, colour the points by an attribute (drag on the colour bar to keep a range of values), sort the selected images and export the selection as a text file. Hold Shift to pan and zoom.

The page has the look of [poaboagye.github.io](https://poaboagye.github.io/): a light and a dark theme (the toggle in the top bar, or `?theme=light` / `?theme=dark` in the URL), Newsreader for text and JetBrains Mono for labels.

## Build and run

You need Node.js with npm, and Python 3 for the local web server.

1. `git clone https://github.com/poaboagye/image-embedding-viz.git`
2. `cd image-embedding-viz`
3. `npm ci`
4. `npm run build` builds once: it copies `src/index.html` to `dist/` and bundles `src/main.ts` into `dist/bundle.js`. To rebuild on every change instead, run `npx gulp` (watch mode; stop it with Ctrl+C).
5. The example dataset ships in `data/image-embedding-data/`, so there is nothing to download. `examples.json` lists the datasets. Each dataset has a folder with one JSON file per projection, `imageLookup.json` and `tiledImg.png`. A dataset can also name a distance matrix, which adds "Distance To Selection" once an image is selected. A large matrix can be stored as row-aligned parts listed in `distanceMatrixFileParts`, as the example does to keep every file under GitHub's size limit.
6. Start a web server in the repository root: `python3 -m http.server 8000 --bind 127.0.0.1`
7. Open http://localhost:8000/dist/index.html

`npm run typecheck` checks the TypeScript without building.

## Files

- `src/index.html`: the page (the build copies it to `dist/`).
- `src/main.ts`: loads the data and connects the parts. `ScatterPlotWithImage.ts` draws the plot, `ColorScaleLegend.ts` the colour bar, `ImageDetails.ts` the selected images, `DatasetSelector.ts` and `lib/OptionSelect.ts` the option buttons, `theme.ts` reads the theme's colours.
- `styles/site-theme.css`: the site's colours, fonts, top bar, page head and footer.
- `styles/app.css`: the panels, buttons, plot, colour bar and image grid, including the colour ramp for each theme.
- `data/image-embedding-data/`: the example dataset, Supershape Particles.
- `index.html` and `.nojekyll`: let GitHub Pages serve the app from the repository root.

## Credits

The example dataset, Supershape Particles, comes from the research project Latent Space Visualization of Designs. The interactive scatter-plot app started from an open-source project released under the ISC licence, and its original commits are kept in this repository's history.
