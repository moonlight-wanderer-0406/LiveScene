# Building and reviewing the example

Run the commands from the skill directory, the folder containing `SKILL.md`. The example includes the scene source, GLSL, textures, a hardware GLB and an npm lockfile. The first build needs npm packages. Once built, the HTML carries its own runtime and artwork.

## Interactive build

```sh
npm --prefix assets/tidal-nursery ci
npm --prefix assets/tidal-nursery run build
```

Open `assets/tidal-nursery/dist/index.html` in a WebGL 2 browser. Test orbit, zoom and camera reset. Use the close view to inspect the facade. In a narrow viewport, verify that the controls leave enough room to drag the scene. Turn networking off and reopen the file from disk. Missing materials here usually indicate that an asset still points to a development server.

## Editable Blender fittings

The [hardware generator](../scripts/build_fittings.py) builds the lamp cages, vent, gutter, downpipe and door fittings in a separate Blender process. It was exercised with Blender 5.2.2. The web example already contains the exported GLB. Rebuild the kit when you need to edit it.

```sh
blender --background --factory-startup --python-exit-code 1 --python scripts/build_fittings.py -- --out review/fittings
```

Choose a destination where `fittings.blend` and `fittings.glb` do not already exist. Reopen the saved blend and inspect the part you changed. To use a revised kit on the web, replace `assets/tidal-nursery/assets/fittings.glb` in your working copy and rebuild. The blend produced here contains the fittings. For a full native scene, also bring in the cabin and raft, retain their parent hierarchy, set the water and environment, pack the images, and render a camera frame after reopening.

## Proof, preview and final

The [capture script](../scripts/capture.py) needs Python 3 and Playwright with Chromium. The video modes also need `ffmpeg` and `ffprobe` on PATH, with H.264 encoding and AAC for a requested soundtrack.

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/capture.py proof --scene assets/tidal-nursery/dist/index.html --out review/proof
python scripts/capture.py preview --scene assets/tidal-nursery/dist/index.html --out review/preview
python scripts/capture.py final --scene assets/tidal-nursery/dist/index.html --out review/final
```

For an existing Chrome installation, use `--browser-channel chrome` instead of downloading Playwright's Chromium. The script opens the HTML offline. Proof mode saves three PNGs at 2, 7 and 12 seconds and seeks back to the first time to check repeatability. Review the waterline in the first image, hardware and paint in the second, and the sun path in the third.

Preview renders the full 15 seconds at 960 x 540 and 15 fps. Final renders 1920 x 1080 at 30 fps, totaling 450 frames. Video capture is silent by default. To include a prepared soundtrack starting at film time zero, add `--audio path/to/surf.wav` to a video command. Short audio is padded to the film duration. Each successful video run probes the streams and decodes the whole file before placing it in the output directory.

## Adapting the capture path

The example enters film mode through `?film`. After assets load, it sets `data-ready="true"` on the document element. Dispatching `hf-seek` with `detail.time` in seconds draws that pose synchronously into `#sea`. These are conventions of this example. Adapt the page and capture script together when using another scene.

Compute camera pose, waves and foliage from absolute time. Disable the interactive animation loop during capture and seed any procedural scene layout. Draw frame `i` at `i / fps`. If you change the film duration or shot boundaries, update the camera timing, capture duration and proof times together. HyperFrames can place the rendered orbit and a separate audio clip on a timeline when an edit calls for titles, transitions or a mix.
