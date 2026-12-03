# Blender architecture, terrain and foliage

Use Blender as the source for the finished architecture, terrain and vegetation. Build interactively or with `bpy` / `bmesh`, and keep the editable `.blend` files with packed textures alongside any generator scripts. Use `.glb` for the browser handoff. Prove the silhouette and openings in a simple material before investing in weathering.

## Coordinate contract and batching

- Author in Blender metric space (`1 unit = 1 m`), **Z-up**, hero facade facing **`-Y`**. Blender's glTF exporter (`export_yup=True`) maps Blender `(x, y, z)` to Three.js `(x, z, -y)`, placing the facade cleanly on Three.js `+Z`.
- Batch static geometry by **spatial group and material**. Keep named roots per building, terrain patch or prop kit so Three.js can still cull an out-of-view block and switch distant LODs. Preserve glazing and other materials that need their own draw order.
- Keep moving elements and attachment empties separate from static batches. Give reusable characters, doors, boats and hanging props a contact-point origin and a documented forward axis. Verify the transformed anchor in the exported asset. An empty mount also keeps a reserved location usable while the character is pending.
- Export `.glb` with standard material channels. Where the browser target benefits, embed WebP textures. For offline delivery test the exact `GLTFLoader` build, including any required decoder or texture extension support.
- If `blender-*` skills are installed alongside `live-scene`, chain them directly: `blender-core` (`env_report.py`), `blender-hardsurface-modeling`, `blender-pbr-materials`, `blender-texturing`, `blender-asset-qa` (`qa_check.py`, `review_shots.py`), `blender-game-optimization`, and `blender-export-pipelines` (`export_asset.py`).

## Architectural detail hierarchy

Model the layers that break a silhouette, cast a visible shadow or become visible as the camera changes sides.

1. **Primary massing.** Give each hero building a distinct silhouette, footprint, roof profile and relation to the street. On a castle, step the gatehouse, ward, great hall and towers in plan and elevation. Let smaller roofs overlap the major volumes in the three-quarter view. Confirm the main silhouette still reads from the street with the textures hidden.
2. **Secondary structural grammar.** Replace flat slabs and cones with real geometry:
   - Double-curved roofs with upturned eaves, 3D curved tile ribs, circular eave end medallions, sweeping hip ridges, and corner finials.
   - Exposed underside rafters, purlins, and stepped bracket complexes so low-angle views looking up under the eaves read as solid timber joinery.
   - Cut actual openings for portals, deep windows, bridge arches, and prominent tower arcades. Build the jambs, sills, intrados and wall returns. Use individually readable voussoirs at prominent arches, then carry the material around the inside. Confirm the opening remains visibly deep three-quarter on and from below.
   - A projecting bay or oriel needs side returns, a sill and roof, framing, and brackets that bear on the masonry. Allow one or two visible layers behind glazing, such as curtains, a sill and shelving, with spacing that reveals parallax. Frame doors, shutters and windows as assemblies. Lanterns and balcony supports need visible attachment points.
   - Dress corners and stairs with repeating construction logic and deliberate variation. On a viaduct, model the full masonry depth of each arch barrel and seat the piers and abutments into the terrain. On tiled roofs, build ridge, overlap and roof-edge thickness, then judge the tiles from a low angle. Use texture detail for features that neither break the profile nor need their own shadow.
3. **Tertiary storytelling props.** Add copper gutters and downpipes with swan-neck elbows and strap collars, forged iron door hinges and ring pulls, hanging paper lanterns, wind-rippled cloth banners, wooden notice boards, and framed plaques or heraldic crests.

### Connect buildings to ground and distance

- Shape the walkable grade, retaining wall and building footing together. Paving belongs in a continuous roadbed. Vary slab sizes and profiles, keep joint depth shallow, and let sparse dirt and growth gather in cracks and edges. Check door thresholds, stairs, wall bases and paving at eye level.
- Seat a hilltop compound on the actual landform. Follow the slope with an irregular enclosing wall and a path that reaches the gate steps. Shed the straight exposed base of a blockout when it reads as a platform hovering over the hill. Use a rear or aerial view to find unsupported corners and blocked routes.
- Use multiple ridges and intervening lower land to create real occlusion and parallax. Vary woodland coverage by slope, available ground and clearings. Leave the architectural approach, bridge openings and waterfall face readable. Use the same hill and shoreline scale for the terrain and the Blender fluid assets.

## Surface storytelling: wear, rust, grime, dust and hand-painted decals

Author base color, tangent-space OpenGL `Y+` normals and roughness at a resolution matched to the nearest view. Use sRGB for color and Non-Color for data. If packing glTF ORM, use **R = AO**, **G = Roughness**, **B = Metallic** and wire occlusion through the `glTF Material Output` group. Use a restrained broad color variation and finer relief in normals and roughness. Inspect limewash and stone in a shaded view as well as full sun. Reduce high-frequency albedo and normal amplitude if they turn clean wall planes speckled or overpower their trim.

Bake short-range ambient occlusion into a map or vertex color where joints, shelf recesses or closely spaced stones benefit. Keep directional illumination in Three.js for interactive lighting. For a fixed-light far LOD, subtle baked local shading can preserve the outline of recesses when small geometry leaves the shadow pass.

Let physical exposure explain every surface layer:

