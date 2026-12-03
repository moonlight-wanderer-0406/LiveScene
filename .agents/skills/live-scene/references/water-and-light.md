# Blender water and Three.js lighting

## Author connected water bodies in Blender

1. Block the complete path from channel to receiving pool with the terrain visible. Shape the wetted boundary at bends, piers, rocks and stepped banks. Match the water level at every handoff between meshes. For rivers, author channel direction and faster midstream flow with slower shallows and wakes around obstructions. Keep long waves low on a calm river and use smaller ripples to reveal its surface.
2. Build a waterfall as a sequence of distinct connected forms. Shape acceleration over the lip, a main sheet, thinner edge streams, and breakup and foam where the fall meets the pool. Author spray origins along the foot of the fall. Let the pool's outward rings stretch and dissolve downstream. Check the rim from above and the stream-to-pool transition close to the bank. Position foam on the contacting surfaces and keep it sparse away from them.
3. Author motion with Blender animation, Geometry Nodes, an appropriate simulation, or a procedural `bpy` bake. Export the lowest-cost representation that still preserves the result in motion. Use glTF animation for supported mesh channels, mesh plus baked flow/normal/height/foam sequences for continuous sheets and rivers, or an offline baked mesh sequence when silhouette changes require it. Geometry Nodes, material node graphs and simulation caches need an explicit bake or export representation for the browser.
4. Give water assets named surface, bank, cascade and contact groups. Export the world bounds or UV transform for each baked field, its channel meanings, scale and height reference, vector space, duration and frame order. Read flow, normals, masks and height as linear data. Use enough height precision to avoid visible steps. For atlases, pad frames to prevent filtering across tile edges, blend between time samples, and check the loop seam. Convert Blender world directions to Three.js with the same axis mapping as the geometry. Document any V flip when sampling in the browser.

## Play the authored water and shade it in the browser

- Drive all sampled channels from the same scene clock. Derive the surface displacement, boat heave/tilt and waterline from the same authored field. Sample four contact points in world space and align the hull to their mean height and slope. Time and phase must also agree in reflection and capture passes. If the field uses a static base level plus displacement, apply that base level once.
- Separate broad motion from fine shading. A slow height field supplies larger movement. Authored normal and flow maps supply fine ripple detail. Fade subpixel frequencies with distance. Place Blender-authored impact loops at rocks, piers, drifting boats and the waterfall foot. Use contact position, size and age to place and fade them. Bound active sources and accumulate their normal and foam contributions in a single pass.
- Use the authored bed or depth field to let shallow edges reveal rocks and darken into deeper water. Use linear-space absorption (for example `exp(-depth * absorption)`), Fresnel and normal-based distortion. Water reflects little sky when viewed straight down and more at grazing angles. Turn subtle wet edges, caustics and foam into localized cues that preserve this balance.
- For a planar river reach, mirror the view across its modeled water level, clip the submerged geometry and exclude the water itself from its reflection pass. Sample the reflection through the displaced normal and retain some water body color. For falls and strongly nonplanar sections, use environment reflection with restrained highlights. Limit reflection resolution and update cost at the final viewport.
- For deterministic capture, drive atlas frame selection, visible foam and boat transforms from absolute time. Hold the camera still and compare multiple times before checking them during the tour.

The included cabin predates this handoff. Its [shared wave parameters and buoyancy sampler](../assets/tidal-nursery/scene.js), [vertex displacement](../assets/tidal-nursery/ocean.vert.glsl), and [optical shading](../assets/tidal-nursery/ocean.frag.glsl) are examples for maintaining that existing runtime ocean and for wiring a shared clock and reflection. For a Blender-authored scene, the exported field supplies the surface samples.

## Use light to distinguish spatial layers

- Pick a sun direction that grazes trim and stone relief and leaves a readable inside edge at portals and roofs. Share it across the directional light, sky/cloud lighting, leaf transmission and water specular. Use sky or hemisphere fill and reflected ground color to keep shaded recesses readable. For a quiet afternoon street, preserve the distinction between the foliage shadow, lit stone and a soft window glow. Check that warm shop windows still show the frame and contents.
- Make the foreground tree participate in the light. Open small canopy gaps, position the sun to make visible dappled shadows on a key wall or paving, and keep the contact shadows where posts, plants and walls meet the ground. With Three.js shader-driven wind, animate the depth pass with the same deformation. Offset light atmospheric haze across landform layers so the mountains and distant buildings lose contrast with distance, while near details keep it.
- Frame the shadow camera tightly around the important part of the current view. For a scene that also lets the camera approach a distant landmark, shift and resize the bounds smoothly or select the appropriate local shadow region. Check the near landmark separately for missing tower or roof shadows. Update cached shadows when the light, bounds or relevant casters move. Throttle slow ambient movement if it preserves visible continuity.
- If the sky changes over time, share the updated sky with environment reflections and refresh its PMREM when the lighting changes appreciably. In a fixed-light scene, keep the sky contribution stable. Inspect the browser's actual tone mapping and exposure at the home shot and inside shadow, and judge the far silhouette against the lit cloud banks before locking the grade.

## Inspect faults at their clearest angles

| Observation | Inspect first |
| --- | --- |
| The river appears to slide sideways or a ring jumps | Authored flow direction, axis conversion, UV transform, phase and atlas wrap |
| The far water flickers while the boat is steady | Unresolved wave normals and atlas tiles bleeding at reduced mip levels |
| The hull lifts off the water or the reflection slides | Shared height sample, base water level, time and mirrored camera transform |
| Chalky aerial water or an opaque white fall | Nadir reflection strength, depth absorption, coverage and width of foam, or loss of thinner streams |
| A white gap or straight band where the fall lands | Alignment of the stream mesh, plunge-pool level, foam footprint and export transforms |
| Tree shadows stay frozen or disappear as the camera moves | Depth shader deformation, shadow update cadence and shadow camera bounds |
| Close-up building looks flat under a warm sky | Sun angle and contact shade, then real opening depth and roof or wall returns |
| Moving the view over water causes a frame-time spike | Reflection pass size, number of active contacts, and redundant shadow redraws |
