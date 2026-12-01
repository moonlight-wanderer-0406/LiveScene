# Building and reviewing the example

Run the commands from the skill directory, the folder containing `SKILL.md`. The example includes the scene source, GLSL, textures, a hardware GLB and an npm lockfile. The first build needs npm packages. Once built, the HTML carries its own runtime and artwork.

## Interactive build

```sh
npm --prefix assets/tidal-nursery ci
npm --prefix assets/tidal-nursery run build
```

Open `assets/tidal-nursery/dist/index.html` in a WebGL 2 browser. Test orbit, zoom and camera reset. Use the close view to inspect the facade. In a narrow viewport, verify that the controls leave enough room to drag the scene. Turn networking off and reopen the file from disk. Missing materials here usually indicate that an asset still points to a development server.

Note for automated or sandboxed shells on Windows: launching a browser binary from an isolated terminal desktop session may open the window off-screen instead of on the interactive user desktop. Deliver the absolute `file:///` path to the built `dist/index.html` so the user can open it directly in their browser, and use headless Playwright for automated offline visual verification.

## Editable Blender assets, QA and GLB export

The [hardware generator](../scripts/build_fittings.py) builds the lamp cages, vent, gutter, downpipe and door fittings in a separate Blender process. It was exercised with Blender 5.2.2. The web example already contains the exported GLB. Rebuild the kit when you need to edit it.

```sh
blender --background --factory-startup --python-exit-code 1 --python scripts/build_fittings.py -- --out review/fittings
```

Choose a destination where `fittings.blend` and `fittings.glb` do not already exist. Reopen the saved blend and inspect the part you changed. To use a revised kit on the web, replace `assets/tidal-nursery/assets/fittings.glb` in your working copy and rebuild.

For larger custom scenes with full Blender architecture and 3D botanical kits (see [Blender hero modeling, weathered PBR and 3D foliage](blender-assets-and-foliage.md)):

1. **Pack and save native `.blend` files** (`bpy.ops.file.pack_all()`) alongside generator scripts so every architectural element remains editable.
2. **Run automated mesh QA before export** (when `blender-asset-qa` is installed):
   ```sh
   blender -b asset.blend --python-exit-code 1 -P <skills_dir>/blender-asset-qa/scripts/qa_check.py -- --profile render --eps 0.002
   blender -b asset.blend --python-exit-code 1 -P <skills_dir>/blender-asset-qa/scripts/review_shots.py -- --mode material --out review/sheet.png
   ```
   Fix all floating parts, coplanar z-fighting, zero-area UVs and inverted normals, then visually inspect the 2 × 2 contact sheet before exporting.
3. **Export WebP-embedded GLBs** (plain `gltf` preset so standard Three.js `GLTFLoader` parses offline with zero external WASM decoders):
   ```sh
   blender -b asset.blend --python-exit-code 1 -P <skills_dir>/blender-export-pipelines/scripts/export_asset.py -- --preset gltf --collection Export --out assets/hero.glb --set export_image_format=WEBP export_image_quality=85
   ```
4. **Keep bundle weight disciplined.** Reuse WebP textures already embedded inside exported GLBs for matching terrain walls or props instead of bundling duplicate raw PNG files into the single-file HTML. Confirm every exported `.blend`, `.glb` and `dist/index.html` exists with expected non-zero size and triangle counts.

## Multi-angle and macro visual QA (offline Playwright)

Before delivering an interactive scene, verify the built `dist/index.html` offline (`offline=True` in Playwright with Chromium WebGL enabled) and assert **zero console errors and zero page errors**. Capture and visually inspect at least six diagnostic frames:

| Shot | Purpose | What exposes defects fastest |
| --- | --- | --- |
| Establishing home view | Overall silhouette, sky/mood harmony, UI legibility | Clipped spires/finials at frame top, foreground foliage blocking the subject, low title contrast against sunset/night sky |
| Waterline / reflection view | Water waves, ripples, Beer-Lambert depth and mirror alignment | Camera accidentally parked inside a tree canopy, missing reflections, harsh shore seams |
| Facade / hardware close-up | Structural joinery, brackets, roof tiles, decals, wear and rust | Floating window hoods or pendants, coplanar decal flicker, flat uniform roughness |
| Aerial overview | 360° layout, terrain winding, surrounding foliage distribution | Back-face culled (invisible) terrain rings, washed-out water from high nadir Fresnel, sparse back half |
| Reverse / rear view | Back facade completeness and horizon continuity | Unfinished rear walls, hard green terrain rims cutting across the sky |
| Macro foliage / prop view | Close-up (2–4 m) on trees, blossoms, plaques and lanterns | Flat alpha-cutout sticker cards, intersecting inner "balloon" spheres, sharp pinwheel triangles, broken `depthWrite` |

Wait for `document.documentElement.dataset.ready === 'true'` before capturing. When testing interactive sliders (such as time-of-day), apply lighting changes immediately on `input` (in addition to animation damping) so both live dragging and deterministic capture reflect the target mood right away.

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
