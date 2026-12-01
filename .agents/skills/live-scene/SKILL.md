---
name: live-scene
description: Build or refine an orbitable, realistic Three.js 3D diorama—from floating maritime cabins whose hull, water, reflections and lighting move together to detailed architectural landmarks encircled by 3D foliage and rippled moats. Use for reference-led scene blocking, Blender 5.x hero modeling and weathered PBR/decal work, 3D botanical trees, offline interactive HTML, or deterministic video capture from the same scene.
---

# LiveScene

Start with the smallest scene that proves the silhouette, sightlines and camera orbit, then elevate hero geometry, weathered surfaces, foliage and water optics to match the nearest camera angle. When refining an existing scene, return to the exact camera angle—including macro close-ups—that exposed the defect and judge every change from there.

## Pick an entry point

| The user wants | Start here | What to inspect |
| --- | --- | --- |
| A new scene from a prompt or reference | Block out silhouette, horizon, orbit target and waterline | The first view, aerial overview and reverse side |
| High-detail architecture, wear, decals or 3D trees | [Blender hero modeling, weathered PBR and 3D foliage](references/blender-assets-and-foliage.md) | Eave undersides, fasteners, decals at grazing angles and macro foliage close-ups |
| Realistic waves, ripples, reflections or dusk mood | [Water, buoyancy and reflected light](references/water-and-light.md) | Waterline, contact ripples, aerial water depth and sunset glitter path |
| A working example to modify | [Tidal Nursery source](assets/tidal-nursery/) and [build instructions](references/production.md) | Orbit, zoom, view presets and reset offline |
| Proof stills or a film from the live scene | Open [production guide](references/production.md) and read **Multi-angle and macro visual QA** / **Proof, preview and final** | Six diagnostic stills offline (0 console errors), then full playback pass |

## Block the scene around the shot

From references or the brief, choose a wide establishing frame for proportions and a close detail frame for construction. Note horizon height, apparent subject scale, water expanse, and the direction of the strongest light. Keep foreground framing open along the primary sightline and water reflection corridor so trees or props frame the landmark instead of swallowing it.

Set the orbit target near the subject's visual center, establish sensible zoom limits and a reliable home view, and verify every camera preset clears nearby foliage and roofs. For floating structures, parent pontoons, deck, posts and cabin to one floating root. Give wind-driven trees, banners and foliage local or GPU-instanced sway. Orbit behind, above and at waterline height before final dressing to catch inverted terrain winding, hollow soffits, or clipped spires.

## Model hero assets in Blender for the nearest intended view

Do not leave hero architecture or close-up trees as crude Three.js boxes, cones, or flat alpha cards. When Blender 5.2+ is available (and especially when `blender-*` skills such as `blender-core`, `blender-hardsurface-modeling`, `blender-pbr-materials`, `blender-texturing`, `blender-asset-qa` and `blender-export-pipelines` are installed), author hero buildings, bridges, lanterns, hardware and botanical trees via headless `bpy` / `bmesh` scripts, pack textures into editable `.blend` files, pass mesh QA, and export WebP-embedded `.glb` bundles for offline Three.js.

- **Architecture.** Use real 3D geometry for anything that changes a silhouette or casts a readable shadow: curved roofs with 3D tile ribs and eave medallions, exposed underside rafters and bracket complexes, recessed sills and lattice windows, beveled stone corner quoins, downpipe elbows, strap fasteners, hinges, banners and hanging lanterns. Match Blender (`Z-up`, front `-Y`) to Three.js (`Y-up`, front `+Z`). Batch static web meshes one object per material and keep moving parts separate.
- **Surface storytelling (wear, rust, grime, dust and hand-painted decals).** Let physical exposure explain every surface. Author 1024 px seamless PBR sets (`BaseColor` sRGB; OpenGL `Y+` `Normal` and `ORM` linear, with glTF **R = AO, G = Roughness, B = Metallic**). Vary roughness strongly across each surface so light separates glossy lacquer, smoked tile crests and rubbed metal from matte dust, lime plaster and moss. Drop metallic to `0.0` wherever orange rust or green verdigris covers iron or copper. Put rain-drip grime under eaves, hairline cracks and chipped plaster on stucco, rust streaks below fasteners, dust on sheltered ledges, and break hand-painted lettering across plank seams. Mount plaques and crests 8–20 mm proud with dedicated `0..1` UVs and inspect them at grazing angles.
- **True 3D botanical foliage.** Never rely on giant flat crossed sticker cards or opaque low-poly inner spheres ("balloons") under cutout cards—both break down on close zoom. Build gnarled multi-generation spline branch skeletons populated with **real 3D individually angled, cupped blossoms or leaf clusters** mapped to crisp single-element silhouette masks (`256 × 256`), tinted with per-vertex depth gradients, shaded with hybrid local-petal + outward-canopy custom normals, and lit with subtle GPU wind sway plus backlit sunset subsurface transmission (SSS). GPU-instance 2–3 sculpted tree variants via `InstancedMesh`. Always set `transparent = false`, `depthWrite = true` and `alphaTest` on glTF cutout foliage/decals so Three.js never drops depth writes on Blender `DITHERED` exports.

