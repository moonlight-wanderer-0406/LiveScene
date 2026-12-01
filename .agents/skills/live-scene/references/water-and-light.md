# Water, buoyancy and reflected light

Use a low three-quarter view to judge the waterline and a higher view to see the spacing of wave crests. Keep the camera still for the first motion test. A moving camera can hide a drift between the hull and its reflection.

## Sample the same surface twice

The example stores direction, wavelength, weight and phase in [scene.js](../assets/tidal-nursery/scene.js). The CPU samples the wave height at the floats. The [vertex shader](../assets/tidal-nursery/ocean.vert.glsl) uses the corresponding parameters to displace the water mesh. Keep the phase offset, crest shaping, time units and amplitude convention in step when changing either implementation. The shader fades short waves in the far field. If a moving craft travels there, apply the same attenuation to its samples.

For a raft aligned with the example's world axes, take four waterline samples. Write `L`, `R`, `F` and `B` for the mean heights of the left, right, front and back pairs. These heights exclude tide. The front of this example lies on positive Z.

```text
rootY = tide + restingOffset + mean(hLF, hRF, hLB, hRB)
slopeX = (R - L) / distanceBetweenLeftAndRight
slopeZ = (F - B) / distanceBetweenFrontAndBack
up = normalize([-slopeX, 1, -slopeZ])
```

Align local up with this normal, keeping the cabin, hardware, planters and deck on the same root. A boat that can steer also needs its heading. Transform its local sample points into world XZ before reading wave height, then project its forward direction onto the sampled water plane to recover its orientation.

Let long waves move the hull. Put fine wind ripples in the shading normal, with small rings that decay away from contact points. Fade unresolved frequencies with distance and pixel footprint. The [water fragment shader](../assets/tidal-nursery/ocean.frag.glsl) shows where the two scales meet. Change tide with wave height set to zero. A level raft should rise by exactly the tide change. Restore the swell and look at one end of the raft as a crest passes.

## Optical depth, multi-scale ripples and moats

Still water, harbors and castle moats look flat when shaded as a single opaque mirror. Layer four physical cues so the surface reads convincingly from both shoreline height and aerial views:

1. **Trochoidal 3D waves and distance-faded capillary normals.** Subdivide the near water mesh densely (for example `160 × 160`) and combine 4 crossing wave trains with subtle trochoidal crest sharpening (`sin(p) - 0.14 * cos(2 * p)`) plus slight horizontal pinch, damped near vertical masonry walls. In the fragment shader, evaluate 6 directional wind-wave trains and domain-warped capillary noise attenuated smoothly with camera distance so distant water never aliases.
2. **Analytical bathymetry and Beer-Lambert absorption.** Express distance to islands, outer banks and bridge piers with compact analytical signed distance fields (`islandSdf`, `piersSdf`, `outerBankSdf`). Drive water depth from `shoreDist`, blend an animated caustic-dappled submerged stone bed with deep water using exponential absorption `exp(-depth * vec3(1.65, 0.84, 0.74))`, and darken ambient occlusion right beneath overhanging walls and bridge decks.
3. **Single-pass concentric ripples and shoreline lapping.** Add animated lapping wavelets radiating outward from walls and piers (`sin(shoreDist * 11.5 - uTime * 3.1) * exp(-shoreDist * 1.15)`) with a faint wet meniscus highlight. For raindrops or falling blossom petals touching the surface, compute the **analytical radial gradient** of expanding concentric rings in **one** 3 × 3 tiled cell pass and add it straight to the normal—never evaluate a multi-cell ripple loop inside a 4-sample finite-difference stencil, which multiplies fragment cost by 4×.
4. **Fresnel balance and floating surface detail.** Use physical water reflectance (`F0 = 0.02`, Schlick exponent ~4.4) with a restrained nadir floor (`0.04`, not `0.12+`) so aerial views retain deep water color and visible ripples instead of washing out to flat sky color. Add subtle subsurface crest scatter when viewing toward the sun, dual-lobe specular glitter (sharp dancing sun sparkles + broad sheen), and domain-warped floating rafts of leaves or petals gathered along calm shoreline currents.

## Make dusk read from every side

Choose one sun direction and share it across the sky disc, the directional key light, the water specular glitter path, and backlit foliage translucency. Place a low golden sunset sun (`elev ≈ 0.14–0.18 rad`) slightly off-center in the rear-three-quarter horizon so:

- Backlit twilight cloud banks show molten gold-orange undersides against deep plum-violet cores.
- Layered distant mountain or headland rings (`180` radial segments with a vertical valley-mist gradient shader) dissolve cleanly into the sunset haze with no hard terrain bowl edge.
- Low raking light carves crisp relief across 3D roof tiles, masonry joints and weathered plaster, while a gentle warm bounce fill keeps the front facade, plaques and stone stairs readable.
- Warm interior windows, hanging lanterns and stone fireboxes glow early in twilight and reflect as soft amber streaks in the water.

Use the sky dome to generate a `PMREMGenerator` environment map so gold, bronze, copper patina and glazed tiles reflect the real sunset sky. Whenever time-of-day changes interactively, refresh the PMREM texture (throttled by delta) and mark `renderer.shadowMap.needsUpdate = true` when shadows are cached (`shadowMap.autoUpdate = false`).

Render the subject from a camera mirrored across the current water plane. Mirror its position, view direction and up vector. Hide the water and sky during the reflection pass, restore scene visibility, then render the main camera. Distort reflection UVs proportionally to the wave normal slope. Only include geometry above the waterline, clipping submerged geometry whenever it peeks into the reflection.

## Inspect failures at the angle that reveals them

| What you see | What to inspect first |
| --- | --- |
| The cabin drifts above a crest | CPU and GPU time, phase, sample positions, and whether tide was applied twice |
| A reflection slides when tide changes | Mirror plane height, mirrored camera basis and reflection projection matrix |
| The far sea flickers while the hull looks stable | Short-wave geometry beyond mesh resolution and fine normals beyond pixel resolution |
| Aerial water looks washed out or chalky | High nadir Fresnel floor or overly bright sky reflection overpowering Beer-Lambert water depth |
| Frame rate drops sharply over water | Ripple impact rings evaluated inside finite-difference loops (switch to single-pass analytical gradient) or shadow maps rebuilding every frame on static geometry |
| A warm sky sits over cold highlights | Directional light, environment map and water shader using different sun directions or stale PMREM |
| Window light erases the frame or curtain | Reduce local light intensity or emissive strength and retest the close shot |
| Foliage or decals vanish in mid-distance | glTF `BLEND` alpha left `mat.depthWrite = false`; explicitly set `transparent = false`, `depthWrite = true` and `alphaTest` |
| Waterline camera looks into leaves | Verify sightline clearance at every preset camera coordinate before locking tree placements |