| Surface | Weathering and physical cues | Roughness / Metallic target |
| --- | --- | --- |
| Lime plaster / stucco | Vertical rain-drip grime beneath eaves, warm settled dust along lower ledges, fine trowel relief, hairline age cracks, small chipped patches revealing earthen undercoat | Roughness `0.58–0.98`, Metallic `0.0` |
| Roof tiles / slate | Per-tile shade variation, wind-blown dust collected in concave troughs, lichen and moss at overlap seams, smooth burnished highlights on rounded tile crests | Roughness `0.26` (crests) to `0.94` (dusty seams), Metallic `0.0–0.12` |
| Painted wood / lacquer | Grain aligned along each board, sun-aged variation, edge wear and chipped paint revealing pale raw wood underneath, dust in recessed joints | Clearcoat lacquer `0.22–0.38` vs chipped raw wood `0.78–0.90`, Metallic `0.0` |
| Weathered timber | Deep longitudinal wood grain, recessed plank seams, sun-faded edges, reddish-brown iron rust teardrops bleeding vertically below fasteners | Roughness `0.42–0.96`, Metallic `0.0` |
| Iron and copper hardware | Dark forged metal with dielectric orange-brown rust pits, pale jade copper verdigris patina, and rubbed bright edges on handles and rings | Metallic `0.9–1.0` on bare/rubbed metal, dropping sharply to `0.0` on rust and verdigris |
| Stone masonry | Warped polygonal stone courses, chiseled granite speckle, dry pale lichen spots on sun-exposed faces, dark moss and damp algae along mortar crevices and waterlines | Roughness `0.48–0.98`, Metallic `0.0` |

### Hand-painted plaques, crests and banners

- Author bespoke signage, calligraphic plaques, crest medallions and woven banners at 512–1024 px with visible brushstroke taper, subtle cloth weave or wood grain, and dust speckling.
- Break painted lettering or gold leaf across plank seams so artwork feels applied to real wood rather than floating above it.
- Mount decal and plaque meshes 8–20 mm proud of the backing wall with dedicated full `0..1` UVs (never coplanar), and check them from grazing angles for flicker.
- Inspect every generated PNG before running the Blender build. Guard mathematical expressions against `NaN` (for example `np.maximum(0.0, cos_val) ** p`) so zero-width streak artifacts never slip into radial crests.

## Realistic 3D foliage without sticker or balloon artifacts

Foliage breaks realism faster than any other element when zoomed in. Avoid the three common traps:

1. **Large flat crossed alpha cards** look papery, jagged and visibly planar up close.
2. **Opaque inner spheres ("balloons") under cutout cards** expose smooth faceted blobs and ragged z-clipping stripes wherever cards pierce the sphere.
3. **Unmasked 3-vertex petal triangles** look like sharp pinwheels at macro distance.

Build a **true 3D botanical kit** in Blender and GPU-instance variants in Three.js. Give the foreground tree a readable trunk and distinctive boughs that lead into the view. Leave gaps in the canopy for the facade and for dappled light on the ground. Shape the canopy as irregular overlapping masses at multiple heights. Step down to simpler branch and leaf clusters for forests, preserving canopy gaps and silhouette as the LOD changes. Vary spacing, orientation and species in terrain-aware groups.

- **Multi-generation organic skeleton.** Sweep Catmull-Rom splines with fluted root flares, gnarled trunks, spreading primary boughs, forked secondary limbs and fine tertiary twigs reaching into the outer canopy. Wrap UV-mapped bark textures (e.g. horizontal lenticels and mossy fissures) seamlessly along length and circumference.
- **Individual 3D sculpted blossoms or leaf sprigs.** Populate twig tips in natural botanical clusters (umbels/corymbs) using compact 3D cupped geometry (such as five individually angled 3D petals forming a 5-triangle cupped blossom, plus small 3D flower buds). Map each 3D petal/leaf to a crisp `256 × 256` single-petal notched alpha mask with subtle veining and throat blush—zero extra triangles, yet genuinely rounded, overlapping 3D flowers even at 30 cm macro zoom.
- **Hybrid normals and vertex-color depth.** Assign per-vertex gradients (deeper rosy/shaded center to pearlescent sunlit tips) and custom split normals (`normals_split_custom_set`) blending ~55% local petal curvature with ~45% outward canopy-cloud direction. Individual petals catch crisp raking highlights while the whole crown still reads as a soft volumetric cloud from afar.
- **Backlit translucency and wind sway.** Use authored deformation or small Three.js vertex sway scaled by height, stem stiffness and per-instance position. Match runtime deformation in custom depth or distance materials when those leaves cast shadows. Share the scene sun direction with the transmission approximation and keep the backlit color subdued.

## Blender QA and Three.js glTF integration traps

- **Inspect the saved source and export.** Look for floating attachments, coplanar faces, invalid UVs and inverted normals. When available, run `qa_check.py` and inspect multi-angle renders from `review_shots.py`. If a large-scene check skipped pairwise tests, isolate the hero collections for that test or inspect their junctions in close views. Intentional open surfaces such as leaves and cloth need topology checks suited to their use.
- **Preserve mask versus blend intent.** Inspect the actual glTF alpha mode. If a leaf or cutout decal imports as `BLEND` and has depth-sorting issues, export it as `MASK` where possible or set the following in Three.js. Keep true glass and other softly translucent surfaces on their appropriate blend path.
  ```js
  mat.transparent = false;
  mat.depthWrite = true;
  mat.alphaTest = 0.36;
  ```
- **Guard frame time on high-detail scenes.**
  - Decide the foliage triangle and texture budget from the nearest view, visible instances, shadow passes and measured frame time.
  - Cache stable shadow maps. Refresh when the light, shadow bounds or a visible caster changes. Throttle leaf-shadow updates where the wind is slow enough to hold a frame.
  - Reuse WebP textures already embedded inside the hero GLB for matching scene elements (such as outer retaining walls or garden stone) rather than bundling duplicate uncompressed PNGs.
  - Keep a clear camera sightline corridor across the primary water mirror and bridge approach so foreground foliage frames rather than blocks the hero facade and reflection.