See [Blender hero modeling, weathered PBR and 3D foliage](references/blender-assets-and-foliage.md) for the full texture, geometry, QA and performance rules.

## Attach motion, water optics and atmosphere to their cause

- **Floating subjects.** Share wave parameters and time between the water vertex shader and the CPU four-point buoyancy sampler so heave, roll and pitch track passing crests and tide changes cleanly.
- **Realistic waves and ripples.** Use a dense near water mesh (`160 × 160`) with multi-directional trochoidal wave displacement, distance-faded wind-wave and capillary normals, animated shoreline/pier lapping waves, and **single-pass analytical concentric impact ripples** (raindrops or falling petals) so fragment cost stays fast. Combine analytical shore-distance **Beer-Lambert optical depth** and subtle shallow caustics with real-time planar mirror reflections and restrained nadir Fresnel so water reads clearly from both shoreline and aerial views.
- **Unified dusk lighting and horizon.** Share one sun direction across the sky disc, backlit clouds, directional key light, water glitter path and backlit foliage SSS. Frame the horizon with smooth misty distant mountain or headland rings so terrain never terminates as a sharp edge against the sky. Build `PMREMGenerator` environment reflections from the live sky dome, refresh PMREM and cached shadow maps (`shadowMap.autoUpdate = false`) whenever time-of-day changes, and pair warm raking sunlight with gentle front-bounce fill and warm glowing windows/lanterns.

See [Water, buoyancy and reflected light](references/water-and-light.md) for equations, shader recipes and failure diagnostics.

## Work from the included cabin

The [example](assets/tidal-nursery/) is the editable Three.js scene used for the floating nursery. Its front plaque and artwork retain the original lettering. Choose the file that owns the requested change:

- [Scene and cameras](assets/tidal-nursery/scene.js) own the wave parameters, raft transform, interactive controls and three film shots.
- [Cabin](assets/tidal-nursery/house.js) and [platform](assets/tidal-nursery/platform.js) own the structure, planting and mounting locations.
- [Surface finishes](assets/tidal-nursery/finishes.js) load the material maps, painted markings and Blender hardware. The [Blender script](scripts/build_fittings.py) regenerates the editable fittings.
- [Atmosphere](assets/tidal-nursery/atmosphere.glsl), [water displacement](assets/tidal-nursery/ocean.vert.glsl) and [water shading](assets/tidal-nursery/ocean.frag.glsl) control the dusk sky, swells and reflections.

For a new subject (such as an architectural landmark, castle, garden or shoreline), keep the scene architecture, offline single-file bundling, planar reflections, interactive controls and `?film` / `hf-seek` capture protocol, and replace the silhouette, Blender GLB kits, terrain, foliage, lighting mood and camera views.

## Review before calling the scene done

- **Blender QA & numbers.** Pack textures, run `qa_check.py` (0 floating parts, 0 zero-area UVs, 0 inverted normals/non-manifold edges) and inspect `review_shots.py` contact sheets before exporting `.glb`. Report concrete counts (objects, tris, texture count, output sizes in KB).
- **Offline HTML & multi-angle visual gate.** Bundle runtime, shaders, textures and WebP `.glb` assets into a single `dist/index.html`. Open it offline (`offline=True`) in Playwright/Chromium, assert **0 console errors**, and visually inspect six stills: **home**, **waterline/reflection**, **facade/hardware close-up**, **aerial**, **reverse side**, and **macro foliage/prop close-up**. Fix anything that reads flat, clipped, z-fighting, or misaligned and re-verify.
- **Interactive polish.** Verify drag, zoom, view presets, sliders (updating lighting immediately on `input`), reset, touch layout on narrow screens, and user-initiated optional audio. Watch frame time; cache static shadow maps and keep ripple shaders single-pass.
- **Film.** Compose establishing, detail and departure shots around distinct visual beats, inspect proof stills before encoding, and verify dimensions, duration, frame count, audio and end-to-end decode on the final MP4.

Return the delivered files (`.html`, `.glb`, `.blend`) with concrete metrics and one or two specific viewing instructions—such as which preset inspects weathered facade hardware or macro 3D foliage up close.
