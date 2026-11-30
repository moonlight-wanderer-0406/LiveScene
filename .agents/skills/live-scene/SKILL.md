---
name: live-scene
description: Build or refine an orbitable Three.js diorama, especially a floating cabin whose hull, water, reflections and lighting move together. Use for reference-led scene blocking, Blender prop and material work, offline interactive HTML, or deterministic video capture from the same scene.
---

# LiveScene

Start with the smallest scene that demonstrates the requested behavior. For a sea, a platform and a draggable camera, the first working orbit is a complete deliverable. When refining an existing scene, return to the camera angle that exposed the problem and use it to judge the change.

## Pick an entry point

| The user wants | Start here | What to inspect |
| --- | --- | --- |
| A scene from a reference | Block out the silhouette, orbit target and waterline | The first view and the reverse side |
| A floating subject that feels attached to the sea | [Wave sampling and reflections](references/water-and-light.md) | The hull at the crest and trough, then during a tide change |
| Better modeling or surface detail | Choose a close camera and refine what it resolves | Mounting points, edge highlights, grain direction and wear |
| A working example to modify | [Tidal Nursery source](assets/tidal-nursery/) and the [build instructions](references/production.md) | Orbit and reset in the built HTML, including offline |
| A film from the live scene | Open the [production guide](references/production.md) and read **Proof, preview and final** | Fixed-time stills, then a full pass at playback speed |

## Block the scene around the shot

From reference footage, pick a wide frame for proportions and a detail frame for construction. Note the horizon height, apparent size of the subject and direction of the strongest light. Observe a stationary landmark through several frames to distinguish camera travel from hull roll and local motion.

Build the sea, raft and perspective camera first. Set the orbit target near the subject's visual center. Establish useful zoom limits and a reliable home view. Parent pontoons, deck, posts and cabin to one floating root. Give wind-driven foliage its own local pivot. Orbit behind and below the landing to check supports and sightlines before dressing the facade.

## Attach motion to its cause

Share wave parameters and time between the water shader and the CPU buoyancy sampler. Sample at four points near the floats. Their average drives heave, and the height differences across the beam and length drive roll and pitch. Apply tide once. Keep capillary ripples in the surface normal so tiny highlights can move without shaking the building. The [water guide](references/water-and-light.md) includes the coordinate convention, formula and failure checks.

For a sunset, use the same sun direction for the disc, the directional light and the glint path. Mirror the camera around the current tide level for the cabin reflection. Check the result from deck height as the tide rises.

## Model for the nearest intended view

Use geometry for details that change a silhouette or cast a readable shadow. On the cabin these include the awning hem, recessed sills, lamp cage and downpipe elbows. Match Blender and Three.js units, axes and origin using one measured fitting before placing a kit. Preserve editable parts in the native file. Batch static web meshes by material and keep moving parts separate.

Let exposure explain surface wear. Run wood grain along the board and reveal it where paint chips. Put rust streaks below fasteners, fine dust on sheltered ledges, and rubbed metal on the door pull. Break painted artwork at plank gaps. Inspect decals at a grazing angle for flicker. Use sRGB for color and emissive maps and linear data for normals and roughness. In a glTF metallic-roughness texture, green carries roughness and blue carries metallic. Turn the camera past a highlight to see whether painted wood, zinc and rust respond differently.

## Work from the included cabin

The [example](assets/tidal-nursery/) is the editable Three.js scene used for the floating nursery. Its front plaque and artwork retain the original lettering. Choose the file that owns the requested change.

- [Scene and cameras](assets/tidal-nursery/scene.js) own the wave parameters, raft transform, interactive controls and three film shots.
- [Cabin](assets/tidal-nursery/house.js) and [platform](assets/tidal-nursery/platform.js) own the structure, planting and mounting locations.
- [Surface finishes](assets/tidal-nursery/finishes.js) load the material maps, painted markings and Blender hardware. The [Blender script](scripts/build_fittings.py) regenerates the editable fittings.
- [Atmosphere](assets/tidal-nursery/atmosphere.glsl), [water displacement](assets/tidal-nursery/ocean.vert.glsl) and [water shading](assets/tidal-nursery/ocean.frag.glsl) control the dusk sky, swells and reflections.

For a new design, reuse the scene mechanics and choose a silhouette, palette, props and camera path for the new subject. The sample's sunset and 15-second edit are choices for this cabin.

## Review the requested output

- **Interactive scene.** Try drag, zoom and reset on desktop and touch controls on a narrow screen. Resize while a close view is active. If frame time spikes, measure the main and reflection passes, then reduce pixel ratio or reflection resolution where it matters. Start optional sound on user input.
- **Offline HTML.** Bundle the runtime, shaders, images and GLB. Open the delivered file from disk with networking disabled. Check the facade, reflection, controls and browser console.
- **Blender project.** Pack the textures, reopen the saved file and render a test frame. Check an attachment from the reverse side and sample another animation frame if the project includes motion.
- **Film.** Compose the establishing shot, a detail shot and a departure around different things the viewer should see. Inspect proof stills before encoding. In the preview, watch the first movement and both sides of each cut. Verify dimensions, duration, frame count and requested audio on the final MP4, then decode it end to end.

Return the requested artifacts with one useful viewing instruction, such as selecting the facade camera to inspect the hardware.
