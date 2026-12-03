# LiveScene

English · [简体中文](README.zh-CN.md)

LiveScene is an agent skill for building and refining explorable 3D scenes, from waterfront dioramas to towns and architectural landmarks. **Blender** authors the buildings, foliage, terrain and water. **Three.js** assembles the browser scene and handles interaction, lighting and playback. A scene can be packaged as a single offline HTML file.

## Windvale

Windvale is a riverside town with a shaded bakery lane, a green bay window and a hilltop castle. Both images are screenshots from the final interactive scene.

![Windvale's opening view with a shaded lane, sunlit riverside and hilltop castle](docs/windvale.png)

![Close views of the green bay window and stone entry on the left, and the hilltop castle and gatehouse on the right](docs/windvale-details.jpg)

## How scenes are built

1. **Block out the route and sightlines.** Set the opening shot and the closest view. Use foreground branches or walls to frame the street, the terrain to define paths through it, and overlapping ridges and rooflines to reveal distance as the camera moves.
2. **Build the finished assets in Blender.** Model deep openings, projecting windows, solid eaves, bridges, terrain and branched trees. Fit walls, steps and paths to the grade. Author river flow, ripples, waterfalls, foam and impact pools in Blender, then export the geometry and baked motion data the browser needs. Keep the editable `.blend` files.
3. **Assemble and light in Three.js.** Load the assets, set up orbit controls and optional tours, and manage instances, levels of detail and shadow coverage. Sample the exported water motion for boats and contact ripples. Compute reflections, underwater light absorption and highlights for the current view.
4. **Review geometry and motion in the delivered build.** Compare the opening shot, an oblique close-up under an eave, an approach to the landmark and a low waterline view as applicable. Check how structures meet the ground and how the light changes along the full tour. For offline delivery, test the actual HTML with networking disabled.

## Use the skill

```sh
git clone https://github.com/moonlight-wanderer-0406/LiveScene.git
cd LiveScene
```

Open the cloned folder in your coding agent and invoke `$live-scene` or `/live-scene`. Try either prompt:

> Use $live-scene to build the Tidal Nursery example. Show me where to open the offline HTML, then tell me how to inspect the lamp cage and painted siding up close.

> Use $live-scene to build an explorable riverside town. In Blender, model a stone bridge with deep arch barrels, hillside houses, layered tree canopies and a waterfall that feeds the river. In Three.js, light the street in late afternoon and create a slow tour from the shaded lane to the open riverbank. Deliver an offline HTML file and an editable Blender scene.

To use the skill in another project, copy the entire `.agents/skills/live-scene/` folder into that project's `.agents/skills/` directory. To make it available across projects, copy the same folder into `~/.agents/skills/`. Keep the scripts, references and assets alongside the entry point. [SKILL.md](.agents/skills/live-scene/SKILL.md)

## Build the included cabin example

**Tidal Nursery** demonstrates orbit controls, single-file bundling, a shared wave and buoyancy clock, and video capture. This example generates its ocean waves at runtime. For new scenes, follow the Blender water authoring and export workflow. [Water and lighting guide](.agents/skills/live-scene/references/water-and-light.md)

![Three frames from Tidal Nursery showing the floating cabin, its weathered facade and the sunset reflected on the sea](docs/tidal-nursery.jpg)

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
| Proof stills | Python, Playwright and Chromium | Offline PNGs at 2, 7 and 12 seconds of the included film sequence |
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

- Core workflow, tool responsibilities and the views to check. [SKILL.md](.agents/skills/live-scene/SKILL.md)
- Openings, roof and ground connections, weathered materials, tree structure and GLB export. [Blender architecture, terrain and foliage](.agents/skills/live-scene/references/blender-assets-and-foliage.md)
- Blender fluid authoring and playback data, shared water sampling, reflections and Three.js lighting. [Blender water and Three.js lighting](.agents/skills/live-scene/references/water-and-light.md)
- Build commands, Blender QA, matched-view comparisons, tour review and video capture. [Production guide](.agents/skills/live-scene/references/production.md)
- Included cabin and runtime source. [house.js](.agents/skills/live-scene/assets/tidal-nursery/house.js) · [scene.js](.agents/skills/live-scene/assets/tidal-nursery/scene.js)

## License

LiveScene is distributed under the [MIT License](LICENSE). Third-party dependencies retain their own licenses.
