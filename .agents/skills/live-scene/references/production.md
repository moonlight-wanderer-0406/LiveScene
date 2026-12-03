# Building, exporting and reviewing a live scene

In this repository, build each new scene in `scenes/<scene-name>/`. Keep the editable Blender source and optional generators in that scene directory, with a repeatable export to web assets and a separate browser build. Edit the owning source and regenerate downstream artifacts. After manual Blender edits, export the saved `.blend` directly so a generator run does not discard those edits.

## Build the included example

Run these example commands from the skill directory, the folder containing `SKILL.md`. The first build needs npm packages. Once built, the example HTML carries its own runtime and artwork.

```sh
npm --prefix assets/tidal-nursery ci
npm --prefix assets/tidal-nursery run build
```

Open `assets/tidal-nursery/dist/index.html` in a WebGL 2 browser. Test orbit, zoom and camera reset. Use the close view to inspect the facade. In a narrow viewport, verify that the controls leave enough room to drag the scene. Turn networking off and reopen the file from disk. Missing materials here usually indicate that an asset still points to a development server.

For an offline delivery, link the built HTML by absolute path and use a WebGL 2 browser for automated verification. An isolated desktop session on Windows may launch a browser off-screen. Verify any claim about opening an interactive window separately.

## Editable Blender assets, QA and GLB export

The [hardware generator](../scripts/build_fittings.py) builds the lamp cages, vent, gutter, downpipe and door fittings in a separate Blender process. It was exercised with Blender 5.2.2. The web example already contains the exported GLB. Rebuild the kit when you need to edit it.

```sh
blender --background --factory-startup --python-exit-code 1 --python scripts/build_fittings.py -- --out review/fittings
```

Choose a destination where `fittings.blend` and `fittings.glb` do not already exist. Reopen the saved blend and inspect the part you changed. To use a revised kit on the web, replace `assets/tidal-nursery/assets/fittings.glb` in your working copy and rebuild.

For Blender-authored scenes, follow the [modeling](blender-assets-and-foliage.md) and [water](water-and-light.md) handoffs in this order:

1. **Pack and reopen the native source.** Use `bpy.ops.file.pack_all()` for packable resources. Deliver separately any simulation cache that the `.blend` cannot pack and that is required to revisit the authored fluid. Reopen the saved scene and inspect the assets, attachment empties and water playback data before export.
2. **Inspect mesh QA results and coverage.** If `blender-asset-qa` is installed, use a profile that fits the asset. For example:
   ```sh
   blender -b asset.blend --python-exit-code 1 -P <skills_dir>/blender-asset-qa/scripts/qa_check.py -- --profile render --eps 0.002
   blender -b asset.blend --python-exit-code 1 -P <skills_dir>/blender-asset-qa/scripts/review_shots.py -- --mode material --out review/sheet.png
   ```
   Fix problems that affect the scene. Make a targeted pass on hero objects if scene-wide automated checks skip them. Check physical contact, finish quality and backside completeness from multiple angles.
3. **Export and inspect the saved result.** Export GLB meshes and any required baked motion fields. For example, when the exporter and browser support the chosen settings:
   ```sh
   blender -b asset.blend --python-exit-code 1 -P <skills_dir>/blender-export-pipelines/scripts/export_asset.py -- --preset gltf --collection Export --out assets/hero.glb --set export_image_format=WEBP export_image_quality=85
   ```
4. **Build and load through the real entry point.** Verify scale, anchors, materials and first/last animation frames after loading the export. Bundle textures, shaders, geometry, fluid playback data and any decoders into a self-contained HTML when delivering offline. Reuse embedded textures and check that the packaged files are current and non-empty.

## Multi-angle and macro visual QA

Test the built artifact with the expected delivery conditions. For offline HTML, open the local file with networking disabled and check console errors, page errors and HTTP requests. Use a WebGL 2 browser such as Chromium driven by Playwright, and wait for the asset-ready signal before capturing. Compare revision stills at the same viewport, field of view, pose, exposure and scene time. Select views that expose the requested details:

| Shot | Purpose | What exposes defects fastest |
| --- | --- | --- |
| Establishing home view | Foreground frame, near/middle/far silhouette, direction of the sun | Clipped spires, blocked street, flat lighting, distant hills as clear and contrasty as the near walls |
| Oblique facade and low eave | Depth at window reveals, projecting bays, arch barrels, rafters and structural brackets | Painted-on recesses, no side returns, floating hoods, coplanar decals, grain masking fine trim |
| Landmark approach and rear/aerial | Staggered masses, gate access, foundation contact and shadow coverage at close range | Exposed floating slab, paths ending below the gate, hidden rear walls, trees through masonry, close landmark outside the shadow bounds |
| Low bank, overhead water and waterfall foot | Reflected motion, authored flow, shore contact, depth and the plume's transition into the pool | Detached foam, sliding boats or reflections, a visibly repeated loop, flat white falls or a harsh bank seam |
| Close foliage and ground | Leaf volume, branch connection, contact shadows and dappled paving | Identical crown spheres, visible cards, missing cutout depth, paving above the ground |
| Guided tour with intermediate stills | Parallax, evolving sightlines and held moments in the light | Plants crossing the camera, tightly synchronized ambient motion, abrupt cuts or turns, a final angle that hides the destination |

For the included example, the ready signal is `document.documentElement.dataset.ready === 'true'`. Check the controls in the final build, including orbit, zoom, pan, reset, presets, narrow touch layout and enter/exit fullscreen where implemented. If there are lighting sliders, verify the scene updates during `input`. Time the home shot and any expensive near or water view after startup. Record hardware, viewport, device pixel ratio and test duration with any FPS claim. Include a still from the actual browser build when delivering a comparison.

For a guided tour, key the look target independently of the camera position. Follow a plausible route and slow at transitions between enclosed and open spaces. After dressing, review the full route at playback speed and inspect the closest approach to walls, branches and railings between keys. Return active camera control cleanly when the tour finishes or the user stops it.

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
