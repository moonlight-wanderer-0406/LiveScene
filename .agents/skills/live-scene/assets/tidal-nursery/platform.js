import {
  BoxGeometry, CylinderGeometry, Group, Mesh, MeshStandardMaterial,
  TorusGeometry, TubeGeometry, CatmullRomCurve3, Vector3,
} from 'three';

export function makePlatform(finishes) {
  const platform = new Group();
  const { wood: finish } = finishes;
  const wood = [0xfeeed6, 0xdeccab, 0xf7e3c4, 0xe9dcc5, 0xeddbbf].map(
    color => new MeshStandardMaterial({ color, ...finish }),
  );
  const beam = new MeshStandardMaterial({ color: 0xb69a83, ...finish });
  const steel = new MeshStandardMaterial({ color: 0x273e44, roughness: 0.52, metalness: 0.39 });
  const float = new MeshStandardMaterial({ color: 0x3c5e5d, roughness: 0.44, metalness: 0.16 });
  const band = new MeshStandardMaterial({ color: 0x718687, roughness: 0.56, metalness: 0.29 });
  const rope = new MeshStandardMaterial({ color: 0xb58e56, roughness: 0.98 });
  const cleat = new MeshStandardMaterial({ color: 0xcaa45c, roughness: 0.65, metalness: 0.32 });

  const floatGeometry = new CylinderGeometry(0.47, 0.47, 1.83, 28);
  const bandGeometry = new TorusGeometry(0.474, 0.021, 8, 32);
  const capGeometry = new CylinderGeometry(0.398, 0.398, 0.042, 28);
  const boltGeometry = new CylinderGeometry(0.029, 0.029, 0.026, 8);

  function add(geometry, material, x, y, z) {
    const part = new Mesh(geometry, material);
    part.position.set(x, y, z);
    part.castShadow = true;
    part.receiveShadow = true;
    platform.add(part);
    return part;
  }

  function box(material, x, y, z, width, height, depth) {
    return add(new BoxGeometry(width, height, depth), material, x, y, z);
  }

  for (const z of [-1.29, 1.29]) {
    for (const x of [-2.10, 0, 2.10]) {
      add(floatGeometry, float, x, -0.40, z).rotation.z = Math.PI * 0.5;
      for (const side of [-1, 1]) {
        add(capGeometry, band, x + side * 0.921, -0.40, z).rotation.z = Math.PI * 0.5;
        add(bandGeometry, band, x + side * 0.68, -0.40, z).rotation.y = Math.PI * 0.5;
      }
    }
  }

  for (const x of [-2.48, -0.82, 0.82, 2.48]) {
    box(beam, x, 0.12, 0, 0.26, 0.32, 3.94);
  }

  for (let i = 0; i < 16; i++) {
    const z = (i - 7.5) * 0.23;
    const offset = Math.sin(i * 4.39) * 0.027;
    box(wood[i % wood.length], offset, 0.31 + offset * 0.18, z, 6.46 + offset, 0.15, 0.215);
    for (const x of [-2.78, 2.78]) {
      add(boltGeometry, steel, x, 0.386, z);
    }
  }

  for (const z of [-1.94, 1.94]) {
    box(beam, 0, 0.24, z, 6.60, 0.30, 0.24);
    box(wood[1], 0, 0.397, z, 6.64, 0.082, 0.25);
    for (const x of [-2.86, 2.86]) {
      box(steel, x, 0.19, z, 0.23, 0.25, 0.275);
      box(steel, x, 0.456, z * 0.87, 0.30, 0.052, 0.19);
      box(cleat, x, 0.554, z * 0.87, 0.095, 0.16, 0.10);
      box(cleat, x, 0.635, z * 0.87, 0.33, 0.065, 0.095);
    }
  }

  const coil = [];
  for (let i = 0; i <= 76; i++) {
    const progress = i / 76;
    const angle = progress * Math.PI * 6.2;
    const radius = 0.085 + progress * 0.22;
    coil.push(new Vector3(-2.38 + Math.cos(angle) * radius, 0.413, 1.25 + Math.sin(angle) * radius));
  }
  add(new TubeGeometry(new CatmullRomCurve3(coil), 76, 0.022, 6, false), rope, 0, 0, 0);

  return platform;
}
