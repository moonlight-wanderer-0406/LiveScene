# LiveScene

English · [简体中文](README.zh-CN.md)

LiveScene is an agent skill for building interactive, realistic 3D scenes with **Three.js** and **Blender 5.2+**. It covers both floating maritime dioramas (like the included **Tidal Nursery** example, where hull, swells, reflections and dusk light move together) and grounded architectural landscapes with weathered PBR materials, hand-painted decals, true 3D botanical foliage, rippled optical water and single-file offline HTML delivery.

![Three frames from Tidal Nursery showing the floating cabin, its weathered facade and the sunset reflected on the sea](docs/tidal-nursery.jpg)

## What the skill guides

- **Blender 5.x hero modeling & QA.** Moves silhouette-critical architecture, curved roofs, rafters, brackets, stone masonry, copper downpipes, lanterns and signage out of crude primitives into headless `bpy` / `bmesh` generators saved as editable `.blend` files, mesh-checked before export, and bundled as WebP-embedded `.glb` assets.
- **Weathered PBR surfaces & hand-painted artwork.** Enforces physical exposure cues—rain-drip grime, hairline plaster cracks, chipped lacquer revealing raw wood grain, fastener rust streaks, verdigris copper patina, binary metallic transitions, and proud-mounted calligraphic plaques and crests.
- **True 3D foliage (no flat stickers or inner balloons).** Replaces giant alpha-cutout billboards and opaque foliage spheres with multi-generation spline branches carrying individually angled 3D cupped blossoms or leaf sprigs, notched single-element silhouette masks, hybrid petal/canopy normals, GPU wind sway, backlit sunset SSS, and proper glTF `depthWrite = true` handling.
- **Realistic waves, ripples & dusk atmosphere.** Pairs multi-directional trochoidal waves, Beer-Lambert depth absorption, shallow caustics, shoreline lapping, single-pass analytical concentric impact ripples and live planar reflections with unified golden-sunset lighting, misty horizon mountains and dynamic PMREM environment refreshes.
- **Offline multi-angle + macro QA gate.** Verifies every built offline HTML with zero console errors across establishing, waterline, facade, aerial, reverse and macro close-up frames.

## Use the skill

```sh
git clone https://github.com/moonlight-wanderer-0406/LiveScene.git
cd LiveScene
```

Open the cloned folder in your coding agent and invoke `$live-scene` or `/live-scene`. Try either prompt:

> Use $live-scene to build the Tidal Nursery example. Show me where to open the offline HTML, then tell me how to inspect the lamp cage and painted siding up close.

> Use $live-scene to build a traditional Japanese Tenshukaku castle keep encircled by cherry blossom trees and a rippled moat at dusk, using Blender 5.2+ for hero architecture, weathered PBR textures and 3D sakura petals.

To use the skill in another project, copy the entire `.agents/skills/live-scene/` folder into that project's `.agents/skills/` directory. To make it available across projects, copy the same folder into `~/.agents/skills/`. Keep the scripts, references and assets alongside [SKILL.md](.agents/skills/live-scene/SKILL.md). Installing the optional `blender-*` skill suite (`blender-core`, `blender-hardsurface-modeling`, `blender-pbr-materials`, `blender-texturing`, `blender-asset-qa`, `blender-export-pipelines`) lets the workflow automatically run Blender QA checks and preset GLB exports.

## Build the included cabin example

From the repository root, run the following commands with Node.js 18 or later and npm. The first install needs access to the npm registry.

```sh
cd .agents/skills/live-scene
npm --prefix assets/tidal-nursery ci
npm --prefix assets/tidal-nursery run build
```

Open `assets/tidal-nursery/dist/index.html` from the skill directory in a WebGL 2 browser. The HTML embeds its textures, GLB models and runtime, so you can share that single file or open it offline.

Drag to orbit and scroll or pinch to zoom. Choose the facade close-up preset in the view menu to inspect the lamp cage and painted boards. Raise wave height to watch the cabin roll, or open the sea conditions panel and adjust tide to see the cabin and its reflection rise together.

## Export stills, video or Blender fittings

Run the commands in this section from `.agents/skills/live-scene`.

| Output | Tools | Result |
| --- | --- | --- |
| Proof stills | Python, Playwright and Chromium | Offline PNG verification stills (2, 7 and 12 s in film mode, or 6-angle QA suite) |
| MP4 | The capture tools above, plus FFmpeg and ffprobe on PATH | A 15-second preview at 960 × 540, 15 fps, or a final at 1920 × 1080, 30 fps |
| Editable hardware | Blender on PATH, tested with 5.2.2 LTS | `fittings.blend` and `fittings.glb` with lamp cages, hinges, a gutter and a downpipe |

After building the HTML, capture proof stills:

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/capture.py proof --scene assets/tidal-nursery/dist/index.html --out review/proof
```

Use `preview` or `final` to render the same camera sequence to video. To add a soundtrack, append `--audio path/to/surf.wav`. To edit the Blender fittings, choose an output folder where the two generated files do not already exist:

```sh
python scripts/capture.py final --scene assets/tidal-nursery/dist/index.html --out review/final
blender --background --factory-startup --python-exit-code 1 --python scripts/build_fittings.py -- --out review/fittings
```

## Guide to the skill and references

- Core workflow and review gate: [SKILL.md](.agents/skills/live-scene/SKILL.md)
- Blender 5.x hero modeling, weathered PBR/decals, 3D foliage & glTF performance: [Blender hero modeling, weathered PBR and 3D foliage](.agents/skills/live-scene/references/blender-assets-and-foliage.md)
- Buoyancy, optical depth, waves, analytical ripples and dusk lighting: [Water, buoyancy and reflected light](.agents/skills/live-scene/references/water-and-light.md)
- Build commands, Blender QA, multi-angle/macro proof protocol and video capture: [Building and reviewing the example](.agents/skills/live-scene/references/production.md)
- Included worked example source: [house.js](.agents/skills/live-scene/assets/tidal-nursery/house.js) and [scene.js](.agents/skills/live-scene/assets/tidal-nursery/scene.js)

## License

LiveScene is distributed under the [MIT License](LICENSE). Third-party dependencies retain their own licenses.
