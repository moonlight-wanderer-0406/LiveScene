# LiveScene

English · [简体中文](README.zh-CN.md)

LiveScene is a Codex skill for building interactive 3D scenes with Three.js. Its worked example, **Tidal Nursery**, is a floating timber cabin at dusk. Orbit down to the pontoons and watch the deck tilt as a wave passes. The water surface and the raft share a wave field, and the cabin's reflection follows the tide.

![Three frames from Tidal Nursery showing the floating cabin, its weathered facade and the sunset reflected on the sea](docs/tidal-nursery.jpg)

## Use the skill in Codex

```sh
git clone https://github.com/moonlight-wanderer-0406/LiveScene.git
cd LiveScene
```

Open the cloned folder in Codex and invoke `$live-scene`. Try this prompt.

> Use $live-scene to build the Tidal Nursery example. Show me where to open the offline HTML, then tell me how to inspect the lamp cage and painted siding up close.

To use the skill in another project, copy the entire `.agents/skills/live-scene/` folder into that project's `.agents/skills/` directory. To make it available across your projects, copy the same folder into `~/.agents/skills/`. Keep the scripts, references and assets alongside [SKILL.md](.agents/skills/live-scene/SKILL.md).

## Build the interactive cabin

From the repository root, run the following commands with Node.js 18 or later and npm. The first install needs access to the npm registry.

```sh
cd .agents/skills/live-scene
npm --prefix assets/tidal-nursery ci
npm --prefix assets/tidal-nursery run build
```

Open `assets/tidal-nursery/dist/index.html` from the skill directory in a WebGL 2 browser. The HTML includes its textures, model and runtime, so you can share that single file or open it offline.

Drag to orbit and scroll or pinch to zoom. Choose **外墙近景** (facade close-up) in the view menu to inspect the lamp and painted boards. Raise **波高** (wave height) to see the cabin roll, or open **海况** (sea conditions) and adjust **潮位** (tide) to watch the cabin and its reflection rise together.

## Export stills, video or Blender fittings

Run the commands in this section from the same skill directory.

| Output | Tools | Result |
| --- | --- | --- |
| Proof stills | Python, Playwright and Chromium | Three PNGs at 2, 7 and 12 seconds |
| MP4 | The capture tools above, plus FFmpeg and ffprobe on PATH | A 15-second preview at 960 × 540, 15 fps, or a final at 1920 × 1080, 30 fps |
| Editable hardware | Blender on PATH, tested with 5.2.2 | `fittings.blend` and `fittings.glb` with lamp cages, hinges, a gutter and a downpipe |

After building the HTML, capture the three stills.

```sh
python -m pip install playwright
python -m playwright install chromium
python scripts/capture.py proof --scene assets/tidal-nursery/dist/index.html --out review/proof
```

Use `preview` or `final` to render the same camera sequence to video. To add a soundtrack, append `--audio path/to/surf.wav`. To edit the Blender fittings, choose an output folder where the two generated files do not already exist.

```sh
python scripts/capture.py final --scene assets/tidal-nursery/dist/index.html --out review/final
blender --background --factory-startup --python-exit-code 1 --python scripts/build_fittings.py -- --out review/fittings
```

## Guide to the source

- To change the cabin or camera shots, start with [the cabin geometry](.agents/skills/live-scene/assets/tidal-nursery/house.js) and [the scene and camera code](.agents/skills/live-scene/assets/tidal-nursery/scene.js).
- To tune buoyancy or troubleshoot a sliding reflection, see [Water, buoyancy and reflected light](.agents/skills/live-scene/references/water-and-light.md).
- For capture presets, audio handling and Blender export details, see the [production guide](.agents/skills/live-scene/references/production.md).

## License

LiveScene is distributed under the [MIT License](LICENSE). Third-party dependencies retain their own licenses.
