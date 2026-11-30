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

## Make dusk read from every side

Choose a sun direction and use it for the sky disc, the directional light and the glitter on the water. Use the sky to provide environment light for metal. If you change the sky interactively, refresh the environment reflection when its lighting changes. Keep a little sky fill on the shaded wall so its paint remains visible.

Render the cabin from a camera mirrored across the current tide plane. Mirror its position, view direction and up vector. Hide the water during the reflection pass, restore the scene state, then render the main camera. Distort the reflection coordinates with the wave slopes and blend reflected light with the water color according to viewing angle. As the camera approaches the surface, the reflection should strengthen. Only include geometry intended to reflect above the waterline, clipping submerged geometry when it becomes visible in the reflection.

## Inspect failures at the angle that reveals them

| What you see | What to inspect first |
| --- | --- |
| The cabin drifts above a crest | CPU and GPU time, phase, sample positions, and whether tide was applied twice |
| A reflection slides when tide changes | Mirror plane height, mirrored camera basis and reflection projection matrix |
| The far sea flickers while the hull looks stable | Short-wave geometry beyond mesh resolution and fine normals beyond pixel resolution |
| A warm sky sits over cold highlights | Directional light, environment map and water shader may still use different skies |
| Window light erases the frame or curtain | Reduce local light intensity or emissive strength and retest the close shot |
