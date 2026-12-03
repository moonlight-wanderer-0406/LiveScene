---
name: live-scene
description: Build or refine an explorable real-time Three.js 3D scene with Blender-authored architecture, trees, terrain and water. Use for reference-led dioramas, towns, landmarks and waterfronts, with layered composition, browser lighting, orbit or guided tours, and optional offline HTML or video.
---

# LiveScene

Build a place that holds up from the opening frame, from the side, and at the closest intended view. Establish the camera and the spaces between objects before detailing individual assets. For a revision, reproduce the reported view and compare it again under the same camera, viewport and lighting.

## Assign ownership before building

| Blender owns the editable artwork | Three.js owns the running scene |
| --- | --- |
| Buildings, bridges, botanical trees, landscape meshes and close props. Author real openings and undersides, materials, surface wear, and any baked contact shading. | Place and connect exported assets, manage instancing and LOD, and assemble the explorable world. |
| Water meshes, banks and beds, river flow and wave fields, waterfall ribbons, impact pools, foam and spray sources. Author the shapes and motion in Blender and export the meshes, baked loops or flow maps needed in the browser. | Play and sample the exported motion, sync floating props and contacts to it, and shade water with camera-dependent reflections, absorption and highlights. |
| Pivots, named attachment points, material IDs, instancing prototypes and animation source. Save packed `.blend` files that can be reopened and re-exported. | Cameras, input, view presets, tours, sky, lights, shadows, fog, reflections and color management. |

Use browser primitives to test scale and sightlines before importing their Blender replacements. Keep the finished silhouettes, construction details and authored fluid motion in the Blender source. Browser materials can respond to light, view and time without becoming a second source for the water or waterfall shape. When refining a particular asset in an existing scene, use its editable source when available and preserve the project's established asset interfaces. If a required authoring tool or editable source is unavailable, state what remains provisional.

## Build depth in passes

1. **Establish the route and composition.** Select a home shot for proportions and a nearer or oblique shot for construction. Read the horizon, scale changes, main light direction and path through the scene. Place foreground framing, a walkable middle ground and a distant landmark with clear gaps between silhouettes. Walk or orbit the blockout from ground level, above and behind. Check roof clearance, path width, camera limits, and access to the shoreline before adding detail.
2. **Build the depth you can walk past.** Model wall thickness, inset and projecting parts, real arch openings with returns, roof undersides, foundation transitions and any interiors visible from the intended cameras. Connect elevated buildings to terrain with plinths, wall returns, stairs and paths that follow the grade. Use branch structure, varied crown masses and gaps to frame the view. Give terrain, foliage and buildings a useful silhouette before adding surface grain or small props. See [Blender architecture, terrain and foliage](references/blender-assets-and-foliage.md).
3. **Light the layers in Three.js.** Establish one coherent sun direction for surfaces, sky, foliage and water. Use local contact shade and ambient fill to keep shaded recesses legible. Retain crisp value differences where foreground structures meet the ground, with softer contrast and cooler or lighter color in the distance. Test both the home shot and the far landmark up close. See [water and lighting](references/water-and-light.md).
4. **Add motion where it has a source.** Carry Blender-authored river and waterfall motion through export. Test currents, shore contact, falling water and the pool below with a fixed camera. Sync boats to the exported wave field. Give water, leaf movement, wind-driven props and ambient motion different rhythms. Use a slow tour when requested, following the spaces established by the blockout.
5. **Verify the delivered build.** Reopen the packed Blender source, inspect the exported assets in the renderer, and test the browser build from its actual delivery path. Return to the view that motivated each revision and compare from a second angle. See [production and visual QA](references/production.md).

## Check the views that expose faults

- **Home and tour.** Check that the foreground frames the subject, that landmarks separate as the camera moves, and that transitions between shade and light have time to register. Stop at the start, a revealing turn and the final frame, then play the full route for clipping, abrupt turns and distracting motion.
- **Facade and oblique close-up.** Look into an opening and up beneath an eave. Verify side-wall continuity, recesses, brackets and make-up of the roof. Look at how the base meets its neighboring terrain.
- **Landmark and reverse or aerial.** See whether roofs, wings and towers overlap at distinct depths. Check the grade, walls, access route, silhouette and far blending. Confirm camera-dependent shadows include the landmark when it becomes the main subject.
- **Bank, waterfall and foliage.** Check low and high water views for seams, reflection alignment, current direction and believable fall-to-pool continuity. Check near foliage for a connection to branches and mid-distance foliage for coherent depth and shadows.

Use the shots that match the actual scene. Check input, reset, view presets, tour and touch where supported, then measure frame time on the final build. Preserve close silhouette and contact detail when optimizing. Batch static geometry by spatial group and material, instance repeat foliage, simplify distant forms, and update expensive lighting passes only as often as their visible motion requires.

## Included example and production

The [Tidal Nursery source](assets/tidal-nursery/) demonstrates orbit controls, bundling, a shared water/raft clock and optional capture. It is an existing cabin example with runtime-generated ocean waves. For new Blender-authored scenes, reuse its browser plumbing and supply new Blender assets and fluid motion. [Scene and cameras](assets/tidal-nursery/scene.js), [fittings generator](scripts/build_fittings.py) and the [production guide](references/production.md) are the entry points.

Deliver the runnable scene and editable Blender source with any required build/export assets. Package as a single offline HTML when requested or suitable, and include a matching browser still for visual review when useful. For video, keep capture deterministic and verify the complete output. Report the exact views and interactions checked, with the test device and viewport if reporting performance.
