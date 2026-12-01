# Blender hero modeling, weathered PBR and 3D foliage

Use Three.js primitives for early blocking and sightline checks. Switch to headless **Blender 5.2+ (`bpy` / `bmesh`)** exported as WebP-embedded **glTF 2.0 (`.glb`)** as soon as the scene needs curved roofs, beveled masonry, architectural brackets, hardware fittings, hand-painted plaques, or close-up organic trees. Keep the editable `.blend` files with packed textures alongside the generator scripts so any part can be inspected or revised later.

## Coordinate contract and batching

- Author in Blender metric space (`1 unit = 1 m`), **Z-up**, hero facade facing **`-Y`**. Blender's glTF exporter (`export_yup=True`) maps Blender `(x, y, z)` to Three.js `(x, z, -y)`, placing the facade cleanly on Three.js `+Z`.
- Group static architectural geometry **one mesh per material** (`SM_<Asset>_<Material>`). A 100k–120k triangle hero building then renders in 12–20 draw calls while preserving full silhouette detail.
- Keep moving elements (floating rafts, swaying banners, wind-driven trees, falling petals) separate from static architecture.
- Export glTF with `export_image_format="WEBP"` (quality 82–86) and plain `GLB` (`preset="gltf"`) so standard Three.js `GLTFLoader` parses it offline without external WASM decoders.
- If `blender-*` skills are installed alongside `live-scene`, chain them directly: `blender-core` (`env_report.py`), `blender-hardsurface-modeling`, `blender-pbr-materials`, `blender-texturing`, `blender-asset-qa` (`qa_check.py`, `review_shots.py`), `blender-game-optimization`, and `blender-export-pipelines` (`export_asset.py`).

## Architectural detail hierarchy

Model every layer that catches raking sunlight or breaks a silhouette at the nearest camera angle:

1. **Primary massing.** Set real-world proportions, tapering tiers, battered foundations (such as exponential fan-curved stone walls), and horizon clearance before adding trim.
2. **Secondary structural grammar.** Replace flat slabs and cones with real geometry:
   - Double-curved roofs with upturned eaves, 3D curved tile ribs, circular eave end medallions, sweeping hip ridges, and corner finials.
   - Exposed underside rafters, purlins, and stepped bracket complexes so low-angle views looking up under the eaves read as solid timber joinery.
   - Recessed window reveals, mullions, sill corbels, sloped mini-hoods, and beveled corner posts/tie beams offset 10–20 mm proud of wall planes to avoid z-fighting.
   - Dressed alternating corner quoins on stone masonry, beveled stair treads with stepped cheek walls, arched bridge stringers with X-braced piers descending into the bed, and sculpted stone lanterns.
3. **Tertiary storytelling props.** Add copper gutters and downpipes with swan-neck elbows and strap collars, forged iron door hinges and ring pulls, hanging paper lanterns, wind-rippled cloth banners, wooden notice boards, and framed plaques or heraldic crests.

## Surface storytelling: wear, rust, grime, dust and hand-painted decals

Flat solid colors and constant roughness values make even high-poly geometry look synthetic. Build 1024 × 1024 seamless PBR texture sets (`BaseColor` sRGB, tangent-space OpenGL `Y+` `Normal` Non-Color, and packed `ORM` Non-Color where **R = AO**, **G = Roughness**, **B = Metallic**) wired through the `glTF Material Output` group for occlusion.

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

Instead, build a **true 3D botanical kit** (2–3 variants per tree species) in Blender and GPU-instance it via `THREE.InstancedMesh`:

- **Multi-generation organic skeleton.** Sweep Catmull-Rom splines with fluted root flares, gnarled trunks, spreading primary boughs, forked secondary limbs and fine tertiary twigs reaching into the outer canopy. Wrap UV-mapped bark textures (e.g. horizontal lenticels and mossy fissures) seamlessly along length and circumference.
- **Individual 3D sculpted blossoms or leaf sprigs.** Populate twig tips in natural botanical clusters (umbels/corymbs) using compact 3D cupped geometry (such as five individually angled 3D petals forming a 5-triangle cupped blossom, plus small 3D flower buds). Map each 3D petal/leaf to a crisp `256 × 256` single-petal notched alpha mask with subtle veining and throat blush—zero extra triangles, yet genuinely rounded, overlapping 3D flowers even at 30 cm macro zoom.
- **Hybrid normals and vertex-color depth.** Assign per-vertex gradients (deeper rosy/shaded center to pearlescent sunlit tips) and custom split normals (`normals_split_custom_set`) blending ~55% local petal curvature with ~45% outward canopy-cloud direction. Individual petals catch crisp raking highlights while the whole crown still reads as a soft volumetric cloud from afar.
- **Backlit translucency and wind sway.** Inject lightweight `onBeforeCompile` vertex wind sway (scaled by height and per-instance world position) and view-dependent sunset subsurface transmission (`pow(clamp(dot(viewDir, -sunDir), 0.0, 1.0), 2.5)`) so petals glow softly when backlit by a low sun.

## Blender QA and Three.js glTF integration traps

- **Run automated QA before every export.** Execute `qa_check.py` to eliminate floating attachments (window hoods, pendants, lantern cores), coplanar z-fighting, zero-area UVs (common on swept tube ribs when box-UVs are skipped), duplicate vertices and inverted normals. Render a 2 × 2 contact sheet (`review_shots.py`) to inspect the crown silhouette and architectural reverse side.
- **Reset `depthWrite` on glTF alpha-cutout materials.** Blender's `DITHERED` alpha mode exports to glTF as `BLEND`, causing Three.js `GLTFLoader` to set `material.transparent = true` and `material.depthWrite = false`. Without an explicit override, foliage canopies vanish behind terrain or sky from mid-distance. Always set on foliage and cutout decals after parsing:
  ```js
  mat.transparent = false;
  mat.depthWrite = true;
  mat.alphaTest = 0.36;
  ```
- **Guard frame time on high-detail scenes.**
  - Keep hero instanced foliage kits under ~35k tris total across 3 variants (4k–9k tris per tree variant).
  - Set `renderer.shadowMap.autoUpdate = false` on scenes whose architecture is stationary, triggering `renderer.shadowMap.needsUpdate = true` only when lighting or time-of-day changes.
  - Reuse WebP textures already embedded inside the hero GLB for matching scene elements (such as outer retaining walls or garden stone) rather than bundling duplicate uncompressed PNGs.
  - Keep a clear camera sightline corridor across the primary water mirror and bridge approach so foreground foliage frames rather than blocks the hero facade and reflection.
